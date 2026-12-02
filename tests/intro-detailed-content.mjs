import assert from "node:assert/strict";
import {introUnits,introBank} from "../js/data/computer-science-intro.js";
import {validateBank} from "../js/exam.js";
assert.equal(introUnits.length,15);validateBank(introBank);let groups=0,terms=0;
for(const [i,u] of introUnits.entries()){assert.equal(u.unit,i+1);const expanded=u.sections.filter(s=>s.blocks.some(b=>b.type==="heading"&&b.text==="적용 예제")&&s.blocks.some(b=>b.type==="note"&&b.text.startsWith("시험 포인트 · ")));assert.equal(expanded.length,[4,4,4,4,3,3,5,4,5,5,4,4,4,4,5][i]);for(const s of expanded){const h=s.blocks.filter(b=>b.type==="heading"&&b.text!=="적용 예제");terms+=h.length;assert.ok(s.blocks.filter(b=>b.type==="text").length>=h.length*2+1);for(const b of s.blocks.filter(b=>b.type==="table"))assert.ok(b.rows.every(r=>r.length===b.headers.length));}groups+=expanded.length;}
assert.equal(groups,62);assert.equal(terms,234);console.log("PASS: all 15 lessons, "+groups+" expanded sections, "+terms+" concept explanations");
