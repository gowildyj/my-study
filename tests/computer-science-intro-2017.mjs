import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {answerKey,answerGroups,mid} from '../scripts/cs2017-helpers.mjs';
import q3645 from '../scripts/cs2017-q36-45.mjs';
import q4657 from '../scripts/cs2017-q46-57.mjs';
import q5870 from '../scripts/cs2017-q58-70.mjs';
import {validateBank} from '../js/exam.js';

const questions=[...q3645,...q4657,...q5870];
assert.equal(answerGroups.join(' '),'14223 11223 23142 43112 44131 21142 24313','2017 공식 답안');
assert.equal(questions.length,35,'2017 36~70번 전체 35문항');
assert.equal(new Set(questions.map(q=>q.id)).size,35,'중복 ID 없음');
let explanations=0;
for(const [i,q] of questions.entries()){
  const n=i+36;
  assert.equal(q.id,'cs-intro-2017-2-'+n,n+'번 ID');
  assert.equal(q.answer,Number(answerKey[i])-1,n+'번 정답');
  assert.ok(q.prompt.startsWith(n+'. '),n+'번 표시');
  assert.equal(q.options.length,4,n+'번 네 보기');
  assert.ok(q.options.every(x=>typeof x==='string'&&x.trim()),n+'번 보기 누락');
  assert.equal(q.optionExplanations.length,4,n+'번 모든 오답 해설');
  assert.ok(q.optionExplanations.every(x=>x.trim().length>=12),n+'번 오답별 설명');
  explanations+=q.optionExplanations.length;
  assert.ok(q.explanationBlocks.length>=3,n+'번 개념 해설');
  assert.ok(q.explanationBlocks.some(x=>x.type==='heading'),n+'번 개념 소제목');
  assert.ok(q.explanationBlocks.some(x=>['text','steps','table'].includes(x.type)),n+'번 학습 내용');
  assert.ok(JSON.stringify(q.explanationBlocks).length>250,n+'번 해설 내용 길이');
  assert.equal(q.shuffleOptions,false,'원본 객관식 보기 순서');
  assert.equal(q.source,'past');
  assert.ok(q.sourceLabel.includes('2017학년도'));
}
assert.equal(explanations,140,'모든 보기 140개 설명');
for(const [number,id] of [[45,mid.bst],[46,mid.xor],[48,mid.direct]]){
  assert.equal(questions[number-36].materialId,id,number+'번 원본 공통 이미지');
}
const materials=Object.fromEntries(Object.values(mid).map(id=>[id,{blocks:[{type:'image',src:'data:image/png;base64,dGVzdA=='}]}]));
const bank={questions,materials,exams:[{id:'cs-intro-2017-2',year:2017,title:'2017 기말',questionIds:questions.map(q=>q.id)}]};
validateBank(bank);
// Existing 2019 exam remains usable alongside new 2017 set.
const oldQuestion={...questions[0],id:'cs-intro-2019-2-36',prompt:'2019 기존 문제'};
const both={questions:[oldQuestion,...questions],materials,exams:[
 {id:'cs-intro-2019-2',year:2019,title:'2019 기말',questionIds:[oldQuestion.id]},
 ...bank.exams]};
validateBank(both);
assert.equal(both.exams.length,2,'기존 시험 세트 보존');
const installer=await readFile(new URL('../scripts/install-computer-science-intro-2017.mjs',import.meta.url),'utf8');
assert.ok(installer.includes("exam-2-2018.pdf"),'원본 파일명 사용');
assert.ok(installer.includes("2017학년도"),'파일명/실제 시험연도 불일치 명시');
const crops=[...installer.matchAll(/\{name:'([^']+)',page:(\d),rect:\[([^\]]+)\]/g)];
assert.equal(crops.length,6,'원본 시험지 그림과 지문 6곳');
for(const [,name,p,coords] of crops){
 const [x,y,w,h]=coords.split(',').map(Number);
 assert.ok([1,2].includes(Number(p))&&x>=0&&y>=0&&w>0&&h>0&&x+w<=1&&y+h<=1,'그림 범위 '+name);
}
assert.equal(questions[38-36].answer,1,'2의 보수 -110');
assert.equal(questions[39-36].answer,1,'초과-127 지수 10000101');
assert.equal(questions[42-36].answer,0,'배낭 탐욕 선택: 물체1');
assert.equal(questions[45-36].answer,2,'BST successor 30');
assert.equal(questions[46-36].answer,1,'XOR 게이트 2번');
assert.equal(questions[70-36].answer,2,'TCP 순서 보장');
console.log('PASS: 2017 컴퓨터과학개론 35문항 / 오답별 분석 140개 / 정답표 / 원본 자료 6곳 / 기존 2019 시험 병합 호환');
