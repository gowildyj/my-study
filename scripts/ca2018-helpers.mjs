/** 2018학년도 2학기 컴퓨터구조 원본 35문항. 한국방송통신대학교 정답표 대조. */
export const answerGroups=['44241','21343','41343','44213','22312','24314','31411'];
export const answerKey=answerGroups.join('');
export const H=text=>({type:'heading',text});
export const T=text=>({type:'text',text});
export const N=text=>({type:'note',text});
export const I=text=>({type:'important',text});
export const F=text=>({type:'formula',text});
export const B=(headers,rows)=>({type:'table',headers,rows});
export const S=(...items)=>({type:'steps',items});
export const code=text=>({type:'code',text});
export const mid={
  addressing:'ca-2018-2-addressing-original',
  cpu:'ca-2018-2-cpu-original',
  control:'ca-2018-2-control-original',
  memory:'ca-2018-2-memory-original'
};
export function Q(n,prompt,options,explanationBlocks,optionExplanations,config={}){
  if(!Number.isInteger(n)||n<1||n>35||options?.length!==4||optionExplanations?.length!==4||explanationBlocks?.length<2)throw Error('2018 문항 검증 실패: '+n);
  return {
    id:'ca-2018-2-'+String(n).padStart(2,'0'),
    units:[1],source:'past',sourceLabel:'2018학년도 2학기 컴퓨터구조 '+n+'번',
    prompt,options,answer:Number(answerKey[n-1])-1,
    explanationBlocks,optionExplanations,shuffleOptions:false,
    ...(config.materialId?{materialId:config.materialId}:{})
  };
}
