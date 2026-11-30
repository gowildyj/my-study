import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {answerKey,answerGroups,mid} from '../scripts/cs2018-helpers.mjs';
import q3645 from '../scripts/cs2018-q36-45.mjs';
import q4655 from '../scripts/cs2018-q46-55.mjs';
import q5670 from '../scripts/cs2018-q56-70.mjs';
import {validateBank} from '../js/exam.js';

const questions=[...q3645,...q4655,...q5670];
assert.equal(answerGroups.join(' '),'42211 12411 42212 14314 21312 44112 13232','2018 기출 공개 답안');
assert.equal(questions.length,35,'2018년 36~70번 35문항');
assert.equal(new Set(questions.map(q=>q.id)).size,35,'중복 문항 없음');
for(const [i,q] of questions.entries()){
 const n=i+36;
 assert.equal(q.id,'cs-intro-2018-2-'+n,n+'번 ID');
 assert.equal(q.answer,Number(answerKey[i])-1,n+'번 정답');
 assert.ok(q.prompt.startsWith(n+'. '),n+'번 원문 번호');
 assert.equal(q.options?.length,4,n+'번 선택지 4개');
 assert.ok(q.options.every(x=>typeof x==='string'&&x.trim().length>=2),n+'번 원문 보기');
 assert.equal(q.optionExplanations?.length,4,n+'번 보기별 해설');
 assert.ok(q.optionExplanations.every(x=>x.trim().length>=12),n+'번 보기 설명');
 assert.ok(q.explanationBlocks?.length>=3,n+'번 개념 학습 깊이');
 assert.ok(q.explanationBlocks.some(x=>x.type==='heading'),n+'번 소제목');
 assert.ok(q.explanationBlocks.some(x=>['text','steps','table'].includes(x.type)),n+'번 개념/풀이');
 assert.ok(JSON.stringify(q.explanationBlocks).length>=320,n+'번 충분한 해설');
 assert.equal(q.shuffleOptions,false,n+'번 원본 보기 순서 보존');
 assert.equal(q.source,'past');
 assert.ok(q.sourceLabel.includes('2018학년도'));
}
for(const [n,id] of [[43,mid.bst],[53,mid.sql],[67,mid.graph],[69,mid.swap]])assert.equal(questions[n-36].materialId,id,n+'번 PDF 그림 연결');
const materialSrc='data:image/png;base64,dGVzdA==';
const materials=Object.fromEntries(Object.values(mid).map(id=>[id,{blocks:[{type:'image',src:materialSrc}]}]));
const exam2018={id:'cs-intro-2018-2',year:2018,title:'2018 기말',questionIds:questions.map(q=>q.id)};
validateBank({questions,materials,exams:[exam2018]});
const old2017={...questions[0],id:'cs-intro-2017-2-36',sourceLabel:'2017년 기존'};
const old2019={...questions[0],id:'cs-intro-2019-2-36',sourceLabel:'2019년 기존'};
validateBank({
 questions:[old2017,old2019,...questions],materials,exams:[
  {id:'cs-intro-2017-2',year:2017,title:'2017 기말',questionIds:[old2017.id]},
  {id:'cs-intro-2019-2',year:2019,title:'2019 기말',questionIds:[old2019.id]},
  exam2018
 ]
});
const installer=await readFile(new URL('../scripts/install-computer-science-intro-2018.mjs',import.meta.url),'utf8');
const specs=[...installer.matchAll(/\{name:'([^']+)',page:(\d),rect:\[([^\]]+)\]/g)];
assert.equal(specs.length,6,'원본 그림·지문 여섯 군데');
for(const [,name,p,coords] of specs){
 const [x,y,w,h]=coords.split(',').map(Number);
 assert.ok([1,2,3].includes(Number(p))&&x>=0&&y>=0&&w>0&&h>0&&x+w<=1&&y+h<=1,'그림 범위 '+name);
}
assert.equal(questions[39-36].answer,0,'2의 보수 10101010=-86');
assert.equal(questions[40-36].answer,0,'5비트 초과-15=10100');
assert.equal(questions[43-36].answer,3,'BST 35=(d)');
assert.equal(questions[46-36].answer,3,'디코더');
assert.equal(questions[53-36].answer,2,'SELECT FROM WHERE');
assert.equal(questions[67-36].answer,2,'인접리스트 원본 보기 3번');
assert.equal(questions[69-36].answer,2,'C swap ③ 틀림');
console.log('PASS: 컴퓨터과학개론 2018년 35문항·선택지별 해설 140개·정답표·원본 그림 6곳·기존 2017/2019 기출 유지');
