import assert from "node:assert/strict";
import { repairPastBank,createExamDiagram } from "../js/data/past-display-repairs.js";
import { renderQuiz,validateBank } from "../js/exam.js";
import { renderPastExams } from "../js/theory.js";
class Element { constructor(tag){this.tagName=tag;this.children=[];this.textContent="";this.disabled=false;this.classList={toggle(){},add(){}};this.handlers={};} append(...x){this.children.push(...x)} replaceChildren(...x){this.children=x} setAttribute(){} addEventListener(n,f){this.handlers[n]=f} get childElementCount(){return this.children.length} }
globalThis.document={createElement:t=>new Element(t),createElementNS:(_,t)=>new Element(t)};
const q=(id)=>({id,source:"past",prompt:id,options:["a","b","c","d"],answer:0,units:[1],blocks:[{type:"image",src:"x"}],explanation:"설명"});
const bank=repairPastBank({questions:[q("ca-2018-2-24"),q("ca-2018-2-12"),q("other")],materials:{"ca-2018-2-cpu-original":{blocks:[{type:"image"}]}},exams:[]});
validateBank(bank);assert.equal(bank.questions[0].blocks[0].type,"code");assert.equal(bank.questions[0].blocks.length,1);assert.match(bank.questions[1].prompt,/㉯와 ㉱/);assert.equal(bank.questions[2].blocks[0].type,"image");assert.equal(bank.materials["ca-2018-2-cpu-original"].blocks[0].kind,"cpu");
const controlBank=repairPastBank({questions:[18,19,20,21].map(n=>({...q("ca-2019-2-pilot-"+n),materialId:"ca-2019-2-control-diagram"})),materials:{"ca-2019-2-control-diagram":{blocks:[{type:"image",src:"original"}]}},exams:[]});
validateBank(controlBank);
assert.match(controlBank.questions[0].prompt,/㉰/);
assert.match(controlBank.questions[0].options[2],/시프터/);
assert.equal(controlBank.questions[0].answer,0);
assert.match(controlBank.questions[1].prompt,/MUX1에서 ㉮로.*6비트.*㉯/);
assert.equal(controlBank.questions[1].answer,0);
assert.match(controlBank.questions[2].prompt,/㉮/);
assert.equal(controlBank.questions[2].answer,2);
assert.equal(controlBank.questions[3].prompt,"ca-2019-2-pilot-21");
assert.equal(controlBank.materials["ca-2019-2-control-diagram"].blocks[0].src,"original");
for(const kind of ["cpu","bst","gates","erd","tree","graph"]) assert.ok(createExamDiagram(kind).children.length>0);
const walk=n=>[n,...n.children.flatMap(walk)];
const btn=(host,t)=>walk(host).find(e=>e.tagName==="button"&&e.textContent===t);
const click=e=>{assert.ok(e&&!e.disabled);e.handlers.click()};
const host=new Element("main");const list=[q("a"),q("b"),q("c")];
renderQuiz(host,list,{mode:"study"});assert.ok(btn(host,"학습 결과 보기").disabled);
click(walk(host).find(e=>e.tagName==="button"&&e.className==="extra-choice theory-option"));
click(btn(host,"다음 문제"));click(btn(host,"다음 문제"));
const opts=walk(host).filter(e=>e.tagName==="button"&&e.className==="extra-choice theory-option");click(opts[1]);click(btn(host,"학습 결과 보기"));
const texts=walk(host).map(e=>e.textContent);assert.ok(texts.includes("50점"));assert.ok(texts.some(t=>t.includes("응답 2 / 3문제")&&t.includes("미응답 1")));assert.ok(!texts.includes("QUESTION 2"));assert.ok(texts.includes("QUESTION 3"));
click(btn(host,"틀린 문제 풀이만 보기 (1)"));
const filtered=walk(host).map(e=>e.textContent);
assert.ok(filtered.includes("50점"));
assert.ok(!filtered.includes("QUESTION 1")&&!filtered.includes("QUESTION 2"));
assert.ok(filtered.includes("QUESTION 3"));
click(btn(host,"전체 풀이 (2)"));
assert.ok(walk(host).some(e=>e.textContent==="QUESTION 1"));
click(btn(host,"틀린 문제 다시 풀기"));
assert.ok(btn(host,"학습 결과 보기").disabled);
assert.ok(walk(host).some(e=>e.className==="extra-question"&&e.textContent==="b"));
assert.ok(walk(host).some(e=>e.textContent==="1 / 2문제 · 응답 0개"));
click(btn(host,"다음 문제"));
assert.ok(walk(host).some(e=>e.className==="extra-question"&&e.textContent==="c"));
renderQuiz(host,list,{mode:"exam"});click(walk(host).find(e=>e.tagName==="button"&&e.className==="extra-choice theory-option"));assert.ok(btn(host,"시험 제출").disabled);
console.log("PASS: question repair, vector diagrams, partial study result and exam-mode guard");

// Test sequential and random year-level past exams in both grading modes.
const pastQuestions=["a","b","c"].map((id,i)=>({...q(id),prompt:"original-"+id,sourceLabel:"기출 "+(i+1)+"번",blocks:[]}));
const pastBank={questions:pastQuestions,materials:{},exams:[{id:"year",year:2019,title:"2019",questionIds:["a","b","c"]}]};
const pastHost=new Element("main");
const oldRandom=Math.random;
try {
  Math.random=()=>0;
  for (const mode of ["학습 모드","시험 모드"]) {
    for (const order of ["sequential","random"]) {
      renderPastExams(pastHost,pastBank,()=>{});
      const select=walk(pastHost).find(e=>e.tagName==="select");
      assert.equal(select.value,"sequential");
      assert.deepEqual(select.children.map(e=>e.value),["sequential","random"]);
      select.value=order;
      click(btn(pastHost,mode));
      const expected=order==="random"?"original-b":"original-a";
      assert.ok(walk(pastHost).some(e=>e.textContent===expected),mode+" "+order+" first question");
      assert.ok(walk(pastHost).some(e=>e.textContent.includes("기출 "+(order==="random"?2:1)+"번")),"original source label");
      assert.ok(walk(pastHost).some(e=>e.className==="exam-choice-text"&&e.textContent==="a"));
    }
  }
  assert.deepEqual(pastBank.exams[0].questionIds,["a","b","c"]);
  assert.deepEqual(pastQuestions.map(q=>q.id),["a","b","c"]);
} finally { Math.random=oldRandom; }
console.log("PASS: year-level past exam sequential/random selection");

// Compare source installer and runtime repairs against original 2018 page 2.
const original2018=(await import("../scripts/ca2018-q11-21.mjs")).default;
const sample2018={questions:original2018,materials:Object.fromEntries(original2018.filter(q=>q.materialId).map(q=>[q.materialId,{blocks:[{type:"image",src:"original"}]}])),exams:[]};
const fixed2018=repairPastBank(sample2018);
validateBank(fixed2018);
const lookup18=n=>fixed2018.questions.find(q=>q.id==="ca-2018-2-"+n);
assert.match(JSON.stringify(lookup18(11).explanationBlocks),/10~13/);
assert.match(lookup18(12).prompt,/㉯와 ㉱/);
assert.match(lookup18(15).prompt,/40개의 레지스터.*㉰는 20개의 연산, ㉱는 12개의 연산/);
assert.equal(lookup18(15).options[lookup18(15).answer],"27");
assert.match(lookup18(18).prompt,/㉮로.*7비트.*㉯/);
assert.equal(lookup18(18).options[lookup18(18).answer],"128 × 27");
assert.match(lookup18(19).prompt,/㉰/);
assert.match(lookup18(19).options[2],/시프터/);
assert.equal(lookup18(19).answer,0);
assert.match(lookup18(20).prompt,/㉮/);
assert.equal(lookup18(20).options[lookup18(20).answer],"제어주소 레지스터");
assert.equal(lookup18(21).answer,1);
assert.equal(fixed2018.materials["ca-2018-2-control-original"].blocks[0].src,"original");
for(const n of [11,12,13,14,15,16,17,18,19,20,21]){
 const item=lookup18(n);
 assert.equal(item.answer,original2018.find(q=>q.id===item.id).answer);
}
console.log("PASS: 2018 original question label, numeric conditions and explanations");

const original2017=(await import("../scripts/ca2017-q11-20.mjs")).default;
const fixed2017=repairPastBank({questions:original2017,materials:{},exams:[]});
const find17=n=>fixed2017.questions.find(q=>q.id==="ca-2017-2-"+n);
assert.match(find17(14).prompt,/㉯/);
assert.match(find17(17).prompt,/㉲/);
assert.match(find17(18).prompt,/㉮로.*8비트.*㉯/);
assert.equal(find17(18).options[find17(18).answer],"256 × 28");
assert.match(find17(19).prompt,/㉮와 ㉰/);
assert.equal(find17(19).answer,2);
assert.equal(find17(19).options[2],"제어주소 레지스터, 처리장치");
assert.match(JSON.stringify(find17(11).explanationBlocks),/3\+3\+3\+4\+3=16/);
console.log("PASS: original 2017 exam labels and field widths");

// Review filters, retry including skipped items, and source titles.
const reviewHost=new Element("main");
const pick=(host,n)=>click(walk(host).filter(e=>e.tagName==="button"&&e.className==="extra-choice theory-option")[n]);
const questionText=host=>walk(host).find(e=>e.className==="extra-question")?.textContent;
const sourceText=host=>walk(host).find(e=>e.className==="exam-result-source")?.textContent;
const reviewQuestions=[
  {...q("r1"),sourceLabel:"2019학년도 2학기 컴퓨터구조 1번",acceptedAnswers:[0,1]},
  {...q("r2"),sourceLabel:"2018학년도 2학기 컴퓨터구조 2번"},
  {...q("r3"),sourceLabel:"2017학년도 2학기 컴퓨터구조 3번"}
];
const reviewExams=[
  {title:"2019학년도 2학기 컴퓨터구조 · 기말시험",questionIds:["r1"]},
  {title:"2018학년도 2학기 컴퓨터구조 · 기말시험",questionIds:["r2"]},
  {title:"2017학년도 2학기 컴퓨터구조 · 기말시험",questionIds:["r3"]}
];
renderQuiz(reviewHost,reviewQuestions,{mode:"study",exams:reviewExams});
pick(reviewHost,1);
click(btn(reviewHost,"학습 결과 보기"));
assert.ok(walk(reviewHost).some(e=>e.textContent==="100점"));
assert.equal(sourceText(reviewHost),reviewExams[0].title);
click(btn(reviewHost,"틀린 문제 풀이만 보기 (0)"));
assert.ok(walk(reviewHost).some(e=>e.textContent==="틀린 문제가 없습니다."));
click(btn(reviewHost,"틀린 문제 다시 풀기"));
assert.equal(questionText(reviewHost),"r2");
pick(reviewHost,0);click(btn(reviewHost,"다음 문제"));pick(reviewHost,0);
click(btn(reviewHost,"학습 결과 보기"));
assert.equal(sourceText(reviewHost),reviewExams.slice(1).map(e=>e.title).join("\n"));
assert.ok(!btn(reviewHost,"틀린 문제 다시 풀기"));
click(btn(reviewHost,"전체 다시 풀기"));assert.equal(questionText(reviewHost),"r1");
renderQuiz(reviewHost,reviewQuestions,{mode:"exam",exams:reviewExams});
pick(reviewHost,0);click(btn(reviewHost,"다음 문제"));pick(reviewHost,2);
click(btn(reviewHost,"다음 문제"));pick(reviewHost,0);click(btn(reviewHost,"시험 제출"));
assert.equal(sourceText(reviewHost),reviewExams.map(e=>e.title).join("\n"));
click(btn(reviewHost,"틀린 문제 풀이만 보기 (1)"));
assert.ok(walk(reviewHost).some(e=>e.textContent==="QUESTION 2"));
assert.ok(!walk(reviewHost).some(e=>e.textContent==="QUESTION 1"||e.textContent==="QUESTION 3"));
assert.ok(walk(reviewHost).some(e=>e.textContent==="2018학년도 2학기 컴퓨터구조 2번"));
click(btn(reviewHost,"틀린 문제 다시 풀기"));assert.equal(questionText(reviewHost),"r2");
assert.ok(btn(reviewHost,"다음 문제").disabled);
renderQuiz(reviewHost,[reviewQuestions[0]],{mode:"study",examTitle:"선택한 기말시험"});
pick(reviewHost,0);click(btn(reviewHost,"학습 결과 보기"));assert.equal(sourceText(reviewHost),"선택한 기말시험");
console.log("PASS: wrong-only review, skipped-question retries, multiple accepted answers, exam source labels");
