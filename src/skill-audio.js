// Reuse the game's unlocked audio graph. Only the four seats (or an explicitly
// selected gallery portrait) request voice data. The offline build embeds it.
const SkillAudio=(()=>{
  const embedded=/*__CLIPS__*/null;
  const cache=new Map();
  let serial=0,speaking=null;
  async function bytes(id){
    if(embedded)return Uint8Array.from(atob(embedded[id]),c=>c.charCodeAt(0)).buffer;
    const response=await fetch('assets/voice/'+id+'.mp3');
    if(!response.ok)throw Error('Voice unavailable');
    return response.arrayBuffer();
  }
  function clip(ctx,id){
    if(cache.has(id))return cache.get(id);
    if(cache.size>=10)cache.delete(cache.keys().next().value);
    const task=bytes(id).then(data=>new Promise((ok,fail)=>ctx.decodeAudioData(data,ok,fail)))
      .catch(()=>{if(cache.get(id)===task)cache.delete(id);return null;});
    cache.set(id,task);
    return task;
  }
  function prepare(ids){
    if(!app.preferences.voice||!app.preferences.sfx)return;
    const ctx=app.audioContext();
    if(ctx)for(const id of ids)clip(ctx,id);
  }
  function stop(){
    serial++;
    SkillSound.stop();
    if(!speaking)return;
    const {source,gain,ctx}=speaking;
    speaking=null;
    try{
      gain.gain.setTargetAtTime(0,ctx.currentTime,.008);
      source.stop(ctx.currentTime+.036);
    }catch{}
  }
  function play(character,{speed=1,blocked=false,duration=2200}={}){
    stop();
    const ctx=app.audioContext();
    if(!ctx||document.hidden)return;
    const voiced=app.preferences.voice, stamp=serial, start=performance.now();
    try{SkillSound.play(ctx,character,{speed,blocked:!!blocked,voiced});}catch{}
    if(!voiced)return;
    clip(ctx,character.id).then(buffer=>{
      if(!buffer||stamp!==serial||document.hidden||!app.preferences.sfx||!app.preferences.voice)return;
      const elapsed=(performance.now()-start)/1000;
      // Never play a late response over a later action or another character.
      const delay=Math.max(0,.105-elapsed);
      const room=duration/1000-elapsed-delay-.055;
      if(room<.45||buffer.duration>room*1.27)return;
      const gain=ctx.createGain(),source=ctx.createBufferSource();
      source.buffer=buffer;
      source.playbackRate.value=Math.max(1,buffer.duration/room);
      gain.gain.value=.79;
      source.connect(gain);gain.connect(ctx.destination);
      source.onended=()=>{
        source.disconnect();gain.disconnect();
        if(speaking?.source===source)speaking=null;
      };
      speaking={ctx,source,gain};
      source.start(ctx.currentTime+delay);
    }).catch(()=>{}); // Caption and the instrumental cue still work without a decoder.
  }
  return {prepare,play,stop};
})();
