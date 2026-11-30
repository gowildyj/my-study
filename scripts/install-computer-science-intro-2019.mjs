/**
 * My Study — computer science introduction 2019 fall exam installer.
 * Run on macOS from repo root:
 * node scripts/install-computer-science-intro-2019.mjs "$HOME/Downloads/exam-2-2019.pdf"
 *
 * It registers a NEW theory subject and merges exam data into plaintext private/.
 * It never modifies vault/, never logs credentials, never publishes source PDFs.
 */
import {readFile,writeFile,copyFile,mkdir,mkdtemp,rm,stat,rename} from 'node:fs/promises';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {homedir,tmpdir} from 'node:os';
import {promisify} from 'node:util';
import {execFile} from 'node:child_process';
import {answerKey,mid} from './cs2019-helpers.mjs';
import q3645 from './cs2019-q36-45.mjs';
import q4657 from './cs2019-q46-57.mjs';
import q5870 from './cs2019-q58-70.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const pdf=resolve(process.argv[2]||join(homedir(),'Downloads/exam-2-2019.pdf'));
const questions=[...q3645,...q4657,...q5870];
const examId='cs-intro-2019-2';
if(questions.length!==35||answerKey.length!==35)throw Error('2019 컴퓨터과학개론 문항 수·정답표 검증 실패');
for(const [i,q] of questions.entries()){
 const number=i+36;
 const ch=answerKey[i];
 const accepted=ch==='E'?[1,3]:[Number(ch)-1];
 if(q.id!=='cs-intro-2019-2-'+number||q.answer!==accepted[0]||
   JSON.stringify(q.acceptedAnswers||[q.answer])!==JSON.stringify(accepted)||
   !Array.isArray(q.options)||q.options.length!==4||!Array.isArray(q.optionExplanations)||q.optionExplanations.length!==4||
   !Array.isArray(q.explanationBlocks)||q.explanationBlocks.length<2||q.shuffleOptions!==false)throw Error('문항 검증 실패 '+number);
}
const specs=[
 {name:'bst-root-deletion',page:1,rect:[.685,.065,.264,.151],materialId:mid.bst,label:'45번 원본 이진 탐색 트리'},
 {name:'xor-gates',page:1,rect:[.671,.275,.303,.133],materialId:mid.gates,label:'46번 원본 논리 게이트 네 가지'},
 {name:'erd-banking',page:2,rect:[.125,.097,.383,.127],materialId:mid.er,label:'53번 원본 E-R 다이어그램'},
 {name:'postorder-tree',page:2,rect:[.093,.502,.406,.147],materialId:mid.tree,label:'56번 원본 이진트리'},
 {name:'adjacency-graph',page:2,rect:[.121,.719,.403,.150],materialId:mid.graph,label:'58번 원본 그래프·인접행렬'},
 {name:'lan-star-description',page:2,rect:[.539,.355,.432,.107],questionNumber:64,label:'64번 원본 LAN 위상구조 지문'}
];
const exec=promisify(execFile);
async function cropImages(){
 const pdfStat=await stat(pdf).catch(()=>{throw Error('PDF가 없습니다: '+pdf+'\n원본을 Downloads/exam-2-2019.pdf로 저장하거나 파일의 절대경로를 명령 뒤에 적어주세요.');});
 const header=(await readFile(pdf)).subarray(0,5).toString('utf8');
 if(pdfStat.size<1000||!header.startsWith('%PDF'))throw Error('올바르지 않은 PDF 파일입니다.');
 const dir=await mkdtemp(join(tmpdir(),'my-study-cs2019-'));
 const images=new Map();
 try{
   for(const spec of specs){
     const filename=join(dir,spec.name+'.png');
     const args=[join(root,'scripts/extract-exam-figure.swift'),pdf,String(spec.page),...spec.rect.map(String),filename];
     try{await exec('swift',args,{timeout:120000,maxBuffer:1024*1024})}
     catch(e){throw Error('PDF 원본 이미지 추출 실패 ['+spec.name+']: '+(e.stderr||e.message))}
     const bytes=await readFile(filename);
     if(bytes.length<200||bytes.length>5*1024*1024||bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('원본 이미지 형식/크기 오류: '+spec.name);
     images.set(spec.name,{type:'image',src:'data:image/png;base64,'+bytes.toString('base64'),alt:spec.label,caption:spec.label+' · 2019학년도 2학기 원본 시험지'});
   }
 }finally{await rm(dir,{recursive:true,force:true})}
 return images;
}
const catalogPath=join(root,'private/data/subjects.json');
const catalog=JSON.parse(await readFile(catalogPath,'utf8'));
if(!Array.isArray(catalog))throw Error('과목 목록 형식이 올바르지 않습니다.');
const existingSubject=catalog.find(s=>s.name==='컴퓨터과학개론'||s.id==='computer-science-intro');
if(existingSubject&&existingSubject.type!=='theory')throw Error('기존 컴퓨터과학개론 과목 유형이 theory가 아닙니다. 무단 수정하지 않습니다.');
const subjectId=existingSubject?.id||'computer-science-intro';
if(!/^[a-z0-9-]+$/.test(subjectId))throw Error('과목 ID 오류');
const newSubject={id:subjectId,name:'컴퓨터과학개론',category:existingSubject?.category||'컴퓨터',
  type:'theory',unitCount:existingSubject?.unitCount||1,unitLabel:existingSubject?.unitLabel||'강',
  description:existingSubject?.description||'컴퓨터과학개론 기출문제 · 상세 개념 해설',
  availableUnits:[...new Set([...(existingSubject?.availableUnits||[]),1])].sort((a,b)=>a-b),
  unitTitles:existingSubject?.unitTitles||['기출문제 핵심 개념']
};
const folder=join(root,'private/data',subjectId);
const bankPath=join(folder,'question-bank.json');
const unitPath=join(folder,'unit-01.json');
let unitExists=false;
try{await stat(unitPath);unitExists=true}catch(e){if(e.code!=='ENOENT')throw e}
let bank={questions:[],materials:{},exams:[]};
try{bank=JSON.parse(await readFile(bankPath,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
if(!Array.isArray(bank.questions)||!Array.isArray(bank.exams)||!bank.materials||typeof bank.materials!=='object'||Array.isArray(bank.materials))throw Error('기존 문제은행의 형식이 예상과 다릅니다.');
const images=await cropImages();
const materials={...bank.materials};
for(const spec of specs){
 const picture=images.get(spec.name);
 if(!picture)throw Error('원본 그림 누락: '+spec.name);
 if(spec.materialId){materials[spec.materialId]={blocks:[{type:'heading',text:spec.label},picture]}}
 else if(spec.questionNumber){const q=questions.find(q=>q.id.endsWith('-'+spec.questionNumber));if(!q)throw Error('원본 그림 대상 문제 없음: '+spec.questionNumber);q.blocks=[picture,...(q.blocks||[])]}
}
const ids=new Set(questions.map(q=>q.id));
const mergedQuestions=[...bank.questions.filter(q=>!ids.has(q.id)),...questions];
const used=new Set();
for(const q of mergedQuestions){
 if(!q?.id||used.has(q.id)||q.options?.length!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3)throw Error('기존/신규 문제은행 오류: '+q?.id);
 used.add(q.id);
 if(q.materialId&&!Object.hasOwn(materials,q.materialId))throw Error('공통 원본 그림 누락: '+q.id);
}
const newExam={id:examId,year:2019,title:'2019학년도 2학기 컴퓨터과학개론 · 기말시험 35문항',questionIds:questions.map(q=>q.id)};
const exams=[...bank.exams.filter(e=>e.id!==examId),newExam];
for(const e of exams)if(!Array.isArray(e.questionIds)||e.questionIds.some(id=>!used.has(id)))throw Error('기존 시험 세트의 문항 누락: '+e.id);
const output={...bank,questions:mergedQuestions,materials,exams};
const studyUnit={
 unit:1,title:'컴퓨터과학개론 · 2019 기출 핵심 개념',
 summary:[
  {title:'수의 표현과 부동소수점',blocks:[{type:'text',text:'부호 없는 정수, 2의 보수, 초과-31 지수 표현을 구별합니다.'}]},
  {title:'알고리즘과 자료구조',blocks:[{type:'text',text:'시간 복잡도, 퀵 정렬, 이진탐색트리, 트리 순회, 그래프 인접행렬을 학습합니다.'}]},
  {title:'논리회로와 컴퓨터구조',blocks:[{type:'text',text:'XOR 진리표, 디코더, 0~3주소 명령어, IR·PC·MAR·AC를 비교합니다.'}]},
  {title:'데이터베이스',blocks:[{type:'text',text:'데이터베이스의 4가지 특징, 3단계 스키마, 투플·도메인·차수·카디널리티, E-R 다이어그램을 이해합니다.'}]},
  {title:'운영체제·프로그래밍언어·네트워크',blocks:[{type:'text',text:'고정/동적 분할, 페이지/프레임, FCFS, 값 호출, 변수 수명, 어휘분석, LAN 토폴로지, OSI 계층을 비교합니다.'}]}
 ],sections:[],concepts:[],formulas:[]
};
const backupDir=join(root,'private/backups/computer-science-intro-exam');
await mkdir(backupDir,{recursive:true});await mkdir(folder,{recursive:true});
async function backupIfExists(path,label){
 try{await copyFile(path,join(backupDir,label+'-'+Date.now()+'.json'))}
 catch(e){if(e.code!=='ENOENT')throw e}
}
await backupIfExists(catalogPath,'subjects-before-2019');
await backupIfExists(bankPath,'question-bank-before-2019');
await backupIfExists(unitPath,'unit-01-before-2019');
const index=catalog.findIndex(s=>s.id===subjectId);
if(index>=0)catalog[index]={...catalog[index],...newSubject};
else catalog.push(newSubject);
const pairs=[
 [bankPath,JSON.stringify(output,null,2)+'\n'],
 [catalogPath,JSON.stringify(catalog,null,2)+'\n']
];
if(!unitExists)pairs.push([unitPath,JSON.stringify(studyUnit,null,2)+'\n']);
const temps=[];
try{
 for(const [dest,content] of pairs){
  const tmp=dest+'.tmp-'+process.pid;
  await writeFile(tmp,content,{flag:'wx'});temps.push([tmp,dest]);
  JSON.parse(await readFile(tmp,'utf8'));
 }
 for(const [tmp,dest] of temps)await rename(tmp,dest);
}catch(e){for(const [tmp] of temps)await rm(tmp,{force:true});throw e}
console.log('컴퓨터과학개론 신규 과목 + 2019년 2학기 기출 35문항 등록 완료.');
console.log('원본 그림 '+specs.length+'개 추출 / 69번 복수 정답 ②·④ 인정 / 기존 학습 자료 보존.');
if(unitExists)console.log('기존 unit-01.json 파일은 변경하지 않았습니다.');
console.log('private/ 원본만 수정했습니다. 암호화된 vault/는 변경하지 않았습니다.');
console.log('다음: npm run encrypt → 암호화된 vault/data/subjects.json.enc와 vault/data/'+subjectId+'/ 파일만 GitHub에 푸시하세요.');
