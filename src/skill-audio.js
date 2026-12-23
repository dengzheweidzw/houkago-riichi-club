// Web builds fetch only the chosen language. Offline builds include both packs.
const SkillAudio=(()=>{
  const embedded=/*__CLIPS__*/null;
  const cache=new Map();
  let serial=0,speaking=null,sample=null;
  function voiceKey(id){
    return (app.preferences.voiceLanguage==='ja'?'voice-ja/':'voice/')+id;
  }
  async function bytes(key){
    if(embedded)return Uint8Array.from(atob(embedded[key]),c=>c.charCodeAt(0)).buffer;
    const response=await fetch('assets/'+key+'.mp3');
    if(!response.ok)throw Error('Voice unavailable');
    return response.arrayBuffer();
  }
  function clip(ctx,key){
    if(cache.has(key)){
      const task=cache.get(key);
      cache.delete(key);cache.set(key,task);
      return task;
    }
    if(cache.size>=10)cache.delete(cache.keys().next().value);
    const task=bytes(key).then(data=>new Promise((ok,fail)=>ctx.decodeAudioData(data,ok,fail)))
      .catch(()=>{if(cache.get(key)===task)cache.delete(key);return null;});
    cache.set(key,task);
    return task;
  }
  function prepare(ids){
    if(!app.preferences.voice||!app.preferences.sfx)return;
    const ctx=app.audioContext();
    if(ctx)for(const id of ids)clip(ctx,voiceKey(id));
  }
  // A preview may wait briefly before raising its curtain. Live turns never wait.
  function ready(id){
    if(!app.preferences.voice||!app.preferences.sfx)return Promise.resolve();
    const ctx=app.audioContext();
    if(!ctx)return Promise.resolve();
    let timer;
    const limit=new Promise(resolve=>{timer=setTimeout(resolve,1600);});
    return Promise.race([clip(ctx,voiceKey(id)),limit]).finally(()=>clearTimeout(timer));
  }
  function endSample(status){
    const update=sample;
    sample=null;
    update?.(status);
  }
  function stop(){
    serial++;
    if(typeof SkillSound!=='undefined')SkillSound.stop();
    endSample('idle');
    if(!speaking)return;
    const {source,gain,ctx}=speaking;
    speaking=null;
    try{
      gain.gain.setTargetAtTime(0,ctx.currentTime,.008);
      source.stop(ctx.currentTime+.036);
    }catch{}
  }
  function speak(ctx,buffer,delay){
    const gain=ctx.createGain(),source=ctx.createBufferSource();
    source.buffer=buffer;
    // Web Audio changes pitch with playback rate. Keep the exact recorded
    // delivery in auditions, gallery previews and both match speeds.
    source.playbackRate.value=1;
    gain.gain.value=.79;
    source.connect(gain);gain.connect(ctx.destination);
    source.onended=()=>{
      source.disconnect();gain.disconnect();
      if(speaking?.source===source){
        speaking=null;
        endSample('idle');
      }
    };
    if(typeof RoomMusic!=='undefined')RoomMusic.duck(buffer.duration+delay+.1);
    source.start(ctx.currentTime+delay);
    speaking={ctx,source,gain};
  }
  // Settings auditions are voice-only. They can be stopped even during a fetch.
  async function audition(id,update){
    if(sample){stop();return;}
    stop();
    const ctx=app.audioContext();
    if(!ctx||!app.preferences.voice){update('error');return;}
    const stamp=serial,key=voiceKey(id);
    sample=update;
    update('loading');
    const buffer=await clip(ctx,key);
    if(stamp!==serial)return;
    if(document.hidden||voiceKey(id)!==key||!app.preferences.sfx||!app.preferences.voice){stop();return;}
    if(!buffer){endSample('error');return;}
    try{
      speak(ctx,buffer,0);
      update('playing');
    }catch{endSample('error');}
  }
  function play(character,{speed=1,blocked=false,hold}={}){
    stop();
    const ctx=app.audioContext();
    if(!ctx||document.hidden)return;
    const voiced=app.preferences.voice, stamp=serial, start=performance.now();
    if(typeof RoomMusic!=='undefined')RoomMusic.duck(2.3);
    try{SkillSound.play(ctx,character,{speed,blocked:!!blocked,voiced});}catch{}
    if(!voiced)return;
    const key=voiceKey(character.id);
    clip(ctx,key).then(buffer=>{
      if(!buffer||stamp!==serial||document.hidden||!app.preferences.sfx||!app.preferences.voice||key!==voiceKey(character.id))return;
      const elapsed=(performance.now()-start)/1000;
      // A late fetch must not rewind the cut-in or play over the next turn.
      if(elapsed>.48||!Number.isFinite(buffer.duration)||buffer.duration<=0||buffer.duration>3.5)return;
      // Shorten the lead-in and the tail in fast mode, not the line itself.
      const fast=speed===2,delay=Math.max(0,(fast ? .075 : .105)-elapsed);
      speak(ctx,buffer,delay);
      hold?.(Math.ceil(1000*(delay+buffer.duration+(fast ? .055 : .085))));
    }).catch(()=>{}); // Caption and the instrumental cue still work without a decoder.
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  return {prepare,ready,play,audition,stop};
})();
