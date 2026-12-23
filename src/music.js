// Original miniature scores. One cell per eighth note, 1–9 are scale degrees,
// "-" sustains the previous note, "." leaves space. Chords use the same key.
// The accompaniment plays chord intervals (1, 3, 5, 7), not absolute pitches.
const RoomMusic=(()=>{
  const songs={
    sakura:{
      title:'樱风手帖',key:62,bpm:82,lead:'felt',back:'harp',air:[1050,.009],
      chords:'1563412536452511',pattern:'.153.351',
      tune:'3-5-6-53 2--.5-32 1-3-6--5 3---..23 4-6-8-96 5--.3--1 2-4-6-54 2---..12 '+
        '3--5.7-5 6-8-9--8 6-4-1-46 5---..32 4--.6-43 2-5-7-92 3-2-1--- ....5-32'
    },
    clubroom:{
      title:'放课后圆舞曲',key:58,bpm:98,lead:'reed',back:'felt',air:[630,.009],
      chords:'1436251516432511',pattern:'..3.5.',
      tune:'5--321 6---.4 3-5-7- 6--.31 2-4-6- 7---.2 3-5-8- 7--.65 '+
        '8--.35 6-8-9- 6--.41 3---.5 4-3-2- 7--.92 1----- ..1-3-'
    },
    rain:{
      title:'玻璃雨',key:63,bpm:66,lead:'tine',back:'felt',air:[2050,.012],
      chords:'6245362563412456',pattern:'.3.7..5.',swing:.19,
      tune:'..3--.53 4---..24 6--.8-76 5---.... .7-53--. 1---..31 2-.4.6-5 2---..32 '+
        '1--.3--5 7--..3-- 6---.4-6 5---3--. 4--.2-34 6--8.6-4 5---..23 1-------'
    },
    lodge:{
      title:'山间萤火',key:55,bpm:91,lead:'flute',back:'harp',air:[1420,.008],
      chords:'6154612561454251',pattern:'15.35.',
      tune:'6--.53 5-3.12 5--.32 1---.. 3-56-- 8-9.85 6--.21 2----- '+
        '6-8.96 5--.31 6--.86 5--.32 1-4.68 9--.64 5-2.32 1-----'
    },
    snow:{
      title:'初雪来信',key:56,bpm:72,lead:'glass',back:'tine',air:[380,.015],
      chords:'1325412543612511',pattern:'.1.5.7',
      tune:'8---75 3---.. .4-62- 5---32 1-4-6- 5---.3 2-6-4- 2----- '+
        '6--.48 7-5-3- 6---.3 5--.31 4-6-9- 7---52 3-2-1- --....'
    },
    arena:{
      title:'决胜之夏',key:60,bpm:108,lead:'bow',back:'felt',air:[540,.014],
      chords:'6451632545612351',pattern:'1.53.153',
      tune:'3-3.6--8 6-4.1--- 2-5-7-95 8---..53 6.68.9-8 7---5-3- 4-2.4-6- 5---..32 '+
        '4--61-46 5--72-57 8--9.6-3 5---.3-1 2-46.9-6 7--.3-57 9-7-5-2- 1-----..'
    }
  };
  function room(){
    const id=document.documentElement.dataset.room;
    return Object.hasOwn(songs,id)?id:'sakura';
  }
  const scale=[0,2,4,5,7,9,11];
  const pitch=(key,n)=>key+12*Math.floor(n/7)+scale[n%7];
  const hz=midi=>440*2**((midi-69)/12);

  // Attack, decay, relative harmonics. A second, shorter voice on the lead
  // lets the brighter partials die away before the body of each note.
  const voices={
    felt: [.009,1.6,1,.42,.18,.06,.038,.02],
    harp: [.005,.94,1,.29,.27,.09,.025,.03],
    reed: [.075,1.9,1,.08,.34,.03,.09],
    tine: [.012,2.2,1,.16,.06,.02,.05],
    flute:[.095,2.6,1,.16,.045,.01],
    glass:[.019,1.9,1,.05,.12,.01,.025],
    bow:  [.085,2.7,1,.38,.27,.16,.07,.03],
    bass: [.026,1.9,1,.56,.17,.078,.01]
  };
  const banks=new WeakMap();
  function bank(ctx){
    if(!banks.has(ctx))banks.set(ctx,{});
    return banks.get(ctx);
  }
  function timbre(ctx,name){
    const cache=bank(ctx);
    if(!cache[name]){
      const harmonics=new Float32Array([0,...voices[name].slice(2)]);
      cache[name]=ctx.createPeriodicWave(new Float32Array(harmonics.length),harmonics);
    }
    return cache[name];
  }
  function noise(ctx){
    const cache=bank(ctx);
    if(!cache.noise){
      const buffer=ctx.createBuffer(1,32000,16000),data=buffer.getChannelData(0);
      let seed=3011;
      for(let i=0;i<data.length;i++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        data[i]=seed/2147483648-1;
      }
      cache.noise=buffer;
    }
    return cache.noise;
  }

  const layers={music:null,ambience:null},positions=new Map();
  let unlocked=false,away=false,playing=false,final=false,riichi=0,duckUntil=0;
  function start(ctx,id,music){
    const song=songs[id],bars=song.tune.split(' '),meter=song.pattern.length;
    const sources=new Set(),mix=ctx.createGain(),level=ctx.createGain(),focus=ctx.createGain();
    mix.connect(level).connect(focus).connect(ctx.destination);
    level.gain.value=0;
    // One quiet early reflection, shared by all instruments.
    const echo=ctx.createDelay(1),send=ctx.createGain();
    echo.delayTime.value=9/song.bpm;
    send.gain.value=.14;
    echo.connect(send).connect(mix);
    function channel(pan){
      const node=ctx.createStereoPanner?.()||ctx.createGain();
      if(node.pan)node.pan.value=pan;
      node.connect(mix);
      node.connect(echo);
      return node;
    }
    const left=channel(-.24),right=channel(.21);
    let step=music?(positions.get(id)||0):0;
    let timer,next=ctx.currentTime+.035,stopping=false,volume=0;
    function dispose(){
      for(const node of [left,right,echo,send,mix,level,focus])node.disconnect();
    }
    function add(source,amp,t,end,extra){
      sources.add(source);
      source.onended=()=>{
        sources.delete(source);
        source.disconnect();
        amp.disconnect();
        extra?.disconnect();
        if(!sources.size&&stopping)dispose();
      };
      source.start(t);
      if(end)source.stop(end);
    }
    function tone(t,freq,length,gain,attack,wave,to,channel=right){
      const osc=ctx.createOscillator(),env=ctx.createGain();
      if(wave)osc.setPeriodicWave(timbre(ctx,wave));
      osc.frequency.value=freq;
      if(to){
        osc.frequency.setValueAtTime(freq,t);
        osc.frequency.exponentialRampToValueAtTime(to,t+length);
      }
      env.gain.setValueAtTime(0,t);
      env.gain.linearRampToValueAtTime(gain,t+attack);
      if(wave){
        const held=attack>.06;
        env.gain.exponentialRampToValueAtTime(gain*(held ? .54 : .12),t+length*(held ? .64 : .54));
      }
      env.gain.exponentialRampToValueAtTime(.00001,t+length);
      osc.connect(env).connect(channel);
      add(osc,env,t,t+length+.01);
    }
    function play(t,midi,voice,duration,gain,solo=false){
      const [attack,decay]=voices[voice],freq=hz(midi);
      const length=Math.min(decay,duration+.36);
      tone(t,freq,length,gain,attack,voice,null,solo?right:left);
      if(solo){
        const sustained=attack>.06;
        const ratio=sustained?1.003:voice==='glass'?2.714:voice==='tine'?3.02:2.008;
        tone(t+.004,freq*ratio,sustained?length:.34,gain*(sustained ? .29 : .17),attack,null,null,left);
      }
    }
    function weather(){
      const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain();
      const [freq,gain]=song.air;
      src.buffer=noise(ctx);
      src.loop=true;
      filter.type='bandpass';
      filter.frequency.value=freq;
      filter.Q.value=id==='rain' ? .48 : .85;
      amp.gain.value=gain;
      src.connect(filter).connect(amp).connect(mix);
      add(src,amp,ctx.currentTime,null,filter);
    }
    function outside(t,bar){
      if(id==='rain'){
        tone(t+.09*(bar%5),830+(bar*137)%450,.18,.005,.004,null,620);
        tone(t+.65,1410,.1,.0025,.003,null,1050);
      }else if(id==='sakura'&&bar%5===1){
        tone(t,1630,.35,.005,.038,null,2290);
        tone(t+.24,2100,.31,.0035,.015,null,1460);
      }else if(id==='lodge'&&bar%4===1){
        for(let j=0;j<3;j++)tone(t+j*.11,2840,.12,.002,.026,null,3230);
      }else if(id==='clubroom'&&bar%7===3){
        tone(t,1180,.6,.003,.07,null,890);
      }else if(id==='snow'||id==='arena'){
        const wind=ctx.createBufferSource(),amp=ctx.createGain(),filter=ctx.createBiquadFilter();
        wind.buffer=noise(ctx);
        wind.loop=true;
        filter.type='bandpass';
        filter.frequency.value=id==='snow'?230:840;
        amp.gain.setValueAtTime(0,t);
        amp.gain.linearRampToValueAtTime(.023,t+1.2);
        amp.gain.linearRampToValueAtTime(0,t+3.1);
        wind.connect(filter).connect(amp).connect(mix);
        add(wind,amp,t,t+3.11,filter);
      }
    }
    function arrange(t,bar,i,beat){
      const b=bar%bars.length,root=Number(song.chords[b])-1,key=song.key;
      const chord=degree=>pitch(key-12,root+degree-1);
      // The bridge thins the melody and reverses the picking pattern. The
      // return switches soloists. Phrasing varies over a 48-bar cycle.
      const section=Math.floor(bar/bars.length)%3;
      const voice=section===2?song.back:song.lead;
      const accent=(1+.075*Math.sin(step*1.71))*(playing ? .81 : 1);
      const lead=Number(bars[b][i]);
      if(lead&&(section!==1||b%4>=2||riichi)){
        let held=1;
        while(bars[b][i+held]==='-')held++;
        const level=voices[voice][0]>.06 ? .048 : .066;
        play(t+.012,pitch(key,lead-1),voice,beat*held,level*accent,true);
      }
      const pick=Number(song.pattern[section===1?meter-i-1:i]);
      if(pick)play(t+.017,chord(pick),song.back,beat*2,.029*accent);
      if(!i){
        play(t,chord(1)-12,'bass',beat*meter,.055*accent);
        if(section!==0||final)play(t+.03,chord(3),'bow',beat*meter,.023*accent);
      }
      if(i===meter/2&&(playing||id==='arena')){
        play(t,chord(5)-12,'bass',beat*2,.032*accent);
      }
      // An extra low ostinato enters in the last round. Riichi adds a
      // heartbeat, then an answering offbeat for multiple declarations.
      if((final||riichi)&&i%2===1)play(t,chord(i%4===1?1:5),'harp',.21,.023*accent);
      if(riichi&&(!i||i===meter/2||(riichi>1&&i===meter-1))){
        tone(t,101,.32,.065,.008,null,48);
      }
    }
    function tick(){
      if(stopping||ctx.state==='closed')return;
      if(ctx.state==='suspended'||ctx.state==='interrupted'){
        ctx.addEventListener('statechange',tick,{once:true});
        return;
      }
      const now=ctx.currentTime;
      // Never "catch up" a long main-thread stall by firing a burst of notes.
      if(next<now)next=now+.015;
      const tempo=music?(final?5:0)+Math.min(2,riichi)*6:0;
      const beat=30/(song.bpm+tempo);
      const i=step%meter,bar=Math.floor(step/meter);
      if(music)arrange(next,bar,i,beat);
      else outside(next,bar);
      step+=music?1:meter;
      next+=music?beat*(1+(song.swing||0)*(i%2?-1:1)):beat*meter;
      timer=setTimeout(tick,Math.max(12,(next-ctx.currentTime-.15)*1000));
    }
    function setVolume(value){
      if(volume===value)return;
      const now=ctx.currentTime;
      level.gain.cancelScheduledValues(now);
      level.gain.setTargetAtTime(value,now,volume ? .03 : .09);
      volume=value;
    }
    function duck(seconds){
      const now=ctx.currentTime;
      focus.gain.cancelScheduledValues(now);
      focus.gain.setTargetAtTime(.24,now,.023);
      focus.gain.setTargetAtTime(1,now+seconds,.23);
    }
    function stop(fade){
      clearTimeout(timer);
      stopping=true;
      ctx.removeEventListener('statechange',tick);
      if(music)positions.set(id,step%(bars.length*meter*3));
      const now=ctx.currentTime;
      level.gain.cancelScheduledValues(now);
      level.gain.setTargetAtTime(0,now,fade/6);
      for(const source of sources)source.stop(now+fade);
      if(!sources.size||ctx.state!=='running')dispose();
    }
    if(!music)weather();
    tick();
    return {ctx,id,stop,setVolume,duck};
  }

  function sync(){
    const prefs=app.preferences;
    const {sfx,musicVolume}=prefs;
    const volume=Math.min(100,Math.max(0,Number(musicVolume)||0))/100;
    const enabled=unlocked&&sfx&&volume&&!away&&!document.hidden;
    const id=room();
    // Independent clocks let the ambience toggle without restarting the tune.
    for(const name of Object.keys(layers)){
      const wanted=enabled&&prefs[name];
      let layer=layers[name];
      if(layer&&(!wanted||layer.id!==id)){
        layer.stop(wanted ? .32 : .045);
        layers[name]=layer=null;
      }
      if(!wanted)continue;
      if(!layer){
        const ctx=app.audioContext();
        if(!ctx||ctx.state==='closed')continue;
        layers[name]=layer=start(ctx,id,name==='music');
        if(duckUntil>ctx.currentTime)layer.duck(duckUntil-ctx.currentTime);
      }
      layer.setVolume(volume);
    }
  }
  function duck(seconds=2.5){
    for(const layer of Object.values(layers))if(layer){
      const now=layer.ctx.currentTime;
      duckUntil=Math.max(duckUntil,now+seconds);
      layer.duck(duckUntil-now);
    }
  }
  function setTable(state){
    playing=!!state&&state.phase!=='over'&&state.phase!=='result';
    final=playing&&state.roundIndex===(state.mode==='team'?4:3);
    riichi=playing?state.players.filter(p=>p.riichi).length:0;
  }
  function unlock(){
    if(unlocked&&(layers.music||layers.ambience)?.ctx.state==='suspended')app.audioContext();
    if(unlocked)return;
    unlocked=true;
    sync();
  }
  for(const event of ['click','keydown','touchend'])document.addEventListener(event,unlock,true);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{away=true;sync()});
  window.addEventListener('pageshow',()=>{away=false;sync()});
  return {sync,setTable,title:()=>songs[room()].title,duck};
})();
