import assert from "node:assert/strict";
import {aiLiteracySubject,aiLiteracyUnits,aiLiteracyBank,getAiLiteracyUnit} from "../js/data/ai-literacy.js";
import {validateBank} from "../js/exam.js";
assert.equal(aiLiteracySubject.unitCount,15);
assert.equal(aiLiteracyUnits.length,15);
validateBank(aiLiteracyBank);
assert.equal(aiLiteracyBank.questions.length,150);
assert.equal(new Set(aiLiteracyBank.questions.map(q=>q.prompt)).size,150);
assert.deepEqual(aiLiteracyBank.exams,[]);
for(let n=1;n<=15;n++){const u=getAiLiteracyUnit(n);assert.equal(u.unit,n);assert.equal(u.sections.length,8);assert.equal(u.concepts.length,8);assert.ok(u.formulas.length);assert.equal(aiLiteracyBank.questions.filter(q=>q.units.includes(n)).length,10);for(const c of u.sections)assert.equal(c.blocks.length,6);for(const c of u.formulas)for(const b of c.blocks)if(b.type==="table")for(const row of b.rows)assert.equal(row.length,b.headers.length);}
for(const q of aiLiteracyBank.questions){assert.equal(q.source,"practice");assert.equal(new Set(q.options).size,4);assert.ok(q.explanation&&q.reference);}
console.log("AI literacy: 15 lessons, 150 original questions validated");
