import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const rows = vm.runInNewContext(fs.readFileSync('dist/complete.js','utf8')+';completeWords');
assert.equal(rows.length,1200);
const irregular = Object.fromEntries(`
be was/were been
bear bore borne
blow blew blown
break broke broken
breed bred bred
bring brought brought
burst burst burst
cast cast cast
catch caught caught
come came come
creep crept crept
cut cut cut
do did done
draw drew drawn
dwell dwelt dwelt
fall fell fallen
feel felt felt
find found found
forbid forbade forbidden
get got gotten
give gave given
go went gone
have had had
hit hit hit
hold held held
keep kept kept
lay laid laid
let let let
lie lay lain
make made made
mislead misled misled
override overrode overridden
pay paid paid
prove proved proven
put put put
read read read
run ran run
set set set
sew sewed sewn
shed shed shed
show showed shown
sow sowed sown
spit spat spat
split split split
stand stood stood
sting stung stung
stink stank stunk
strive strove striven
take took taken
tear tore torn
think thought thought
underlie underlay underlain
undertake undertook undertaken
wear wore worn
wind wound wound
withdraw withdrew withdrawn
withhold withheld withheld
withstand withstood withstood
`.trim().split('\n').map(x=>{const [base,...forms]=x.split(' ');return [base,forms];}));
const doubled = new Set('ban blur bud clap compel cram crop dispel drag drop embed emit enroll equip grab lag plan plot propel rip skim skip slip snap step stir stop strap stun sum tip trim wrap'.split(' '));
// Whole expressions that are not verb entries (including a fixed modal phrase).
const exclude = new Set([28,177,1144]);
const hasVerbSense = m => /(?<!바)다(?=[\s\[,;()\]]|$)/.test(m);
const all = {};
for(const [n,word,meaning] of rows){
 if(exclude.has(n)||!hasVerbSense(meaning))continue;
 const match=word.match(/^(\(?)([a-z]+)(\)?)(.*)$/i);
 assert.ok(match,word);
 const [,left,base,right,tail]=match;
 const regular=base.endsWith('e')?base+'d':/[^aeiou]y$/.test(base)?base.slice(0,-1)+'ied':doubled.has(base)?base+base.at(-1)+'ed':base+'ed';
 const pair=irregular[base]??[regular,regular];
 // On longer expressions show just the inflected head verb rather than repeating the phrase.
 all[n]=tail||left||right?[base,...pair]:[word,...pair];
}
assert.deepEqual(all[3],['demonstrate','demonstrated','demonstrated']);
assert.deepEqual(all[4],['mislead','misled','misled']);
assert.deepEqual(all[456],['creep','crept','crept']);
assert.deepEqual(all[299],['lie','lay','lain']);
assert.deepEqual(all[989],['break','broke','broken']);
for(const n of [1,8,10,28,89,177,239,1144])assert.equal(all[n],undefined);
let html=fs.readFileSync('web/index.html','utf8');
const payload='/* COMPLETE_VERB_FORMS_START */\nconst completeVerbForms='+JSON.stringify(all)+';\n/* COMPLETE_VERB_FORMS_END */';
if(html.includes('/* COMPLETE_VERB_FORMS_START */')) {
 html=html.replace(/\/\* COMPLETE_VERB_FORMS_START \*\/[\s\S]*?\/\* COMPLETE_VERB_FORMS_END \*\//,payload);
} else {
 const key='const completeItems=';
 assert.ok(html.includes(key));
 html=html.replace(key,payload+'\n'+key);
}
fs.writeFileSync('web/index.html',html);
console.log('Verb entries:',Object.keys(all).length);
