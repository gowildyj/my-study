/** KNOU 2017-2 Introduction to Computer Science, question numbers 36..70. */
export const answerGroups=['14223','11223','23142','43112','44131','21142','24313'];
export const answerKey=answerGroups.join('');
export const H=text=>({type:'heading',text});
export const T=text=>({type:'text',text});
export const F=text=>({type:'formula',text});
export const B=(headers,rows)=>({type:'table',headers,rows});
export const I=text=>({type:'important',text});
export const S=(...items)=>({type:'steps',items});
export const mid={
 bst:'cs-intro-2017-bst',
 xor:'cs-intro-2017-logic-gates',
 direct:'cs-intro-2017-direct-addressing'
};
export function Q(number,prompt,options,explanationBlocks,optionExplanations,config={}){
  if(!Number.isInteger(number)||number<36||number>70||options?.length!==4||
     optionExplanations?.length!==4||optionExplanations.some(x=>typeof x!=='string'||!x.trim())||
     explanationBlocks?.length<2)throw Error('기출문항 작성/검증 실패: '+number);
  const answer=Number(answerKey[number-36])-1;
  if(!Number.isInteger(answer)||answer<0||answer>3)throw Error('정답표 오류: '+number);
  return {id:'cs-intro-2017-2-'+number,prompt:number+'. '+prompt,options,answer,units:[1],source:'past',
    sourceLabel:'2017학년도 2학기 컴퓨터과학개론 '+number+'번',shuffleOptions:false,
    explanationBlocks,optionExplanations,
    ...(config.materialId?{materialId:config.materialId}:{}),
    ...(config.blocks?{blocks:config.blocks}:{})};
}
