// Championship finishes use the same school colours and badges as the lobby.
const NationalFelt=(()=>{
  const schools=new Set(ROSTER.map(c=>c.school));
  const marks=new Map();
  function finish(school){
    if(!schools.has(school))return null;
    if(!marks.has(school)){
      const {color,dark,crest}=SchoolArt({school});
      // Only internal, one-colour SVGs enter the table's decorative layer.
      const icon=crest.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
        .replace('currentColor','#ffe4a4');
      marks.set(school,{'--nf-tone':color,'--nf-cloth':dark,
        '--nf-mark':"url('data:image/svg+xml,"+encodeURIComponent(icon)+"')"});
    }
    return marks.get(school);
  }
  function apply(root,school){
    const previous=root.dataset.nationalFelt;
    if(previous===school)return;
    const theme=finish(school);
    if(theme){
      for(const [key,value] of Object.entries(theme))root.style.setProperty(key,value);
      root.dataset.nationalFelt=school;
    }else if(previous){
      for(const key of ['--nf-mark','--nf-tone','--nf-cloth'])root.style.removeProperty(key);
      delete root.dataset.nationalFelt;
    }
  }
  function preview(school){
    const theme=finish(school);
    if(!theme)return '';
    return '<span class="nf-preview" role="img" aria-label="'+school+'冠军牌桌" style="--nf-tone:'+theme['--nf-tone']+
      ';--nf-cloth:'+theme['--nf-cloth']+'"><span class="nf-seal">'+SchoolArt({school}).crest+'</span></span>';
  }
  return {apply,preview};
})();
