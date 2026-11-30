/**
 * My Study 2017-2 Computer Architecture final exam installer.
 * Run on macOS with the ORIGINAL 2017 PDF and existing plaintext private bank.
 * Usage: node scripts/install-computer-architecture-2017.mjs [~/Downloads/exam-2017.pdf]
 * Writes ONLY private/data/computer-architecture/question-bank.json; never changes vault.
 * Native PDFKit extracts original figures into base64 PNG within plaintext bank,
 * which must then be encrypted locally with existing My Study password.
 */
import {readFile,writeFile,mkdir,copyFile,rename,mkdtemp,rm,stat} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {homedir,tmpdir} from 'node:os';
import {promisify} from 'node:util';
import {execFile} from 'node:child_process';
import {answerKey,mid} from './ca2017-helpers.mjs';
import q0110 from './ca2017-q01-10.mjs';
import q1120 from './ca2017-q11-20.mjs';
import q2135 from './ca2017-q21-35.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const pdf=resolve(process.argv[2]||join(homedir(),'Downloads/exam-2017.pdf'));
const qs=[...q0110,...q1120,...q2135];
const examId='ca-2017-2';
const idFor=n=>'ca-2017-2-'+String(n).padStart(2,'0');
if(qs.length!==35||answerKey.length!==35||!/^[1-4]{35}$/.test(answerKey))throw Error('2017 문항 또는 정답표 개수 오류');
for(const [i,q] of qs.entries()){
  if(q.id!==idFor(i+1)||q.answer!==Number(answerKey[i])-1||q.options?.length!==4||q.optionExplanations?.length!==4||q.explanationBlocks?.length<2||q.shuffleOptions!==false)throw Error('2017 문항, 원문 선택지, 정답, 해설 검사 실패: '+(i+1));
}
const figureSpecs=[
  {name:'q02-add-command',page:1,rect:[.050,.328,.430,.047],questions:[2]},
  {name:'accumulator-program',page:1,rect:[.028,.458,.451,.116],questions:[3,4]},
  {name:'addressing-original',page:1,rect:[.565,.202,.411,.312],materialId:mid.addressing,label:'7~9번 공통 원본: PC, R1, 기억장치 주소·데이터 그림'},
  {name:'q06-microoperation',page:1,rect:[.037,.808,.448,.046],questions:[6]},
  {name:'control-word-original',page:2,rect:[.052,.074,.435,.069],materialId:mid.controlWord,label:'11~12번 공통 원본: 제어단어 필드 A/B/D/F/H'},
  {name:'cpu-structure-original',page:2,rect:[.039,.414,.454,.174],materialId:mid.cpu,label:'13~15번 공통 원본: 레지스터·MUX·ALU·시프터 구조'},
  {name:'controller-original',page:2,rect:[.519,.082,.455,.255],materialId:mid.controller,label:'17~20번 공통 원본: 마이크로프로그램 제어기'},
  {name:'q20-conditional',page:2,rect:[.521,.587,.449,.055],questions:[20]},
  {name:'q22-fetch-blank',page:2,rect:[.522,.801,.448,.078],questions:[22]},
  {name:'q23-add-microoperations',page:3,rect:[.030,.046,.454,.079],questions:[23]},
  {name:'q26-execute-blank',page:3,rect:[.027,.428,.451,.082],questions:[26]},
  {name:'q27-locality-quote',page:3,rect:[.030,.575,.455,.076],questions:[27]},
  {name:'q29-memory-labels',page:3,rect:[.036,.827,.443,.098],questions:[29]},
  {name:'q31-memory-terms',page:3,rect:[.532,.174,.434,.074],questions:[31]}
];
const runner=promisify(execFile);
async function originalImages(){
  const file=await stat(pdf).catch(()=>{throw Error('2017 원본 PDF가 없습니다: '+pdf+'\nFinder에서 Downloads에 exam-2017.pdf로 저장한 뒤 다시 실행하세요.');});
  if(file.size<1024||!(await readFile(pdf)).subarray(0,5).toString().startsWith('%PDF'))throw Error('PDF가 아니거나 파일이 손상되었습니다.');
  const tempDir=await mkdtemp(join(tmpdir(),'my-study-ca2017-'));
  const pictures=new Map();
  try{
    for(const spec of figureSpecs){
      const output=join(tempDir,spec.name+'.png');
      try{
        await runner('swift',[join(root,'scripts/extract-exam-figure.swift'),pdf,String(spec.page),...spec.rect.map(String),output],{timeout:120000,maxBuffer:1024*1024});
      }catch(e){
        throw Error('원본 그림 추출 실패: '+spec.name+' · '+(e.stderr||e.message));
      }
      const bytes=await readFile(output);
      if(bytes.length<250||bytes.length>6*1024*1024||bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('원본 PNG 파일 크기/형식 오류: '+spec.name);
      pictures.set(spec.name,{type:'image',src:'data:image/png;base64,'+bytes.toString('base64'),
        alt:spec.label||'2017학년도 2학기 컴퓨터구조 원본 시험지의 해당 그림·표',
        caption:spec.label||'2017학년도 2학기 컴퓨터구조 · 원본 그림'});
    }
  }finally{await rm(tempDir,{recursive:true,force:true});}
  return pictures;
}
const subjects=JSON.parse(await readFile(join(root,'private/data/subjects.json'),'utf8'));
if(!Array.isArray(subjects))throw Error('기존 과목 목록 형식 오류입니다. 변경 사항이 없습니다.');
const subject=subjects.find(s=>s.id==='computer-architecture'||/컴퓨터\s*구조/.test(s.name||''));
if(!subject||subject.type!=='theory')throw Error('기존 컴퓨터구조 과목을 찾지 못했습니다. 변경 사항이 없습니다.');
const bankPath=join(root,'private/data',subject.id,'question-bank.json');
const bank=JSON.parse(await readFile(bankPath,'utf8').catch(e=>{throw Error('기존 문제은행 원본이 없습니다: '+bankPath+'\n기존 암호화 자료에서 원본 복구가 먼저 필요합니다. '+e.message);}));
if(!Array.isArray(bank.questions)||!Array.isArray(bank.exams)||bank.materials&&typeof bank.materials!=='object')throw Error('기존 문제은행 형식이 다릅니다. 변경하지 않았습니다.');
const pictureMap=await originalImages();
const newMaterials={};
for(const spec of figureSpecs){
  const picture=pictureMap.get(spec.name);
  if(!picture)throw Error('원본 그림 누락: '+spec.name);
  if(spec.materialId){
    newMaterials[spec.materialId]={blocks:[{type:'heading',text:spec.label},picture]};
  }else{
    for(const number of spec.questions){
      const q=qs[number-1];
      q.blocks=[picture,...(q.blocks||[])];
    }
  }
}
const newIds=new Set(qs.map(q=>q.id));
const oldQuestions=bank.questions.filter(q=>!newIds.has(q.id));
const questions=[...oldQuestions,...qs];
const allIds=new Set();
for(const q of questions){
  if(!q?.id||allIds.has(q.id)||!Array.isArray(q.options)||q.options.length!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3)throw Error('전체 문제은행 검증 실패: '+q?.id);
  allIds.add(q.id);
}
const exam={id:examId,year:2017,title:'2017학년도 2학기 컴퓨터구조 · 기말시험 35문항',questionIds:qs.map(q=>q.id)};
const exams=bank.exams.filter(e=>e.id!==examId).concat(exam);
for(const row of exams){
  if(!row.questionIds?.length||row.questionIds.some(id=>!allIds.has(id)))throw Error('기존 기출 세트에 누락된 문제: '+row.id);
}
const materials={...(bank.materials||{}),...newMaterials};
for(const q of questions)if(q.materialId&&!Object.hasOwn(materials,q.materialId))throw Error('공통 그림 데이터 누락: '+q.id);
const updated={...bank,questions,materials,exams};
const backupDir=join(root,'private/backups/computer-architecture-exam');
await mkdir(backupDir,{recursive:true});
await copyFile(bankPath,join(backupDir,'question-bank-before-2017-'+Date.now()+'.json'));
const temp=bankPath+'.tmp-'+process.pid;
try{
  await writeFile(temp,JSON.stringify(updated,null,2)+'\n',{flag:'wx'});
  const verify=JSON.parse(await readFile(temp,'utf8'));
  if(verify.exams.find(e=>e.id===examId)?.questionIds?.length!==35||verify.questions.length!==questions.length)throw Error('쓰기 직전 재검증 실패');
  await rename(temp,bankPath);
}catch(e){await rm(temp,{force:true});throw e;}
console.log('2017학년도 2학기 컴퓨터구조 35문항 등록 완료.');
console.log('기존 문제은행 문항 '+bank.questions.length+'개, 기출 세트 '+bank.exams.length+'개 보존.');
console.log('전체 문항 '+questions.length+'개 · 기출 시험세트 '+exams.length+'개 · 2017 원본 그림 '+figureSpecs.length+'개 영역 포함.');
console.log('기존 vault/는 변경하지 않았습니다. 기존 암호로 npm run encrypt를 실행한 뒤 암호화된 question-bank.json.enc만 GitHub에 올리세요.');
