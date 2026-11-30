import assert from 'node:assert/strict';
import {answerKey} from '../scripts/ca2019-helpers.mjs';
import q1015 from '../scripts/ca2019-q10-15.mjs';
import q1621 from '../scripts/ca2019-q16-21.mjs';
import q2228 from '../scripts/ca2019-q22-28.mjs';
import q2935 from '../scripts/ca2019-q29-35.mjs';

const all=[...q1015,...q1621,...q2228,...q2935];
assert.equal(all.length,26,'2019년 10~35번 총 26문항');
assert.equal(answerKey,'33223222144213141113443214313213243','외부 공개 2019학년도 정답표 대조');
for(let n=10;n<=35;n++){
  const q=all[n-10];
  assert.equal(q.id,'ca-2019-2-pilot-'+String(n).padStart(2,'0'),'문항 id');
  assert.equal(q.answer,Number(answerKey[n-1])-1,`공개 정답표 ${n}번`);
  assert.equal(q.source,'past');
  assert.equal(q.options.length,4);
  assert.equal(q.shuffleOptions,false,'원본 선택지 순서');
  assert.equal(q.optionExplanations.length,4,`${n}번 모든 오답 분석`);
  assert.ok(q.optionExplanations.every(v=>v.trim().length>=25),`${n}번 개별 선택지 설명`);
  assert.ok(q.explanationBlocks.length>=3,`${n}번 개념 상세 해설`);
  assert.ok(q.explanationBlocks.some(b=>b.type==='heading'),`${n}번 개념 소제목`);
  assert.ok(JSON.stringify(q.explanationBlocks).length>450,`${n}번 해설 분량`);
}
const ids=new Set(all.map(q=>q.id));
assert.equal(ids.size,26);
for(const n of [13,14,15,18,19,20,21,30,31,32])assert.ok(all[n-10].materialId,`${n}번 공통 원본 그림 연결`);
for(const n of [10,12,17,21,25,27])assert.ok(all[n-10],`${n}번 원본 그림 추출 대상 존재`);
console.log('PASS: 2019 컴퓨터구조 10~35번 26문항, 정답표, 선택지별 해설, 공통 그림 참조 검증 완료');
