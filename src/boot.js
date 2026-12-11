(()=>{
 const media=MEDIA_ASSETS;
 function boot(index){
  window.gameArt=Object.fromEntries(Object.entries(media[index]).map(([k,v])=>[k,media64(v)]));window.gameImageType=index?'image/webp':'image/avif';
  try{
   const [css,code]=JSON.parse(unpack(media64('DEFLATE_DATA'),UNPACKED_SIZE));
   document.getElementById('app-css').textContent=css;
   const script=document.createElement('script');script.textContent=code;document.body.appendChild(script);
  }catch(err){document.body.textContent='游戏文件未能载入，请重新下载完整的 HTML。';throw err}
 }
 const probe=new Image();probe.onload=()=>boot(0);probe.onerror=()=>boot(1);probe.src='data:image/avif;base64,'+media64(Object.values(media[0])[0]);
})();
