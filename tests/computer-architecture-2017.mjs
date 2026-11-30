import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {answerKey,answerGroups,mid} from '../scripts/ca2017-helpers.mjs';
import q0110 from '../scripts/ca2017-q01-10.mjs';
import q1120 from '../scripts/ca2017-q11-20.mjs';
import q2135 from '../scripts/ca2017-q21-35.mjs';
import {validateBank} from '../js/exam.js';

const questions=[...q0110,...q1120,...q2135];
assert.equal(answerGroups.join(' '),'23143 34142 42131 31334 34414 21212 14214','2017 official final exam answer key');
assert.equal(questions.length,35,'2017 entire 35 questions');
assert.equal(new Set(questions.map(q=>q.id)).size,35,'unique ids');
for(const [i,q] of questions.entries()){
 const n=i+1;
 assert.equal(q.id,'ca-2017-2-'+String(n).padStart(2,'0'),n+' ID');
 assert.equal(q.answer,Number(answerKey[i])-1,n+' answer key');
 assert.equal(q.options.length,4,n+' four options');
 assert.ok(q.options.every(x=>typeof x==='string'&&x.trim()),n+' original choice text');
 assert.equal(q.optionExplanations.length,4,n+' four explanation entries');
 assert.ok(q.optionExplanations.every(x=>typeof x==='string'&&x.trim().length>=12),n+' per-option review');
 assert.ok(q.explanationBlocks.length>=2,n+' detailed concept blocks');
 assert.ok(q.explanationBlocks.some(x=>x.type==='heading'),n+' concept heading');
 assert.ok(JSON.stringify(q.explanationBlocks).length>200,n+' conceptual analysis');
 assert.equal(q.shuffleOptions,false,n+' preserve source option order');
 assert.equal(q.source,'past',n+' original past paper');
 assert.ok(q.sourceLabel.includes('2017학년도'),n+' correct year');
}
for(const n of [7,8,9])assert.equal(questions[n-1].materialId,mid.addressing,'shared original memory figure');
for(const n of [11,12])assert.equal(questions[n-1].materialId,mid.controlWord,'shared original control word');
for(const n of [13,14,15])assert.equal(questions[n-1].materialId,mid.cpu,'shared original CPU architecture');
for(const n of [17,18,19,20])assert.equal(questions[n-1].materialId,mid.controller,'shared original ROM controller');
const materials=Object.fromEntries(Object.values(mid).map(id=>[id,{blocks:[{type:'image',src:'data:image/png;base64,dGVzdA=='}]}]));
const exam={id:'ca-2017-2',year:2017,title:'2017 기말',questionIds:questions.map(q=>q.id)};
validateBank({questions,materials,exams:[exam]});
const install=await readFile(new URL('../scripts/install-computer-architecture-2017.mjs',import.meta.url),'utf8');
const rects=[...install.matchAll(/\{name:'[^']+',page:(\d),rect:\[([^\]]+)\]/g)];
assert.equal(rects.length,14,'14 original source image crop regions');
for(const match of rects){
  const page=Number(match[1]),[x,y,w,h]=match[2].split(',').map(Number);
  assert.ok([1,2,3].includes(page)&&x>=0&&y>=0&&w>0&&h>0&&x+w<=1&&y+h<=1,'figure crop bounds');
}
assert.equal(questions[6].answer,3,'2017 immediate/direct question');
assert.equal(questions[7].answer,0,'2017 indirect/relative question');
assert.equal(questions[8].answer,3,'2017 indexed/register indirect question');
assert.equal(questions[14].answer,0,'2017 control word 20 bit');
console.log('PASS: all 35 questions / 140 choice explanations / official 2017 answer key / four shared diagrams / fourteen original PDF crops / My Study exam engine schema');
