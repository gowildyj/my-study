/**
 * Install the 2017 (not 2018) Computer Science Introduction final exam.
 * Source PDF is actually labeled 2017학년도 2학기 despite exam-2-2018.pdf filename.
 *
 * Usage:
 * node scripts/install-computer-science-intro-2017.mjs "$HOME/Downloads/exam-2-2018.pdf"
 *
 * Only writes private/data/subjects.json and private/data/<subject>/... JSON;
 * never touches vault or GitHub. Only encrypted outputs should be committed.
 */
import {readFile,writeFile,mkdir,copyFile,rename,mkdtemp,rm,stat} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {homedir,tmpdir} from 'node:os';
import {promisify} from 'node:util';
import {execFile} from 'node:child_process';
import {answerKey,mid} from './cs2017-helpers.mjs';
import q3645 from './cs2017-q36-45.mjs';
import q4657 from './cs2017-q46-57.mjs';
import q5870 from './cs2017-q58-70.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const pdf=resolve(process.argv[2]||join(homedir(),'Downloads/exam-2-2018.pdf'));
const questions=[...q3645,...q4657,...q5870];
const idFor=n=>'cs-intro-2017-2-'+n;
const examId='cs-intro-2017-2';
if(questions.length!==35||answerKey.length!==35)throw Error('2017년 컴퓨터과학개론 기출 35문항/정답표 수량 오류');
for(const [i,q] of questions.entries()){
 const n=i+36;
 if(q.id!==idFor(n)||q.answer!==Number(answerKey[i])-1||q.options?.length!==4||
 q.optionExplanations?.length!==4||q.explanationBlocks?.length<2||q.shuffleOptions!==false)throw Error('2017년 기출문항 검증 실패: '+n);
}
const figureSpecs=[
 {name:'q42-fractional-knapsack',page:1,rect:[.030,.687,.470,.110],questions:[42],label:'42번 원본 배낭 문제의 물체별 이익·무게 지문'},
 {name:'q45-bst',page:1,rect:[.640,.065,.305,.162],materialId:mid.bst,label:'45번 원본 이진 탐색 트리(BST) 그림'},
 {name:'q46-xor-truth-gates',page:1,rect:[.548,.220,.426,.161],materialId:mid.xor,label:'46번 원본 XOR 진리표 및 ①~④ 논리 게이트'},
 {name:'q48-direct-addressing',page:1,rect:[.541,.446,.429,.138],materialId:mid.direct,label:'48번 원본 직접 주소지정 방식의 명령어·기억장치 그림'},
 {name:'q50-db-definition',page:1,rect:[.542,.582,.432,.095],questions:[50],label:'50번 원본 데이터베이스 정의·괄호 지문'},
 {name:'q69-lan-description',page:2,rect:[.532,.695,.445,.141],questions:[69],label:'69번 원본 버스형 LAN 위상구조 조건 지문'}
];
const exec=promisify(execFile);
async function extractImages(){
 const pdfstat=await stat(pdf).catch(()=>{throw Error('원본 PDF를 찾을 수 없습니다: '+pdf+'\n파일명을 확인하거나 전체 경로를 인자로 전달하세요.');});
 if(pdfstat.size<1024)throw Error('원본 PDF 크기가 비정상적으로 작습니다.');
 const header=(await readFile(pdf)).subarray(0,5).toString('utf8');
 if(header!=='%PDF-')throw Error('실제 PDF가 아닙니다.');
 const scratch=await mkdtemp(join(tmpdir(),'my-study-cs2017-'));
 const images=new Map();
 try{
  for(const spec of figureSpecs){
   const out=join(scratch,spec.name+'.png');
   try{await exec('swift',[join(root,'scripts/extract-exam-figure.swift'),pdf,String(spec.page),...spec.rect.map(String),out],{timeout:120000,maxBuffer:1024*1024})}
   catch(e){throw Error('원본 그림 추출 실패 ['+spec.name+']: '+(e.stderr||e.message))}
   const bytes=await readFile(out);
   if(bytes.length<200||bytes.length>5*1024*1024||bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('추출한 PNG 형식 또는 크기 오류: '+spec.name);
   images.set(spec.name,{type:'image',src:'data:image/png;base64,'+bytes.toString('base64'),
     alt:spec.label,caption:spec.label+' · 2017학년도 2학기 컴퓨터과학개론 원본'});
  }
 }finally{await rm(scratch,{recursive:true,force:true})}
 return images;
}
const catalogPath=join(root,'private/data/subjects.json');
const catalog=JSON.parse(await readFile(catalogPath,'utf8'));
if(!Array.isArray(catalog))throw Error('기존 과목 목록이 올바르지 않습니다.');
const matched=catalog.find(s=>s.id==='computer-science-intro'||s.name==='컴퓨터과학개론');
if(matched&&matched.type!=='theory')throw Error('기존 과목 유형이 theory가 아닙니다. 기존 파일을 수정하지 않습니다.');
const subjectId=matched?.id||'computer-science-intro';
if(!/^[a-z0-9-]+$/.test(subjectId))throw Error('과목 식별자가 유효하지 않습니다.');
const subject=matched??{id:subjectId,name:'컴퓨터과학개론',category:'컴퓨터',type:'theory',unitCount:1,unitLabel:'강',
  description:'기출문제 및 핵심 개념 학습',availableUnits:[1],unitTitles:['컴퓨터과학개론 · 핵심 개념']};
const folder=join(root,'private/data',subjectId),bankPath=join(folder,'question-bank.json'),unitPath=join(folder,'unit-01.json');
let bank={questions:[],materials:{},exams:[]},bankExists=false,unitExists=false;
try{bank=JSON.parse(await readFile(bankPath,'utf8'));bankExists=true}catch(e){if(e.code!=='ENOENT')throw e}
try{await stat(unitPath);unitExists=true}catch(e){if(e.code!=='ENOENT')throw e}
if(!Array.isArray(bank.questions)||!Array.isArray(bank.exams)||!bank.materials||Array.isArray(bank.materials)||typeof bank.materials!=='object')throw Error('기존 문제은행의 형식이 잘못됐습니다.');
const imgs=await extractImages();
const materials={...bank.materials};
for(const spec of figureSpecs){
 const image=imgs.get(spec.name);if(!image)throw Error('그림 누락: '+spec.name);
 if(spec.materialId)materials[spec.materialId]={blocks:[{type:'heading',text:spec.label},image]};
 if(spec.questions)for(const number of spec.questions){
   const q=questions[number-36];if(!q)throw Error('문제 참조 누락: '+number);
   q.blocks=[image,...(q.blocks||[])];
 }
}
const newIds=new Set(questions.map(q=>q.id));
const allQuestions=[...bank.questions.filter(q=>!newIds.has(q.id)),...questions],seen=new Set();
for(const q of allQuestions){
 if(!q?.id||seen.has(q.id)||q.options?.length!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3)throw Error('전체 문제은행 유효성 검사 실패: '+q?.id);
 seen.add(q.id);
 if(q.materialId&&!Object.hasOwn(materials,q.materialId))throw Error('공통 원본 이미지 참조 누락: '+q.id);
}
const exam={id:examId,year:2017,title:'2017학년도 2학기 컴퓨터과학개론 · 기말시험 35문항',questionIds:questions.map(q=>q.id)};
const exams=[...bank.exams.filter(e=>e.id!==examId),exam];
for(const e of exams)if(!Array.isArray(e.questionIds)||!e.questionIds.length||e.questionIds.some(id=>!seen.has(id)))throw Error('기존 시험문제 참조 누락: '+e.id);
const updatedBank={...bank,questions:allQuestions,materials,exams};
const updatedCatalog=matched?catalog:[...catalog,subject];
const fallbackUnit={
 unit:1,title:'컴퓨터과학개론 · 기출문제 핵심 개념',
 summary:[{title:'컴퓨터과학개론',blocks:[{type:'text',text:'컴퓨터 역사·자료 표현, 알고리즘, 논리회로, 데이터베이스, 자료구조, 운영체제, 프로그래밍 언어, 네트워크를 기출문제로 학습합니다.'}]}],
 sections:[],concepts:[],formulas:[]
};
await mkdir(folder,{recursive:true});
const backupDir=join(root,'private/backups/computer-science-intro-exam');
await mkdir(backupDir,{recursive:true});
async function backupExisting(path,label){
 try{await copyFile(path,join(backupDir,label+'-'+Date.now()+'.json'))}
 catch(e){if(e.code!=='ENOENT')throw e}
}
await backupExisting(bankPath,'question-bank-before-2017');
if(!matched)await backupExisting(catalogPath,'subjects-before-2017');
const files=[[bankPath,JSON.stringify(updatedBank,null,2)+'\n']];
if(!matched)files.push([catalogPath,JSON.stringify(updatedCatalog,null,2)+'\n']);
if(!unitExists)files.push([unitPath,JSON.stringify(fallbackUnit,null,2)+'\n']);
const temp=[];
try{
 for(const [dest,content] of files){
  const path=dest+'.tmp-'+process.pid;
  await writeFile(path,content,{flag:'wx'});temp.push([path,dest]);
  JSON.parse(await readFile(path,'utf8'));
 }
 for(const [path,dest] of temp)await rename(path,dest);
}catch(e){for(const [path] of temp)await rm(path,{force:true});throw e}
console.log('2017학년도 2학기 컴퓨터과학개론 기출 35문항 등록 완료.');
console.log('주의: 파일 이름은 exam-2-2018.pdf이지만 실제 시험지에 2017학년도라고 표기되어 있습니다.');
console.log('기존 '+bank.questions.length+'문항, '+bank.exams.length+'개 기출시험 보존 · 갱신 후 '+allQuestions.length+'문항, '+exams.length+'개 시험');
console.log('원본 그림·표 '+figureSpecs.length+'개 삽입, 기존 단원 JSON은 '+(unitExists?'보존':'신규 생성'));
console.log('vault/는 변경하지 않았습니다. npm run encrypt 후 새로 변경된 암호화 파일만 GitHub에 푸시하세요.');
