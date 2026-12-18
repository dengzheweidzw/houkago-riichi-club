// Score each character separately. The instrument sets the attack, decay and
// overtone, the rhythm gives note onsets, and each number is a MIDI pitch.
const SkillSound=(()=>{
  const instruments={
    harp:   ['sine',.008,.53,2.01,.15],
    reed:   ['triangle',.066,.55,2.00,.055],
    glass:  ['sine',.014,.66,2.71,.10],
    mallet: ['sine',.005,.32,3.03,.115],
    strings:['triangle',.025,.42,1.01,.23],
    chime:  ['sine',.023,.63,1.502,.21],
    bell:   ['sine',.006,.57,2.43,.17],
    synth:  ['triangle',.009,.37,2.00,.10]
  };
  const rhythm={
    lift:[.05,.21,.35,.62], skip:[.06,.145,.44,.535],
    drift:[.09,.38,.68],   race:[.04,.13,.22,.32,.56],
    pulse:[.04,.25,.46,.67],cascade:[.025,.135,.28,.47,.72],
    arc:[.07,.18,.39,.49,.74], pause:[.065,.18,.65]
  };
  const scores={
    saki:   ['harp','cascade',62,69,74,78,81],
    nodoka: ['synth','pulse',76,72,79,84],
    yuuki:  ['strings','race',62,69,71,74,81],
    koromo: ['chime','drift',74,69,62],
    hisa:   ['mallet','pause',69,70,76],
    mako:   ['reed','pulse',67,62,65,60],
    mihoko: ['glass','lift',65,72,77,81],
    kana:   ['strings','arc',62,57,69,74,76],
    shizuno:['bell','drift',55,62,67],
    ako:    ['mallet','race',74,79,74,83,86],
    kuro:   ['bell','cascade',60,67,72,76,84],
    yuu:    ['reed','drift',64,67,72],
    teru:   ['glass','arc',76,71,65,71,76],
    sumire: ['mallet','pause',76,76,64],
    toki:   ['bell','pulse',81,76,72,69],
    ryuuka: ['harp','skip',67,74,69,76],
    touka:  ['strings','lift',60,64,67,79],
    momoko: ['glass','pause',74,73,66],
    yumi:   ['strings','pulse',71,67,64,76],
    jun:    ['reed','arc',69,65,60,65,72],
    komaki: ['chime','cascade',62,67,69,74,72],
    tomoe:  ['harp','drift',69,76,74],
    haru:   ['mallet','skip',72,72,79,79],
    hatsumi:['reed','lift',67,69,74,72],
    kasumi: ['chime','drift',60,67,72],
    arata:  ['mallet','cascade',72,69,67,64,52],
    sera:   ['strings','lift',55,62,67,74],
    awai:   ['glass','arc',76,83,78,71,88],
    suzu:   ['synth','race',55,60,62,65,72],
    yuuko:  ['harp','skip',65,69,72,69],
    hiroe:  ['synth','skip',67,72,76,84],
    kinue:  ['harp','pause',69,76,72],
    kyouko: ['mallet','arc',71,67,69,65,62],
    shiromi:['chime','pause',67,65,69],
    aislinn:['harp','lift',72,79,76,84],
    kurumi: ['mallet','pause',74,67,55],
    sae:    ['bell','pulse',66,60,59,54],
    toyone: ['strings','cascade',57,64,69,72,76],
    hajime: ['bell','skip',67,79,79,67],
    tomoki: ['synth','race',72,76,79,83,86],
    takami: ['reed','lift',60,65,69,72],
    seiko:  ['mallet','arc',72,69,62,69,81],
    izumi:  ['synth','race',64,71,76,78,83],
    hiroko: ['mallet','pulse',67,71,74,71],
    miharu: ['harp','pulse',76,72,69,67],
    sumiyo: ['chime','pause',57,64,69],
    seika:  ['harp','cascade',64,66,68,71,76],
    satomi: ['mallet','lift',72,67,64,79],
    kaori:  ['glass','race',72,81,79,76,84],
    mutsuki:['reed','skip',60,67,72,67]
  };

  // Short filtered bursts share one repeatable noise sample per context.
  // Generating audio never consumes the match's random-number stream.
  const buffers=new WeakMap();
  function noise(ctx){
    if(buffers.has(ctx))return buffers.get(ctx);
    const buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const samples=buffer.getChannelData(0);
    let seed=1031;
    for(let i=0;i<samples.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      samples[i]=seed/2147483648-1;
    }
    buffers.set(ctx,buffer);
    return buffer;
  }
  const hz=note=>440*Math.pow(2,(note-69)/12);
  let active;
  function stop(){
    if(!active)return;
    const {ctx,out,sources}=active;
    active=null;
    if(ctx.state==='closed')return;
    const t=ctx.currentTime;
    // Fade this cue only. Speech, discard and settlement audio use other buses.
    const level=out.gain.value;
    out.gain.cancelScheduledValues(t);
    out.gain.setValueAtTime(level,t);
    out.gain.linearRampToValueAtTime(0,t+.024);
    for(const src of sources){
      try{src.stop(t+.03)}catch{/* Already ended on older WebKit. */}
    }
  }
  function play(ctx,character,{blocked=false,speed=1,voiced=false}={}){
    stop();
    const id=character?.id,score=scores[id];
    if(!ctx?.createGain||ctx.state==='closed'||!Array.isArray(score))return;
    const theme=SKILL_LINES[id].theme;
    const [instrument,pattern,...notes]=score;
    const [wave,attack,tail,ratio,harmonic]=instruments[instrument];
    const scale=speed>=2 ? .67 : 1;
    const start=ctx.currentTime+.014;
    const out=ctx.createGain(),scene=ctx.createGain();
    const cue=active={ctx,out,sources:[]};
    try{
      out.gain.value=voiced ? .44 : .81;
      // Keep the cue's attack, then make space for quieter syllables.
      if(voiced){
        out.gain.setValueAtTime(.44,start);
        out.gain.linearRampToValueAtTime(.34,start+.09*scale);
      }
      out.connect(ctx.destination);
      scene.connect(out);
      // A single, subdued early reflection. No feedback or long reverb tails.
      const echo=ctx.createDelay(),wet=ctx.createGain();
      echo.delayTime.value=.102*scale;
      wet.gain.value=.16;
      scene.connect(echo).connect(wet).connect(out);
      let last,latest=0;
      function shape(source,signal,at,len,level,rise,pan,channel){
        const t=start+at*scale,d=len*scale,end=t+d;
        const env=ctx.createGain();
        env.gain.setValueAtTime(0,t);
        env.gain.linearRampToValueAtTime(level,t+Math.min(rise*scale,d*.3));
        env.gain.exponentialRampToValueAtTime(level*.36,t+d*.47);
        env.gain.exponentialRampToValueAtTime(.00001,end);
        signal.connect(env);
        if(ctx.createStereoPanner&&pan){
          const stereo=ctx.createStereoPanner();
          stereo.pan.value=pan;
          env.connect(stereo).connect(channel);
        }else env.connect(channel);
        source.start(t);
        // Keep the destination connected for the final reflection.
        source.stop(end+.12*scale);
        cue.sources.push(source);
        if(end>latest){last=source;latest=end}
      }
      function tone(at,len,from,to,level,pan=0,type='sine',rise=.008,channel=scene){
        const source=ctx.createOscillator();
        source.type=type;
        source.frequency.setValueAtTime(from,start+at*scale);
        if(from!==to)source.frequency.exponentialRampToValueAtTime(to,start+(at+len)*scale);
        shape(source,source,at,len,level,rise,pan,channel);
      }
      function sweep(at,len,from,to,gain,rise,pan=0,channel=scene){
        const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
        source.buffer=noise(ctx);
        filter.type='bandpass';filter.Q.value=1.2;
        filter.frequency.setValueAtTime(from,start+at*scale);
        filter.frequency.exponentialRampToValueAtTime(to,start+(at+len)*scale);
        source.connect(filter);
        shape(source,filter,at,len,gain,rise,pan,channel);
      }
      const base=hz(notes[0]);
      switch(theme){
        case 'bloom':
          sweep(0,.77,630,3600,.071,.20,-.24);
          tone(.42,.65,base*2,base*2.02,.017,.36,'sine',.15);
          break;
        case 'tide':
          sweep(0,.92,340,1260,.099,.26,-.37);
          sweep(.38,.79,1070,320,.076,.19,.38);
          tone(.055,.18,base*.57,base*1.33,.04);
          break;
        case 'frost':
          for(const [i,f] of [1.5,2.25,3].entries())
            tone(.115*i,.24,base*f,base*f*.98,.021-i*.004,i%2 ? .5 : -.44);
          sweep(.1,.46,3000,1050,.049,.013);
          break;
        case 'flame':
          sweep(0,.54,195,1550,.16,.08);
          sweep(.26,.64,830,220,.126,.13);
          tone(.135,.34,base,base*.36,.046,0,'triangle');
          break;
        case 'thunder':
          sweep(.015,.29,2250,240,.152,.005);
          tone(.08,.34,202,81,.051,0,'triangle');
          sweep(.133,.51,387,154,.144,.04,.3);
          break;
        case 'orbit':
          tone(.035,.96,base*.5,base*.503,.039,-.38,'sine',.18);
          tone(.17,.93,base*.75,base*.754,.032,.38,'sine',.21);
          break;
        case 'vision':
          tone(0,.23,base*.5,base*2,.023,-.42,'sine',.024);
          for(const t of [.22,.302])tone(t,.09,base*1.5,base*1.5,.026,.4);
          break;
        case 'time':
          for(const i of [0,1,2,3]){
            const at=.04+i*.21,pan=i%2 ? .39 : -.39;
            sweep(at,.07,2500,900,.084,.003,pan);
            tone(at,.08,i%2?1210:980,460,.025,pan);
          }
          break;
        case 'ward':
          tone(0,.73,base*.75,base*.736,.053,0,'triangle',.012);
          tone(.05,.79,base*1.514,base*1.5,.023,.44,'sine',.06);
          sweep(.38,.30,460,1940,.082,.075);
          break;
        case 'gust':
          sweep(0,.65,450,2100,.096,.15,-.56);
          sweep(.29,.69,1750,380,.082,.16,.56);
          tone(.22,.52,base,base*1.5,.019,.33,'sine',.14);
          break;
        case 'fortune':
          for(const [i,at] of [.03,.26,.42,.51].entries()){
            tone(at,.19,base*2.01,base*2,.023-i*.004,i%2 ? .36 : -.32);
            sweep(at,.065,1710,800,.062,.003);
          }
          break;
        case 'ink':
          sweep(.035,.31,2350,710,.082,.053,-.28);
          sweep(.24,.44,600,2460,.065,.078,.32);
          tone(.41,.22,base*.8,base*.33,.036);
          break;
      }
      notes.forEach((note,i)=>{
        const at=rhythm[pattern][i];
        if(blocked&&at>.40)return;
        const f=hz(note),pan=(i/(notes.length-1)-.5)*.74;
        const final=i===notes.length-1;
        const level=i===0 ? .068 : final ? .062 : .049;
        tone(at,final?tail+.14:tail,f,f,level,pan,wave,attack);
        tone(at,tail*.72,f*ratio,f*ratio,level*harmonic,-pan,'sine',attack*.8);
      });
      if(blocked){
        scene.gain.setValueAtTime(1,start+.39*scale);
        scene.gain.linearRampToValueAtTime(0,start+.46*scale);
        sweep(.394,.23,2240,320,.15,.004,0,out);
        tone(.405,.36,332,118,.067,0,'triangle',.004,out);
        tone(.50,.44,216,155,.044,0,'sine',.016,out);
      }
      last.onended=()=>{
        if(active===cue)active=null;
        out.disconnect();
      };
    }catch{
      // Unsupported audio nodes must never interrupt play.
      out.disconnect();
      active=null;
    }
  }
  return {play,stop};
})();
