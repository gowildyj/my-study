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
const texts=walk(host).map(e=>e.textContent);assert.ok(texts.includes("50점"));assert.ok(texts.some(t=>t.includes("응답 2 / 3문제")&&t.includes("미응답 1")));assert.ok(!texts.includes("QUESTION 2"));assert.ok(texts.includes("QUESTION 3"));click(btn(host,"틀린 문제 다시 풀기"));assert.ok(btn(host,"학습 결과 보기").disabled);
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
