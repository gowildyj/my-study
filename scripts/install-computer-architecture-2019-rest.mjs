/**
 * My Study: 컴퓨터구조 2019학년도 2학기 기출 10~35번 확장.
 * Usage: node scripts/install-computer-architecture-2019-rest.mjs [original.pdf]
 * Defaults to ~/Downloads/exam-2019.pdf.
 *
 * Only updates private/data/computer-architecture/question-bank.json.
 * Original figures are extracted by native PDFKit and embedded into encrypted bank JSON.
 * Does not touch any vault file. Do NOT publish plaintext bank.
 */
import {readFile,writeFile,mkdir,copyFile,rename,mkdtemp,rm} from 'node:fs/promises';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {homedir,tmpdir} from 'node:os';
import {promisify} from 'node:util';
import {execFile} from 'node:child_process';
import {answerKey} from './ca2019-helpers.mjs';
import group1015 from './ca2019-q10-15.mjs';
import group1621 from './ca2019-q16-21.mjs';
import group2228 from './ca2019-q22-28.mjs';
import group2935 from './ca2019-q29-35.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const pdf=resolve(process.argv[2]||join(homedir(),'Downloads/exam-2019.pdf'));
const questions=[...group1015,...group1621,...group2228,...group2935];
const idFor=n=>'ca-2019-2-pilot-'+String(n).padStart(2,'0');
const materialCpu='ca-2019-2-cpu-diagram';
const materialCtrl='ca-2019-2-control-diagram';
const materialMemory='ca-2019-2-memory-definitions';

if(questions.length!==26)throw Error('신규 문항 수가 26개가 아닙니다.');
const qIds=new Set();
for(const [i,q] of questions.entries()){
  const number=i+10;
  if(q.id!==idFor(number)||qIds.has(q.id))throw Error('문항 번호/ID 중복 또는 누락: '+number);
  qIds.add(q.id);
  if(q.answer!==Number(answerKey[number-1])-1)throw Error('2019 정답표 대조 실패: '+number);
  if(q.options.length!==4||q.optionExplanations?.length!==4||q.optionExplanations.some(v=>!v)||q.explanationBlocks?.length<3)throw Error('상세 해설 누락: '+number);
}
const figureSpecs=[
 {name:'q10-flag-original', page:2, rect:[.036,.093,.449,.165], questions:[10]},
 {name:'q12-microoperation-original', page:2, rect:[.035,.354,.448,.055], questions:[12]},
 {name:'cpu-internal-original', page:2, rect:[.030,.505,.451,.166], materialId:materialCpu, label:'13~15번 공통: 원본 CPU 내부 버스·MUX·ALU·시프터 그림'},
 {name:'q17-control-word-original', page:2, rect:[.548,.195,.413,.063], questions:[17]},
 {name:'control-unit-original', page:2, rect:[.522,.347,.448,.216], materialId:materialCtrl, label:'18~21번 공통: 원본 마이크로프로그램 제어장치 그림'},
 {name:'q21-control-formula-original', page:2, rect:[.525,.608,.450,.057], questions:[21]},
 {name:'q25-register-steps-original', page:3, rect:[.030,.354,.463,.088], questions:[25]},
 {name:'q27-fetch-blanks-original', page:3, rect:[.026,.662,.469,.066], questions:[27]},
 {name:'memory-abcd-original', page:3, rect:[.524,.187,.446,.165], materialId:materialMemory, label:'30~32번 공통: 원본 기억장치 A~D 설명'}
];
const exec=promisify(execFile);
async function extractAll(){
  await readFile(pdf).catch(e=>{throw new Error('원본 PDF를 읽을 수 없습니다: '+pdf+' ('+e.code+')');});
  const scratch=await mkdtemp(join(tmpdir(),'my-study-ca2019-'));
  const out=new Map();
  try{
    for(const spec of figureSpecs){
      const dest=join(scratch,spec.name+'.png');
      try{
        await exec('swift',[join(root,'scripts/extract-exam-figure.swift'),pdf,String(spec.page),...spec.rect.map(String),dest],{timeout:120000,maxBuffer:1024*1024});
      }catch(e){
        throw new Error('원본 그림 추출 실패 ('+spec.name+'). macOS Swift/Command Line Tools와 PDF 경로를 확인하세요. '+(e.stderr||e.message));
      }
      const buffer=await readFile(dest);
      if(buffer.length<256||buffer.length>6*1024*1024||buffer.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('원본 PNG 크기/헤더 오류: '+spec.name);
      const image={type:'image',src:'data:image/png;base64,'+buffer.toString('base64'),alt:spec.label||'2019년도 컴퓨터구조 원본 시험지에서 그대로 잘라낸 그림',caption:spec.label||'2019학년도 2학기 컴퓨터구조 원본 문제 그림'};
      out.set(spec.name,image);
    }
  }finally{await rm(scratch,{recursive:true,force:true});}
  return out;
}
const images=await extractAll();
const imageFor=name=>{const result=images.get(name);if(!result)throw Error('그림 누락: '+name);return result;};
const qByN=new Map(questions.map((q,i)=>[i+10,q]));
for(const spec of figureSpecs){
  if(!spec.questions)continue;
  for(const n of spec.questions){
    const q=qByN.get(n);if(!q)throw Error('그림 대상 문항 누락: '+n);
    q.blocks=[imageFor(spec.name),...(q.blocks||[])];
  }
}
const materials={
 [materialCpu]:{blocks:[{type:'heading',text:'13~15번 공통 원본 그림'},imageFor('cpu-internal-original')]},
 [materialCtrl]:{blocks:[{type:'heading',text:'18~21번 공통 원본 그림'},imageFor('control-unit-original')]},
 [materialMemory]:{blocks:[{type:'heading',text:'30~32번 공통 원본 보기 A~D'},imageFor('memory-abcd-original')]}
};
const catalog=JSON.parse(await readFile(join(root,'private/data/subjects.json'),'utf8'));
if(!Array.isArray(catalog))throw Error('기존 과목 목록 형식 오류');
const subject=catalog.find(s=>s.id==='computer-architecture'||/컴퓨터\s*구조/.test(s.name||''));
if(!subject||subject.type!=='theory')throw Error('컴퓨터구조 이론형 과목을 찾지 못했습니다.');
const filename=join(root,'private/data',subject.id,'question-bank.json');
const bank=JSON.parse(await readFile(filename,'utf8'));
if(!Array.isArray(bank.questions)||!Array.isArray(bank.exams)||!bank.materials||typeof bank.materials!=='object')throw Error('기존 문제은행 형식 오류. 원본을 변경하지 않았습니다.');
const existing=new Map(bank.questions.map(q=>[q.id,q]));
for(let n=1;n<=9;n++){
  const q=existing.get(idFor(n));
  if(!q)throw Error('기존 시범 '+n+'번이 없습니다. 먼저 1~9번을 등록하세요. 기존 문제은행은 변경되지 않았습니다.');
  if(q.answer!==Number(answerKey[n-1])-1)throw Error('기존 '+n+'번 정답이 정답표와 다릅니다. 확인 필요; 데이터는 변경하지 않았습니다.');
}
const updated=[...bank.questions.filter(q=>!qIds.has(q.id)),...questions];
const allIds=new Set();
for(const q of updated){if(!q.id||allIds.has(q.id)||q.options?.length!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3)throw Error('전체 문제은행 검증 실패: '+q?.id);allIds.add(q.id);}
const newExamIds=Array.from({length:35},(_,i)=>idFor(i+1));
if(newExamIds.some(id=>!allIds.has(id)))throw Error('2019년 기출 35문항이 모두 등록되지 않았습니다.');
const examId='ca-2019-2-pilot';
const year=2019;
const exam={id:examId,year,title:'2019학년도 2학기 컴퓨터구조 · 기말시험 35문항',questionIds:newExamIds};
const exams=bank.exams.filter(e=>e.id!==examId).concat(exam);
for(const e of exams)if(!Array.isArray(e.questionIds)||e.questionIds.some(id=>!allIds.has(id)))throw Error('기존 시험세트에 원본 누락: '+e.id);
const output={...bank,questions:updated,materials:{...bank.materials,...materials},exams};
await mkdir(join(root,'private/backups/computer-architecture-exam'),{recursive:true});
await copyFile(filename,join(root,'private/backups/computer-architecture-exam','question-bank-before-2019-35-'+Date.now()+'.json'));
const temp=filename+'.tmp-'+process.pid;
try{
  await writeFile(temp,JSON.stringify(output,null,2)+'\n',{flag:'wx'});
  const check=JSON.parse(await readFile(temp,'utf8'));
  if(check.questions.length!==updated.length||check.exams.find(e=>e.id===examId)?.questionIds.length!==35)throw Error('저장 직전 검증 오류');
  await rename(temp,filename);
}catch(e){await rm(temp,{force:true});throw e;}
console.log('컴퓨터구조 2019학년도 2학기 기출 35문항 등록 완료 (기존 1~9번 보존, 10~35번 추가/갱신).');
console.log('원본 PDF 이미지 '+figureSpecs.length+'개 임베딩 · 상세 해설 26문항 · 정답표 35문항 대조 완료');
console.log('전체 문제은행 '+output.questions.length+'문항 / 기출 시험세트 '+output.exams.length+'개');
console.log('기존 vault/는 변경되지 않았습니다. npm run encrypt 실행 후 enc 파일만 GitHub에 업로드하세요.');
