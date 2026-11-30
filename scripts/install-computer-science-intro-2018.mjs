/**
 * Install the verified 2018학년도 2학기 컴퓨터과학개론 (36~70번) paper.
 * The earlier 2017 upload had a misleading filename; this newly attached PDF is 2018.
 *
 * Usage:
 * node scripts/install-computer-science-intro-2018.mjs "$HOME/Downloads/exam-2-2018(1).pdf"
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
import {answerKey,mid} from './cs2018-helpers.mjs';
import q3645 from './cs2018-q36-45.mjs';
import q4655 from './cs2018-q46-55.mjs';
import q5670 from './cs2018-q56-70.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const pdf=resolve(process.argv[2]||join(homedir(),'Downloads/exam-2-2018(1).pdf'));
const questions=[...q3645,...q4655,...q5670];
const idFor=n=>'cs-intro-2018-2-'+n;
const examId='cs-intro-2018-2';
if(questions.length!==35||answerKey.length!==35)throw Error('2018년 컴퓨터과학개론 기출 35문항/정답표 수량 오류');
for(const [i,q] of questions.entries()){
 const n=i+36;
 if(q.id!==idFor(n)||q.answer!==Number(answerKey[i])-1||q.options?.length!==4||
 q.optionExplanations?.length!==4||q.explanationBlocks?.length<2||q.shuffleOptions!==false)throw Error('2018년 기출문항 검증 실패: '+n);
}
const figureSpecs=[
 {name:'q42-insertion-sort-stem',page:1,rect:[.060,.849,.437,.039],questions:[42],label:'42번 원본 삽입 정렬의 처리 순서 지문'},
 {name:'q43-bst-insertion',page:1,rect:[.647,.109,.193,.092],materialId:mid.bst,label:'43번 원본 이진 탐색 트리 삽입 그림 (a)~(d)'},
 {name:'q49-pipeline-description',page:1,rect:[.530,.820,.430,.070],questions:[49],label:'49번 원본 파이프라인의 시간적 병렬성 지문'},
 {name:'q53-sql-options',page:2,rect:[.055,.474,.226,.240],materialId:mid.sql,label:'53번 원본 SQL 코드 보기 ①~④'},
 {name:'q67-graph-options',page:3,rect:[.057,.587,.416,.371],materialId:mid.graph,label:'67번 원본 그래프·인접행렬·인접리스트 ①~④'},
 {name:'q69-c-swap-code',page:3,rect:[.531,.236,.428,.140],materialId:mid.swap,label:'69번 원본 C언어 main과 swap 함수 코드'}
];
const exec=promisify(execFile);
async function extractImages(){
 const pdfstat=await stat(pdf).catch(()=>{throw Error('원본 PDF를 찾을 수 없습니다: '+pdf+'\n파일명을 확인하거나 전체 경로를 인자로 전달하세요.');});
 if(pdfstat.size<1024)throw Error('원본 PDF 크기가 비정상적으로 작습니다.');
 const header=(await readFile(pdf)).subarray(0,5).toString('utf8');
 if(header!=='%PDF-')throw Error('실제 PDF가 아닙니다.');
 const scratch=await mkdtemp(join(tmpdir(),'my-study-cs2018-'));
 const images=new Map();
 try{
  for(const spec of figureSpecs){
   const out=join(scratch,spec.name+'.png');
   try{await exec('swift',[join(root,'scripts/extract-exam-figure.swift'),pdf,String(spec.page),...spec.rect.map(String),out],{timeout:120000,maxBuffer:1024*1024})}
   catch(e){throw Error('원본 그림 추출 실패 ['+spec.name+']: '+(e.stderr||e.message))}
   const bytes=await readFile(out);
   if(bytes.length<200||bytes.length>5*1024*1024||bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('추출한 PNG 형식 또는 크기 오류: '+spec.name);
   images.set(spec.name,{type:'image',src:'data:image/png;base64,'+bytes.toString('base64'),
     alt:spec.label,caption:spec.label+' · 2018학년도 2학기 컴퓨터과학개론 원본'});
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
const encryptedBankPath=join(root,'vault/data',subjectId,'question-bank.json.enc');
let encryptedBankExists=false;
try{await stat(encryptedBankPath);encryptedBankExists=true}catch(e){if(e.code!=='ENOENT')throw e}
if(encryptedBankExists){
 const required=['cs-intro-2017-2','cs-intro-2019-2'];
 const missing=required.filter(id=>!bank.exams.some(e=>e.id===id));
 if(!bankExists||missing.length){
  throw Error('원본 문제은행에 기존 2017·2019 시험 중 누락된 항목이 있습니다 ('+missing.join(', ')+'). '+
   '이미 GitHub에 암호화된 과목 자료가 있으므로 덮어쓰지 않습니다. '+
   '기존 vault의 최신 암호화 원본을 입장 코드로 복구해 private 문제은행에 두 시험이 모두 있는지 확인한 후 다시 실행하세요.');
 }
}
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
const exam={id:examId,year:2018,title:'2018학년도 2학기 컴퓨터과학개론 · 기말시험 35문항',questionIds:questions.map(q=>q.id)};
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
await backupExisting(bankPath,'question-bank-before-2018');
if(!matched)await backupExisting(catalogPath,'subjects-before-2018');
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
console.log('2018학년도 2학기 컴퓨터과학개론 기출 35문항 등록 완료.');
console.log('확인: 원본 PDF에는 2018학년도 2학기 컴퓨터과학개론으로 인쇄되어 있습니다.');
console.log('기존 '+bank.questions.length+'문항, '+bank.exams.length+'개 기출시험 보존 · 갱신 후 '+allQuestions.length+'문항, '+exams.length+'개 시험');
console.log('원본 그림·표 '+figureSpecs.length+'개 삽입, 기존 단원 JSON은 '+(unitExists?'보존':'신규 생성'));
console.log('vault/는 변경하지 않았습니다. npm run encrypt 후 새로 변경된 암호화 파일만 GitHub에 푸시하세요.');
