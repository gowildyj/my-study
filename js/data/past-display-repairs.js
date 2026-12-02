// Reconstructed question-display aids, not original PDF images.
// Applied only to the decrypted bank at runtime; original vault bytes are preserved.
// Reference: 2017–2019 KNOU exam pages, verified against original PDFs.
const code = text => ({type:"code",text});
const text = text => ({type:"text",text});
const diagram = kind => ({type:"examDiagram",kind});
const table = (headers,rows) => ({type:"table",headers,rows});
const memory = [
  ["A","기억된 데이터의 내용을 이용해 필요한 데이터를 찾고 읽는다."],
  ["B","프로그램의 허용 주소 공간이 주기억장치 용량을 초과할 때 보조기억장치 일부까지 활용한다."],
  ["C","주기억장치보다 빠른 소자로 구성하여 CPU와 주기억장치의 속도 차이를 줄인다."],
  ["D","한 기억장치 사이클 동안 여러 단어를 읽어 데이터 읽기 속도를 높인다."]
];
const byQuestion = new Map([
  ["ca-2019-2-pilot-25", [code("T₀ : MAR ← IR(adrs)\nT₁ : MBR ← M[MAR]\nT₂ : AC ← MBR")]],
  ["ca-2019-2-pilot-27", []],
  ["ca-2018-2-02", []],
  ["ca-2018-2-09", [code("Y·T₁ : R0 ← R0 + R1\n(NOT Y)·T₁ : R0 ← R0 + NOT(R1) + 1")]],
  ["ca-2018-2-24", [code("T₀ : MAR ← PC\nT₁ : MBR ← M[MAR], PC ← PC + 1\nT₂ : IR ← MBR")]],
  ["ca-2018-2-25", [code("T₀ : MAR ← IR(adrs)\nT₁ : MBR ← AC\nT₂ : M[MAR] ← MBR")]],
  ["ca-2018-2-27", []],
  ["ca-2017-2-06", [code("T₁ + T₂ : R0 ← NOT(R2) + 1,\n          R3 ← R4 ∧ R5")]],
  ["ca-2017-2-22", []],
]);
const materials = {
  "ca-2019-2-memory-definitions":[table(["구분","설명"],memory)],
  "ca-2018-2-cpu-original":[diagram("cpu")],
  "cs-intro-2019-bst":[diagram("bst")],
  "cs-intro-2019-logic-gates":[diagram("gates")],
  "cs-intro-2019-erd":[diagram("erd")],
  "cs-intro-2019-postorder-tree":[diagram("tree")],
  "cs-intro-2019-graph-adjacency":[diagram("graph"),table(["","1","2","3","4"],[["1","0","1","0","1"],["2","1","0","1","0"],["3","0","1","0","1"],["4","1","0","1","0"]])],
};
export function repairPastBank(bank) {
  if(!bank || !Array.isArray(bank.questions)) return bank;
  const fixedMaterials={...bank.materials};
  for(const [id,blocks] of Object.entries(materials))
    if(Object.hasOwn(fixedMaterials,id)) fixedMaterials[id]={...fixedMaterials[id],blocks};
  const questions=bank.questions.map(q=>{
    if(q.source!=="past") return q;
    let next=q;
    if(byQuestion.has(q.id)) next={...q,blocks:[...byQuestion.get(q.id),...(q.blocks??[]).filter(b=>b.type!=="image")]};
    if(q.id==="ca-2018-2-12"){
      next={...next,prompt:"위 처리장치 구조도에서 ㉯와 ㉱에 해당하는 것은 각각 무엇인가?",
        explanationBlocks:[
          {type:"heading",text:"데이터 경로에서 위치와 기능 확인"},
          text("㉮는 D 선택신호를 받아 레지스터 기록 위치를 고르는 디코더이다. ㉯는 ALU의 상태 정보를 보관하는 Flag Register, ㉰는 산술논리연산장치, ㉱는 결과를 이동시키는 Shifter이다."),
          table(["기호","연결","기능"],[["㉮","D → 레지스터 세트","Decoder"],["㉯","㉰ ↔ E","Flag Register"],["㉰","MUX A/B → F","ALU"],["㉱","㉰ → H → 출력","Shifter"]]),
          {type:"important",text:"㉯는 Flag Register, ㉱는 Shifter이다."}],
        optionExplanations:["정답. ㉯는 상태 레지스터, ㉱는 시프터이다.","Decoder는 ㉮, ALU는 ㉰이다.","시프터는 ㉱가 맞지만 Decoder는 ㉮이다.","㉯는 Flag Register이나 ㉱는 Multiplexer가 아닌 Shifter이다."]};
    }
    if(q.id==="ca-2018-2-02"){
      next={...next,explanationBlocks:[{type:"heading",text:"세 개의 명시된 레지스터와 논리 연산"},text("AND는 비트별 논리곱이며 R1, R2, R3는 명시적인 레지스터 오퍼랜드 세 개이다. 강의의 목적지 마지막 표기에서는 R3 ← R1 ∧ R2로 읽는다. ISA에 따라 목적지 표기 순서가 다를 수 있지만 다중 레지스터형 3주소 명령이라는 사실은 같다."),table(["주소 수","대표 구조"],[["0","스택"],["1","누산기"],["2·3","다중 레지스터"]]),{type:"important",text:"정답 ④ 다중 레지스터 구조."}],optionExplanations:["명시된 오퍼랜드가 3개이다.","AND는 전송이 아니라 논리연산이다.","누산기 하나를 암묵적으로 이용하는 형식이 아니다.","정답. 레지스터 세 개를 명시하는 다중 레지스터 구조이다."]};
    }
    return next;
  });
  return {...bank,questions,materials:fixedMaterials};
}

const NS="http://www.w3.org/2000/svg";
function node(tag,attrs={},label){
  const e=document.createElementNS(NS,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  if(label!==undefined)e.textContent=label;
  return e;
}
export function createExamDiagram(kind) {
  const dimensions={cpu:[360,210],bst:[340,190],tree:[340,202],gates:[340,160],erd:[360,220],graph:[240,180]};
  if(!Object.hasOwn(dimensions,kind))return null;
  const [w,h]=dimensions[kind];
  const svg=node("svg",{viewBox:`0 0 ${w} ${h}`,role:"img","aria-label":({cpu:"처리장치 블록도",bst:"이진 탐색 트리",tree:"이진트리",gates:"번호가 붙은 논리 게이트 네 가지",erd:"고객과 계좌의 개체 관계 다이어그램",graph:"정점 1부터 4까지의 무방향 그래프"})[kind],class:"exam-redrawn-diagram"});
  const line=(x1,y1,x2,y2)=>svg.append(node("line",{x1,y1,x2,y2,stroke:"currentColor","stroke-width":1.5}));
  const path=d=>svg.append(node("path",{d,fill:"none",stroke:"currentColor","stroke-width":1.6,"stroke-linecap":"round","stroke-linejoin":"round"}));
  const label=(x,y,s,size=12)=>svg.append(node("text",{x,y,"text-anchor":"middle","dominant-baseline":"middle","font-size":size,fill:"currentColor"},s));
  const circ=(x,y,r,s)=>{svg.append(node("circle",{cx:x,cy:y,r,fill:"var(--surface, #fff)",stroke:"currentColor","stroke-width":1.4}));if(s!==undefined)label(x,y,s)};
  const box=(x,y,width,height,s)=>{svg.append(node("rect",{x,y,width,height,rx:2,fill:"var(--surface, #fff)",stroke:"currentColor","stroke-width":1.4}));label(x+width/2,y+height/2,s)};
  const oval=(x,y,rx,ry,s)=>{svg.append(node("ellipse",{cx:x,cy:y,rx,ry,fill:"var(--surface, #fff)",stroke:"currentColor","stroke-width":1.3}));label(x,y,s,11)};
  const tree=(points,edges)=>{for(const [a,b] of edges){line(...points[a],...points[b]);}for(const [k,[x,y]] of Object.entries(points))circ(x,y,13,k);};
  if(kind==="bst"){
    tree({"35":[170,22],"30":[93,61],"55":[247,61],"15":[57,104],"44":[213,104],"88":[280,104],"7":[27,153],"22":[88,153],"40":[181,153]},[["35","30"],["35","55"],["30","15"],["15","7"],["15","22"],["55","44"],["55","88"],["44","40"]]);
  }else if(kind==="tree"){
    tree({A:[170,23],B:[93,64],C:[250,64],D:[55,108],E:[127,108],F:[215,108],G:[292,108],H:[25,158],I:[78,158],J:[109,158]},[["A","B"],["A","C"],["B","D"],["B","E"],["C","F"],["C","G"],["D","H"],["D","I"],["E","J"]]);
  }else if(kind==="graph"){
    tree({"1":[120,20],"2":[48,85],"4":[192,85],"3":[120,150]},[["1","2"],["1","4"],["2","3"],["3","4"]]);
  }else if(kind==="cpu"){
    box(37,17,100,30,"레지스터 세트");box(37,67,70,24,"㉮");box(37,106,70,24,"㉯");
    box(166,67,68,24,"MUX B");box(246,67,68,24,"MUX A");
    box(166,106,148,26,"㉰");box(166,148,148,26,"㉱");
    label(280,13,"입력데이터");path("M280 21 V52 H200 V67 M280 52 V67 M137 31 H264 V67 M183 31 V67");
    path("M72 47 V67 M200 91 V106 M280 91 V106 M240 132 V148 M240 174 V192 M240 184 H18 V31 H37 M107 118 H166");
    for(const [x1,y,x2,s,lx] of [[10,24,37,"C",10],[10,79,37,"D",10],[10,118,37,"E",10],[146,79,166,"B",142],[314,79,338,"A",347],[314,118,338,"F",347],[314,161,338,"H",347]]){line(x1,y,x2,y);label(lx,y-10,s,11);}
    label(240,203,"출력데이터");
  }else if(kind==="erd"){
    line(78,54,145,54);line(215,54,282,54);label(117,45,"1");label(249,45,"N");
    for(const [x,y] of [[31,119],[79,174],[136,201],[144,119]])line(78,65,x,y);
    line(180,74,180,145);line(282,65,252,119);line(282,65,326,119);
    box(54,43,48,23,"고객");box(258,43,48,23,"계좌");
    svg.append(node("polygon",{points:"145,54 180,34 215,54 180,74",fill:"var(--surface, #fff)",stroke:"currentColor","stroke-width":1.4}));label(180,54,"계좌 거래",10);
    oval(31,119,29,12,"고객 이름");oval(79,174,39,12,"주민등록번호");oval(136,201,36,12,"직장 주소");
    oval(144,119,29,12,"집 주소");oval(180,145,31,12,"거래일자");oval(252,119,31,12,"계좌번호");oval(326,119,24,12,"잔고");
  }else if(kind==="gates"){
    for(const [i,[x,y]] of [[15,10],[185,10],[15,85],[185,85]].entries()){
      label(x+7,y+8,String(i+1),11);
      line(x+31,y+20,x+48,y+20);line(x+31,y+42,x+48,y+42);
      label(x+25,y+20,"A",10);label(x+25,y+42,"B",10);
      if(i===0||i===2){path(`M${x+46} ${y+9} Q${x+83} ${y+8} ${x+106} ${y+31} Q${x+83} ${y+54} ${x+46} ${y+53} Q${x+67} ${y+31} ${x+46} ${y+9}`);if(i===0)path(`M${x+40} ${y+9} Q${x+61} ${y+31} ${x+40} ${y+53}`);}
      else {path(`M${x+48} ${y+9} H${x+78} A22 22 0 0 1 ${x+78} ${y+53} H${x+48} Z`);if(i===1)circ(x+104,y+31,4);}
      line(x+(i===1?108:i===3?100:106),y+31,x+128,y+31);label(x+135,y+31,"X",10);
    }
  }
  return svg;
}
