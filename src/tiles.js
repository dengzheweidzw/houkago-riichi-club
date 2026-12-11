// Japanese mahjong faces. All ink is vector artwork, even the characters.
const tileSVG = (() => {
  const ink = '#132c44', blue = '#174f85', jade = '#08745d', red = '#b72c47';
  // Each glyph is written on a 24 × 24 em square. Paths share a flat-ended nib.
  const letters = [
    'M2 12.7 Q11 12.9 20.8 11.8 L22 12.1',
    'M5.3 6.9 Q12 7.1 18.4 6.4 M2.3 17.7 Q12 17.8 21.3 16.8',
    'M4.2 4.5 Q12 4.8 19 4 M6.5 11.6 Q12.6 11.6 17.8 11 M2.2 19.2 Q11.2 19.6 21.7 18.6',
    'M2.9 4.7 L3.5 19.5 M3.1 4.9 L20.9 4.5 L20.1 19.9 M3.6 18.9 L20 18.6 M9.5 5.6 Q9.7 11.2 6.3 14 M14.3 5.7 L14.2 11.4 Q14.2 13.7 18.4 12.8',
    'M3.6 4.4 Q11.8 4.7 20 3.9 M5.2 10 L17.3 9.4 L16.5 19 M11.1 5 L8.7 18.7 M2.2 19.6 Q11.1 19.9 21.6 19.1',
    'M10.1 2.9 Q12.1 4.9 13 6.5 M2.3 9 Q12.6 9.1 21.8 8.3 M8.8 12.4 Q6.9 16.8 3.5 20.2 M15.1 12.6 Q18.4 15.6 20.5 19.7',
    'M2.2 11.3 Q12.2 10.4 21.4 8.4 M9.3 3 L9.2 16.6 Q9 20.2 13.4 20.1 L18.1 19.9 Q20.2 19.8 20.8 16.2',
    'M8.5 5 Q8.1 13.7 2.9 19.5 M14.5 3.9 Q15.7 13.9 21.6 18.8',
    'M2.8 9.6 L16.6 8.5 L15.5 17.3 Q15.3 20.2 17.8 20.1 L20 19.9 Q21.6 19.6 21.8 16.4 M9.4 2.7 Q10.1 14.2 3.6 21.2',
    // 萬、東、南、西、北、發、中
    'M2.3 4.5 L21.6 4.1 M7.8 2 L8.4 6.3 M16.8 1.8 L16 6 M5.9 7.7 L6.2 14.8 M6 7.8 L18.1 7.4 L17.9 14.1 L6.2 14.2 M6.4 10.8 L17.7 10.5 M12.1 8.1 L11.9 18.9 M2.9 16.1 L3.1 21.8 M3.1 16.1 L20.8 15.8 L20.3 22 L18.2 21.4 M7.5 19.4 L15.5 18.9 M14.8 17.5 L16.4 20.2',
    'M2.4 4.8 L21.7 4.3 M5.1 7.4 L5.5 15.8 M5.5 7.7 L18.9 7.2 L18.3 15.2 L5.9 15.4 M5.9 11.5 L18.2 11.1 M12 2.2 L11.8 22 M10.8 15.5 Q7.6 18.9 2.5 20.7 M13.4 15.5 Q17.7 19.3 21.9 20',
    'M2.4 5.1 L21.3 4.6 M12.2 2 L11.9 8.7 M4.3 9 L4.5 22 M4.4 9.2 L19.6 8.8 L19.4 21.9 L17.1 21.3 M8.1 10.8 L9.6 12.8 M15.8 10.6 L14.4 12.8 M7.4 13.6 L16.5 13.2 M7.2 16.7 L16.6 16.3 M12.1 13.6 L11.9 20.6',
    'M2.1 4.2 L21.7 3.7 M4 8.8 L4.3 20.5 M4.3 8.8 L20 8.3 L19.6 20.2 M4.6 19.6 L19.5 19.3 M9.6 4.4 L9.5 9 Q9.6 13 6.8 15.5 M14.5 4.3 L14.3 13.1 Q14.2 15.3 17.5 14.8',
    'M3 8.5 L8.3 8.1 M9.1 3 L9 20.8 M2.1 17.6 L8.4 14.8 M14.4 3.1 L14.2 17.4 Q14.1 20.1 16.6 20.1 L19.1 20 Q21 19.8 21.4 16.5 M20.3 7.6 L15.2 11.4',
    'M3.2 3.4 L10.1 3.5 Q8.9 7.6 2.2 11 M3.3 6.5 L5.6 8.3 M13.1 2.4 Q15.4 7.3 21.8 9.7 M17.1 3.1 L15.4 5 M20.4 5 L18 7.2 M5 10.2 L10.2 10 L9.9 13.3 L5.1 13.5 L4.4 16.2 L10.2 15.9 Q10.1 22.1 6.8 21.8 L5.2 21.3 M13.5 10.5 L17.8 10.3 L17.7 12.7 Q17.6 13.8 20.2 13.4 M13.5 10.9 Q13.4 13.3 12.2 14.1 M12.4 15.7 L19.6 15.2 Q17.8 19.9 11.4 22 M13.2 16.5 Q16.7 20.3 21.6 21.6',
    'M3.5 6.8 L3.9 16.1 M3.7 7 L20.2 6.5 L19.7 15.3 L4.1 15.6 M12 2 L11.8 22'
  ];
  function glyph(i, x, y, w, h, color, weight) {
    return '<path transform="translate('+x+' '+y+') scale('+(w/24)+' '+(h/24)+')" d="'+letters[i]+'" fill="none" stroke="'+color+'" stroke-width="'+weight+'" stroke-linecap="square" stroke-linejoin="round"/>';
  }
  const positions = {
    2:[[20,14],[20,39]], 3:[[10,12],[20,27],[30,42]],
    4:[[10,16],[30,16],[10,38],[30,38]], 5:[[10,12],[30,12],[20,27],[10,42],[30,42]],
    6:[[11,10],[29,10],[11,27],[29,27],[11,44],[29,44]],
    7:[[8,7],[20,14],[32,21],[10,33],[30,33],[10,45],[30,45]],
    8:[[11,7],[29,7],[11,20],[29,20],[11,34],[29,34],[11,47],[29,47]],
    9:[[8,11],[20,11],[32,11],[8,27],[20,27],[32,27],[8,43],[20,43],[32,43]]
  };
  const pinColors = {2:[blue,jade],3:[blue,red,jade],4:[blue,jade,jade,blue],5:[blue,jade,red,jade,blue],
    6:[jade,jade,red,red,red,red],7:[jade,jade,jade,red,red,red,red],
    8:Array(8).fill(blue),9:[jade,jade,jade,red,red,red,blue,blue,blue]};
  function dot(x,y,r,color) {
    return '<g transform="translate('+x+' '+y+') scale('+r+')" fill="'+color+'"><circle r=".85" fill="none" stroke="'+color+'" stroke-width=".3"/><path d="M-.12-.29L-.19-.55Q0-.62.19-.55L.12-.29Q.23-.25.29-.12L.55-.19Q.62 0 .55.19L.29.12Q.23.25.12.29L.19.55Q0 .62-.19.55L-.12.29Q-.25.23-.29.12L-.55.19Q-.62 0-.55-.19L-.29-.12Q-.23-.25-.12-.29Z"/></g>';
  }
  function medallion() {
    let petals='';
    for(let i=0;i<8;i++) petals+='<path transform="rotate('+45*i+')" d="M-2.9-8.4Q-4-11.6 0-14Q4-11.6 2.9-8.4L0-6.4Z" fill="'+(i%2?jade:blue)+'"/>';
    return '<g transform="translate(20 27)"><circle r="16.9" fill="none" stroke="'+blue+'" stroke-width="2.3"/><circle r="14.8" fill="none" stroke="'+jade+'" stroke-width=".8"/>'+petals+'<circle r="6.7" fill="none" stroke="'+red+'" stroke-width="1.5"/><path d="M0-5.3L1.7-2.4L5-1.6L3 1.1L3.2 4.5L0 3.2L-3.2 4.5L-3 1.1L-5-1.6L-1.7-2.4Z" fill="'+red+'"/><circle r="1.6" fill="#fff5d8"/></g>';
  }
  function stick(x,y,height,color,angle=0) {
    const scale=height/16;
    return '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+Math.min(1.5,scale*1.3)+' '+scale+')" fill="'+color+'"><path d="M-2-7.4Q0-8.4 2.1-7.4L1.6-1.4L2.3-.5L2.2.8L1.6 1.4L2.2 7.4Q.2 8.1-2.1 7.5L-1.6 1.3L-2.3.7L-2.2-.7L-1.6-1.3Z"/><path d="M-.7-5.7L0-6L-.3-2.1M-.5 2.8L-.1 2.5L-.1 6" stroke="#fff2cf" stroke-width=".5" fill="none"/></g>';
  }
  function bird() {
    return '<g stroke-linecap="round" stroke-linejoin="round"><path d="M7 44Q18 41 32 45" fill="none" stroke="'+ink+'" stroke-width="1.9"/><path d="M18.6 36L18.3 42.5L15.6 43.4M24.1 33.8L22.4 42.5L25.9 43.3" stroke="'+red+'" stroke-width="1.6" fill="none"/><path fill="'+blue+'" d="M6.1 43.7Q7.9 32 12.6 23.9Q9.8 26.3 7.5 27.1Q12.1 15.2 20.7 16Q20.3 11.8 23.2 8.5Q26.6 5.1 30.2 8.4Q32.3 10.1 31.4 13.7Q27 14.1 26.7 19.2Q31.9 27.4 26.5 33.4Q21.7 38.1 15.2 35.3L10 43.7L10.9 37.3Z"/><path fill="'+jade+'" d="M9.3 35.6Q11.8 24.7 18.6 19.6Q22.3 17.1 25.1 19.2Q22.1 27.5 14.1 32.3L16.8 27.4Z"/><path fill="#fff0cd" d="M14 27.1Q19 22.1 23 21.5Q19.1 24.7 14 27.1ZM24.1 17.4Q25.1 14.6 27.9 13.7Q25.7 16.4 25.9 19.3Z"/><path fill="'+red+'" d="M30.9 10.7L37.9 12.8L30.5 14.2ZM23.7 8.7Q22.7 6.4 20.3 5.3Q23.9 5 25.2 7.1Q25.2 5.5 24.2 3.7Q27.6 5.2 27.8 7.5Z"/><circle cx="28.2" cy="10.3" r="1.5" fill="#fff5df"/><circle cx="28.5" cy="10.4" r=".75" fill="'+ink+'"/></g>';
  }
  const souRows={2:[[1],[1]],3:[[1],[2]],4:[[2],[2]],5:[[2],[1],[2]],6:[[3],[3]],7:[[1],[3],[3]],9:[[3],[3],[3]]};
  function bamboo(n) {
    if(n===1)return bird();
    if(n===8) {
      let marks='';
      for(const y of [16,38])for(const [x,a] of [[7,17],[15,-17],[25,17],[33,-17]])marks+=stick(x,y,21,jade,a);
      return marks;
    }
    const rows=souRows[n],h=rows.length===2?18.5:13.3,ys=rows.length===2?[15,39]:[10,27,44];
    return rows.flatMap(([count],row)=>(count===1?[20]:count===2?[11,29]:[8,20,32]).map((x,i)=>stick(x,ys[row],h,
      (n===5&&row===1||n===7&&row===0||n===9&&i===1)?red:jade))).join('');
  }
  function draw(type) {
    if(type<9)return glyph(type,4,3,32,23,ink,2.7)+glyph(9,5,26,30,25,red,1.85);
    if(type<18){const n=type-8;
      return n===1?medallion():positions[n].map(([x,y],i)=>dot(x,y,n===2?8.8:n<6?6.6:n<8?5.5:5.1,pinColors[n][i])).join('');
    }
    if(type<27)return bamboo(type-17);
    if(type===31)return '<rect x="6.5" y="8" width="27" height="38" rx="2" fill="none" stroke="'+blue+'" stroke-width="2"/><rect x="9" y="10.5" width="22" height="33" rx="1" fill="none" stroke="'+blue+'" stroke-width=".6"/>';
    const i=type<31?type-17:type===32?14:15;
    return glyph(i,2,7,36,40,type===32?jade:type===33?red:ink,type===32?1.7:type===33?2.9:2.15);
  }
  const faces = Array.from({length:34},(_,type)=>'<svg xmlns="http://www.w3.org/2000/svg" class="tile-face" width="100%" height="100%" viewBox="0 0 40 54" aria-hidden="true" focusable="false">'+draw(type)+'</svg>');
  return type=>faces[type]||'';
})();
