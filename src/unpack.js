// Decode the standard raw DEFLATE stream containing the offline app.
function unpack(source, size){
 const input=Uint8Array.from(atob(source),c=>c.charCodeAt(0)), output=new Uint8Array(size);
 let bit=0, pos=0, last=0;
 function read(n){let v=0;for(let i=0;i<n;i++,bit++)v|=((input[bit>>3]>>(bit&7))&1)<<i;return v}
 function huffman(widths){
  const counts=new Uint16Array(16),next=new Uint16Array(16),table=[];
  for(const width of widths)if(width)counts[width]++;
  let code=0;for(let width=1;width<=15;width++)next[width]=code=(code+counts[width-1])<<1;
  widths.forEach((width,symbol)=>{if(width)table[(1<<width)+next[width]++]=symbol});
  return table;
 }
 function symbol(table){let index=1;do{index=index*2+read(1);if(table[index]!==undefined)return table[index]}while(index<65536);throw Error('压缩数据异常')}
 while(!last){
  last=read(1);const type=read(2);let words,dists;
  if(type===0){bit=(bit+7)&~7;const n=read(16);read(16);for(let i=0;i<n;i++)output[pos++]=read(8);continue}
  if(type===1){words=huffman(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8));dists=huffman(Array(32).fill(5))}
  else if(type===2){
   const nw=257+read(5),nd=1+read(5),nc=4+read(4),lengths=Array(19).fill(0);
   const order=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
   for(let i=0;i<nc;i++)lengths[order[i]]=read(3);
   const codes=huffman(lengths),all=[];
   while(all.length<nw+nd){const n=symbol(codes);if(n<16)all.push(n);else{const times=n===18?11+read(7):3+read(n===16?2:3);const value=n===16?all[all.length-1]:0;for(let i=0;i<times;i++)all.push(value)}}
   words=huffman(all.slice(0,nw));dists=huffman(all.slice(nw));
  }else throw Error('压缩数据异常');
  for(;;){
   const n=symbol(words);if(n<256){output[pos++]=n;continue}if(n===256)break;
   const i=n-257,extra=Math.max(0,(i>>2)-1);
   let len=i<8?3+i:i===28?258:3+((4+(i&3))<<extra)+read(extra);
   const d=symbol(dists),bits=d<4?0:(d>>1)-1;
   const dist=d<4?1+d:1+((2+(d&1))<<bits)+read(bits);
   while(len-->0){output[pos]=output[pos-dist];pos++}
  }
 }
 if(pos!==size)throw Error('文件不完整');
 return new TextDecoder().decode(output);
}
