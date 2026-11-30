/** KNOU 2018 fall Computer Science Introduction final (36–70). */
export const answerGroups=['42211','12411','42212','14314','21312','44112','13232'];
export const answerKey=answerGroups.join('');
export const H=text=>({type:'heading',text});
export const T=text=>({type:'text',text});
export const F=text=>({type:'formula',text});
export const B=(headers,rows)=>({type:'table',headers,rows});
export const I=text=>({type:'important',text});
export const S=(...items)=>({type:'steps',items});
export const mid={bst:'cs-intro-2018-bst',graph:'cs-intro-2018-graph-options',swap:'cs-intro-2018-call-value',sql:'cs-intro-2018-sql-options'};
export function Q(n,prompt,options,explanationBlocks,optionExplanations,config={}){
 if(!Number.isInteger(n)||n<36||n>70||options?.length!==4||optionExplanations?.length!==4||explanationBlocks?.length<2||
  optionExplanations.some(x=>typeof x!=='string'||x.trim().length<10))throw Error('문항/선택지/오답해설 누락 '+n);
 const answer=Number(answerKey[n-36])-1;
 if(!Number.isInteger(answer)||answer<0||answer>3)throw Error('정답표 오류 '+n);
 return {id:'cs-intro-2018-2-'+n,prompt:n+'. '+prompt,source:'past',
  sourceLabel:'2018학년도 2학기 컴퓨터과학개론 '+n+'번',units:[1],
  options,answer,shuffleOptions:false,explanationBlocks,optionExplanations,
  ...(config.materialId?{materialId:config.materialId}:{}),
  ...(config.blocks?{blocks:config.blocks}:{})};
}