const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const script = name => fs.readFileSync(path.join(__dirname, '..', 'src', name + '.js'), 'utf8');
const {NationalFelt,ROSTER,SchoolArt}=vm.runInNewContext(
  ['cast','schools','national-felt'].map(script).join('\n')+';({NationalFelt,ROSTER,SchoolArt})'
);
const schools = new Set(ROSTER.map(c=>c.school));
const vars = new Map([['--felt-light','#90aaaa']]);
let writes=0;
const root = {dataset:{room:'sunset'},style:{
  setProperty(k,v){vars.set(k,v);writes++},
  removeProperty(k){vars.delete(k);writes++}
}};
NationalFelt.apply(root,null);
assert.equal(writes,0);
const marks = new Set();
for(const school of schools){
  const {crest,color,dark}=SchoolArt({school});
  const preview = NationalFelt.preview(school);
  assert.ok(preview.includes(school) && preview.includes(crest));
  assert.ok(preview.includes(color) && preview.includes(dark));
  assert.doesNotMatch(preview,/<(?:button|a|input)\b/);
  NationalFelt.apply(root,school);
  assert.equal(root.dataset.nationalFelt,school);
  assert.equal(vars.get('--nf-tone'),color);
  assert.equal(vars.get('--nf-cloth'),dark);
  const mark=decodeURIComponent(vars.get('--nf-mark'));
  assert.ok(mark.includes('xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(mark.includes(crest.slice(crest.indexOf('>')+1)));
  marks.add(mark);
  const before = writes;
  NationalFelt.apply(root,school);
  assert.equal(writes,before);
}
assert.equal(marks.size,schools.size);
for(const invalid of [null,'<script>',undefined]){
  NationalFelt.apply(root,ROSTER[0].school);
  NationalFelt.apply(root,invalid);
  assert.equal(NationalFelt.preview(invalid),'');
  assert.deepEqual(root.dataset,{room:'sunset'});
  assert.deepEqual([...vars],[['--felt-light','#90aaaa']]);
}
console.log('Championship table previews, school changes and reset passed for '+schools.size+' schools.');
