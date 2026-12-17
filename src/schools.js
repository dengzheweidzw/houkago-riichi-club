// Original, one-colour club emblems. They follow the same 40-unit medallion grid.
const SchoolArt=(()=>{
 const radial=(n,path)=>Array.from({length:n},(_,i)=>'<path transform="rotate('+i*360/n+' 20 20)" d="'+path+'"/>').join('');
 const mark={
  '清澄高校':['清澄','#ffabbc','#73344b',
   radial(5,'M20 18Q10 11 17 4L20 7L23 4Q30 11 20 18')+'<circle cx="20" cy="20" r="2"/>'],
  '龙门渕高校':['龙门渕','#cbb5ff','#51427c',
   '<path d="M5 23Q7 10 17 10L15 4L23 9L31 6L28 13L36 18L31 23L24 18Q13 15 12 25Q15 32 22 28L17 24Q28 20 31 27Q27 37 16 35Q7 32 5 23M23 13L25 16L28 15Z" fill-rule="evenodd"/>'],
  '风越女子高校':['风越','#9eeaf7','#1f536a',radial(3,'M21 19Q32 9 23 3Q14 1 10 12Q20 6 21 19M19 16L16 7L10 3Q14 17 19 16')],
  '阿知贺女子学院':['阿知贺','#ffcd91','#76412d',
   '<path d="M3 29L13 11L18 18L15 24L13 21L9 29ZM12 32L25 6L38 32H31L25 19L18 32ZM21 32L25 24L29 32Z"/>'],
  '白糸台高校':['白糸台','#ff9f98','#78333f',radial(4,'M20 18L15 10L20 2L25 10ZM23 17L29 8L32 12Z')],
  '千里山女子高校':['千里山','#a9ecda','#245c57',
   '<circle cx="20" cy="12" r="7"/><path d="M4 28L12 15L19 22L26 15L36 28L26 22L19 29L12 22ZM8 31L13 27L19 32L26 27L33 31L19 36Z"/>'],
  '鹤贺学园':['鹤贺','#95ccff','#305683',
   '<path d="M2 10L18 17L21 32L8 24L16 25ZM38 10L23 17L21 32L33 23L25 25ZM18 13L21 6L27 8L23 10L20 21Z"/>'],
  '永水女子高校':['永水','#8ddde8','#244870',
   '<path d="M20 3Q2 21 12 29Q21 9 28 24Q21 18 16 33Q38 34 29 14ZM7 26Q4 35 20 36Q36 35 33 26Q22 39 7 26Z"/>'],
  '姬松高校':['姬松','#ffaf93','#794046',
   '<path d="M20 4L9 13H16L6 21H15L3 30L18 28V35H22V28L37 30L25 21H34L24 13H31Z"/>'],
  '宫守女子高校':['宫守','#c6df9f','#45583d',
   '<path d="M4 7Q20 12 36 7L34 13L6 13ZM6 17H34V21H6ZM11 12H16L14 33H9ZM24 12H29L31 33H26ZM20 23L23 28L20 33L17 28Z"/>']
 };
 const emblems=new Map();
 for(const [school,[shortName,color,dark,art]] of Object.entries(mark)){
  const crest='<svg class="school-crest" viewBox="0 0 40 40" width="24" height="24" fill="currentColor" aria-hidden="true" focusable="false">'+art+'</svg>';
  emblems.set(school,{shortName,color,dark,crest});
 }
 return c=>emblems.get(c.school)||emblems.get('清澄高校');
})();
