const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8');
const {ROSTER,NationalStory:story}=vm.runInNewContext(
  read('cast')+'\n'+read('national-story')+';({ROSTER,NationalStory})',
  {Math:{random(){assert.fail('Story must not consume random numbers')}}}
);
const schools=new Set(ROSTER.map(c=>c.school));
const seen=new Set();
function phrase(text,min,max){
  assert.equal(typeof text,'string');
  assert.ok([...text].length>=min&&[...text].length<=max,text);
  assert.doesNotMatch(text,/[<>&\n]/);
  assert(!seen.has(text),'Duplicate line: '+text);
  seen.add(text);
}
for(const school of schools){
  const info=story.info(school);
  assert.ok(Object.isFrozen(info));
  phrase(info.motto,6,12);
  phrase(info.title,4,7);
  phrase(info.scene,4,6);
  assert.equal(story.intro(school),story.intro(school,0));
  for(let stage=0;stage<3;stage++){
    phrase(story.intro(school,stage),18,30);
    if(stage===2){
      for(let rank=1;rank<=4;rank++)phrase(story.ending(school,stage,rank),25,40);
      continue;
    }
    // Preliminaries admit three schools, semifinals two.
    const pass=story.ending(school,stage,1),out=story.ending(school,stage,4);
    phrase(pass,25,40);
    phrase(out,25,40);
    for(let rank=1;rank<=4;rank++){
      assert.equal(story.ending(school,stage,rank),rank<=3-stage?pass:out);
    }
  }
}
for(const {id} of ROSTER){
  const lead=story.relay(id,1,0);
  const chase=story.relay(id,2,0);
  const rally=story.relay(id,4,8000);
  for(const line of [lead,chase,rally])phrase(line,8,19);
  assert.equal(story.relay(id,3,7900),chase);
  assert.equal(story.relay(id,2,20000),rally);
}
const first=ROSTER[0];
assert.equal(story.relay('constructor',1,0),'');
assert.equal(story.info('unknown'),null);
assert.equal(story.ending('unknown',2,1),'');
for(const bad of [-1,4,null,'1','constructor']){
  assert.equal(story.intro(first.school,bad),'');
  assert.equal(story.ending(first.school,bad,1),'');
}
for(const bad of [0,5,1.5,'1']){
  assert.equal(story.relay(first.id,bad,0),'');
  assert.equal(story.ending(first.school,2,bad),'');
}
console.log('Verified national stories, relay lines and championship rewards for '+schools.size+' schools and '+ROSTER.length+' players.');
