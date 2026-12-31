const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=name=>fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8');
const {ROSTER,Letters}=vm.runInNewContext(source('cast')+'\n'+source('letters')+';({ROSTER,Letters})');

const copy=new Set();
const limits={greet:[1,22],close:[1,22],chapter1:[45,80],chapter2:[45,80],keepsake:[4,8]};
for(const {id} of ROSTER){
  const page=Letters.get(id);
  assert.ok(page&&Object.isFrozen(page),id);
  assert.equal(page,Letters.get(id));
  for(const [field,[min,max]] of Object.entries(limits)){
    const text=page[field];
    const label=id+'.'+field;
    assert.equal(typeof text,'string',label);
    assert.equal(text,text.trim(),label);
    assert.ok([...text].length>=min&&[...text].length<=max,label);
    assert.doesNotMatch(text,/[<>&\r\n]/,label);
    assert.match(text,/[一-鿿]/u,label);
    assert.ok(!copy.has(text),'Repeated text in '+label);
    copy.add(text);
  }
  assert.match(page.chapter1+page.chapter2,/你/,id);
}
for(const id of [undefined,'','constructor','__proto__'])assert.equal(Letters.get(id),undefined);
console.log('Passed '+ROSTER.length+' unique bond stories, greetings and keepsakes.');
