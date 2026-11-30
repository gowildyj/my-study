import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {answerKey,answerGroups,mid} from '../scripts/cs2019-helpers.mjs';
import q3645 from '../scripts/cs2019-q36-45.mjs';
import q4657 from '../scripts/cs2019-q46-57.mjs';
import q5870 from '../scripts/cs2019-q58-70.mjs';
import {validateBank} from '../js/exam.js';

const questions=[...q3645,...q4657,...q5870];
assert.equal(answerGroups.join(' '),'14223 12432 12421 12421 14312 41232 134E1');
assert.equal(questions.length,35);
assert.equal(new Set(questions.map(q=>q.id)).size,35);
for(const [i,q] of questions.entries()){
 const no=i+36,ch=answerKey[i],correct=ch==='E'?[1,3]:[Number(ch)-1];
 assert.equal(q.id,'cs-intro-2019-2-'+no,no+'번 ID');
 assert.deepEqual(q.acceptedAnswers||[q.answer],correct,no+'번 공식 정답표');
 assert.equal(q.options.length,4,no+'번 원문 선택지 수');
 assert.ok(q.options.every(x=>typeof x==='string'&&x.trim()),no+'번 보기 누락');
 assert.equal(q.optionExplanations.length,4,no+'번 선택지 해설 4개');
 assert.ok(q.optionExplanations.every(x=>x.trim().length>10),no+'번 선택지별 상세 설명 누락');
 assert.ok(q.explanationBlocks.length>=3,no+'번 개념 학습 섹션');
 assert.ok(q.explanationBlocks.some(x=>x.type==='heading'),no+'번 소제목');
 assert.ok(JSON.stringify(q.explanationBlocks).length>350,no+'번 해설 깊이');
 assert.equal(q.shuffleOptions,false,no+'번 원문 순서');
 assert.equal(q.source,'past');
 assert.ok(q.prompt.startsWith(no+'. '));
}
for(const [no,id] of [[45,mid.bst],[46,mid.gates],[53,mid.er],[56,mid.tree],[58,mid.graph]])
 assert.equal(questions[no-36].materialId,id,no+'번 원본 그림 참조');
assert.deepEqual(questions[69-36].acceptedAnswers,[1,3],'69번 공식 복수 정답 E = ②④');
const fake='data:image/png;base64,dGVzdA==';
const materials=Object.fromEntries(Object.values(mid).map(id=>[id,{blocks:[{type:'image',src:fake}]}]));
const bank={questions,materials,exams:[{id:'cs-intro-2019-2',year:2019,title:'2019 기말',questionIds:questions.map(q=>q.id)}]};
validateBank(bank);
const installer=await readFile(new URL('../scripts/install-computer-science-intro-2019.mjs',import.meta.url),'utf8');
const specs=[...installer.matchAll(/\{name:'([^']+)',page:(\d),rect:\[([^\]]+)\]/g)];
assert.equal(specs.length,6,'2019 원본 그림 추출 위치 6개');
for(const [,name,page,coords] of specs){
 const [x,y,w,h]=coords.split(',').map(Number);
 assert.ok(Number(page)>=1&&Number(page)<=2&&x>=0&&y>=0&&w>0&&h>0&&x+w<=1&&y+h<=1,name+' clipping');
}
assert.ok(installer.includes("vault/는 변경하지 않았습니다."),'do not mutate vault before encrypt');
console.log('PASS: 35개 문항/140개 선택지 해설/2019 공식 정답표/69번 복수 정답/원본 그림 6개/기존 My Study 시험 엔진');
