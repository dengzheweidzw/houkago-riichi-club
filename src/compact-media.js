// Convert the compact file representation to the image data used by the offline launcher.
function media64(text) {
 const alphabet='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+-;.=>?@^_`{|}~';
 const digits=new Uint8Array(128);
 for(let i=0;i<alphabet.length;i++)digits[alphabet.charCodeAt(i)]=i;
 const bytes=new Uint8Array(Math.floor(text.length*4/5));
 for(let start=0,offset=0;start<text.length;start+=5,offset+=4){
  let value=0;
  for(let j=0;j<5;j++)value=value*85+(start+j<text.length?digits[text.charCodeAt(start+j)]:84);
  for(let k=0;k<4&&offset+k<bytes.length;k++)bytes[offset+k]=value>>>(24-8*k);
 }
 const chunks=[];
 for(let i=0;i<bytes.length;i+=4096)chunks.push(String.fromCharCode(...bytes.subarray(i,i+4096)));
 return btoa(chunks.join(''));
}
