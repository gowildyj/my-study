/**
 * Register 2018 2nd-semester KNOU Computer Architecture past exam.
 * macOS: node scripts/install-computer-architecture-2018.mjs [~/Downloads/exam-2018.pdf]
 * Safely patches ONLY private/data/<subject-id>/question-bank.json.
 * The original PDF figures are PNG-embedded into private JSON (encrypted by npm run encrypt).
 * Never publish raw PDFs, image files or unencrypted questions.
 */
import {readFile,writeFile,mkdir,copyFile,rename,mkdtemp,rm,stat} from 'node:fs/promises';
import {join,resolve,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {homedir,tmpdir} from 'node:os';
import {promisify} from 'node:util';
import {execFile} from 'node:child_process';
import {answerKey,mid} from './ca2018-helpers.mjs';
import q0110 from './ca2018-q01-10.mjs';
import q1121 from './ca2018-q11-21.mjs';
import q2235 from './ca2018-q22-35.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const pdf=resolve(process.argv[2]||join(homedir(),'Downloads/exam-2018.pdf'));
const groups=[...q0110,...q1121,...q2235];
const count=35,year=2018;
const idFor=n=>'ca-2018-2-'+String(n).padStart(2,'0');
const examId='ca-2018-2';
if(groups.length!==count)throw Error('2018년도 문항 35개가 모두 준비되지 않았습니다.');
if(answerKey.length!==35||!/^[1-4]{35}$/.test(answerKey))throw Error('정답표 35문항 오류');
for(const [index,q] of groups.entries()){
  const n=index+1;
  if(q.id!==idFor(n)||q.answer!==Number(answerKey[index])-1||q.options?.length!==4||q.optionExplanations?.length!==4||q.explanationBlocks?.length<2)throw Error('기출 문항/정답/해설 누락: '+n+'번');
}
const figureSpecs=[
 {name:'and-three-registers', page:1, rect:[.029,.339,.460,.042], questions:[2]},
 {name:'accumulator-program', page:1, rect:[.025,.466,.461,.107], questions:[3,4,5]},
 {name:'memory-addressing', page:1, rect:[.551,.116,.384,.288], materialId:mid.addressing, heading:'6~8번 공통 원본 기억장치·PC·R1 그림'},
 {name:'micro-operation-conditional', page:1, rect:[.544,.744,.440,.057], questions:[9]},
 {name:'control-word', page:2, rect:[.054,.078,.420,.069], questions:[11]},
 {name:'cpu-internal', page:2, rect:[.035,.265,.452,.183], materialId:mid.cpu,heading:'12~15번 공통 원본 처리장치 구조'},
 {name:'control-ROM', page:2, rect:[.534,.079,.436,.256], materialId:mid.control,heading:'17~21번 공통 원본 마이크로프로그램 제어장치'},
 {name:'micro-program-expression', page:2, rect:[.532,.674,.435,.056], questions:[21]},
 {name:'control-status-paths', page:2, rect:[.529,.824,.435,.157], questions:[22]},
 {name:'fetch-micro-steps', page:3, rect:[.036,.281,.465,.099], questions:[24]},
 {name:'store-micro-steps', page:3, rect:[.033,.443,.463,.092], questions:[25]},
 {name:'fetch-cloze', page:3, rect:[.034,.650,.460,.081], questions:[27]},
 {name:'memory-definitions', page:3, rect:[.528,.026,.444,.216], materialId:mid.memory,heading:'30~31번 공통 원본 기억장치 A~D 지문'}
];
const exec=promisify(execFile);
async function extractFigures(){
  const original=await stat(pdf).catch(()=>{throw Error('원본 PDF를 찾을 수 없습니다: '+pdf+' (Finder에서 다운로드 폴더에 exam-2018.pdf로 넣으세요)');});
  if(original.size<1000)throw Error('PDF가 비어 있거나 잘못된 파일입니다.');
  if(!pdf.toLowerCase().endsWith('.pdf'))throw Error('PDF 파일 경로가 필요합니다.');
  const dir=await mkdtemp(join(tmpdir(),'my-study-2018-'));
  const images=new Map();
  try{
    for(const spec of figureSpecs){
      const dest=join(dir,spec.name+'.png');
      try{
        await exec('swift',[join(root,'scripts/extract-exam-figure.swift'),pdf,String(spec.page),...spec.rect.map(String),dest],{timeout:120000,maxBuffer:1024*1024});
      }catch(err){
        throw Error('원본 그림 추출 실패 ['+spec.name+']: '+(err.stderr||err.message));
      }
      const bytes=await readFile(dest);
      if(bytes.length<300||bytes.length>6*1024*1024||bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('PNG 형식 또는 크기가 잘못됐습니다: '+spec.name);
      const base64=bytes.toString('base64');
      images.set(spec.name,{
        type:'image',src:'data:image/png;base64,'+base64,
        alt:spec.heading||'2018학년도 컴퓨터구조 기출문제 원본 시험지 그림',
        caption:spec.heading||'2018학년도 2학기 기출문제 원본 그림'
      });
    }
  }finally{await rm(dir,{recursive:true,force:true});}
  return images;
}
const catalog=JSON.parse(await readFile(join(root,'private/data/subjects.json'),'utf8'));
if(!Array.isArray(catalog))throw Error('private/data/subjects.json 형식이 올바르지 않습니다.');
const subject=catalog.find(s=>s.id==='computer-architecture'||/컴퓨터\s*구조/.test(s.name||''));
if(!subject||subject.type!=='theory')throw Error('이론형 컴퓨터구조 과목이 없습니다. 기존 과목 목록을 변경하지 않았습니다.');
const path=join(root,'private/data',subject.id,'question-bank.json');
const bank=JSON.parse(await readFile(path,'utf8').catch(e=>{throw Error('기존 문제은행 원본이 없습니다: '+path+'. 기존 vault 복구부터 필요합니다. '+e.message);}));
if(!Array.isArray(bank.questions)||!Array.isArray(bank.exams)||(bank.materials && (Array.isArray(bank.materials)||typeof bank.materials!=='object')))throw Error('기존 문제은행 형식 오류; 원본 수정 안 함');
const originalCount=bank.questions.length, originalExamCount=bank.exams.length;
const images=await extractFigures();
const materials={};
for(const spec of figureSpecs){
  const image=images.get(spec.name);
  if(!image)throw Error('추출한 그림 누락: '+spec.name);
  if(spec.materialId){
    materials[spec.materialId]={blocks:[{type:'heading',text:spec.heading},image]};
  }else{
    for(const n of spec.questions){
      const q=groups[n-1];
      q.blocks=[image,...(q.blocks||[])];
    }
  }
}
const newIds=new Set(groups.map(q=>q.id));
const newQuestions=bank.questions.filter(q=>!newIds.has(q.id)).concat(groups);
const allIds=new Set();
for(const q of newQuestions){
  if(!q?.id||allIds.has(q.id)||q.options?.length!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3)throw Error('기존 자료와 병합 검증 실패: '+q?.id);
  allIds.add(q.id);
}
const newExam={id:examId,year,title:'2018학년도 2학기 컴퓨터구조 · 기말시험 35문항',questionIds:Array.from({length:35},(_,i)=>idFor(i+1))};
const newExams=bank.exams.filter(e=>e.id!==examId).concat(newExam);
for(const exam of newExams){
  if(!Array.isArray(exam.questionIds)||exam.questionIds.some(id=>!allIds.has(id)))throw Error('기존 기출 세트의 문항 누락: '+exam.id);
}
const updated={...bank,questions:newQuestions,materials:{...bank.materials,...materials},exams:newExams};
const backupDir=join(root,'private/backups/computer-architecture-exam');
await mkdir(backupDir,{recursive:true});
await copyFile(path,join(backupDir,'question-bank-before-2018-'+Date.now()+'.json'));
const tmp=path+'.tmp-'+process.pid;
try{
  await writeFile(tmp,JSON.stringify(updated,null,2)+'\n',{flag:'wx'});
  const reread=JSON.parse(await readFile(tmp,'utf8'));
  const exam=reread.exams.find(e=>e.id===examId);
  if(!exam||exam.questionIds.length!==35||reread.questions.length!==newQuestions.length)throw Error('저장 직전 검수 실패');
  await rename(tmp,path);
}catch(error){await rm(tmp,{force:true});throw error}
console.log('2018학년도 2학기 컴퓨터구조 기출 35문항 등록 완료.');
console.log('기존 '+originalCount+'문항, '+originalExamCount+'개 시험 세트 보존 · 현재 '+newQuestions.length+'문항, '+newExams.length+'개 시험 세트');
console.log('원본 PDF 그림 '+figureSpecs.length+'개 추출 · 정답 35개, 개별 보기 해설 140개 검증');
console.log('암호화 전 private 자료만 변경되었습니다. 기존 vault/는 수정하지 않았습니다.');
console.log('이제 기존 입장 코드로 npm run encrypt 실행 후 vault/data/'+subject.id+'/question-bank.json.enc만 push하세요.');
