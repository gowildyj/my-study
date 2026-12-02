import assert from "node:assert/strict";
import { architectureUnits, architectureBank, getArchitectureUnit } from "../js/data/computer-architecture.js";
import { validateBank } from "../js/exam.js";
assert.equal(architectureUnits.length, 15);
validateBank(architectureBank);
assert.ok(architectureBank.questions.length >= 100);
assert.equal(new Set(architectureBank.questions.map(q=>q.prompt)).size, architectureBank.questions.length);
for (const [i,u] of architectureUnits.entries()) {
  assert.equal(u.unit,i+1); assert.equal(getArchitectureUnit(i+1),u);
  assert.ok(u.sections.length>=4 && u.formulas.length>=4 && u.concepts.length>=8);
  assert.ok(architectureBank.questions.filter(q=>q.units.includes(u.unit)).length>=8);
  for(const c of [...u.sections,...u.formulas]) for(const b of c.blocks) if(b.type==="table") for(const row of b.rows) assert.equal(row.length,b.headers.length);
}
for(const q of architectureBank.questions){assert.equal(q.source,"practice");assert.equal(new Set(q.options).size,4);assert.ok(q.explanation);assert.ok(q.units.every(n=>n>=1&&n<=15));}
console.log("Computer architecture original study bank OK: "+architectureBank.questions.length+" questions");
