/** 2019학년도 2학기 컴퓨터과학개론 기말, 원본 36~70번, 35문항. */
export const answerGroups=['14223','12432','12421','12421','14312','41232','134E1'];
export const answerKey=answerGroups.join('');
export const H=text=>({type:'heading',text});
export const T=text=>({type:'text',text});
export const I=text=>({type:'important',text});
export const N=text=>({type:'note',text});
export const F=text=>({type:'formula',text});
export const B=(headers,rows)=>({type:'table',headers,rows});
export const S=(...items)=>({type:'steps',items});
export const mid={
 bst:'cs-intro-2019-bst',gates:'cs-intro-2019-logic-gates',
 er:'cs-intro-2019-erd',tree:'cs-intro-2019-postorder-tree',
 graph:'cs-intro-2019-graph-adjacency'
};
export function Q(number,prompt,options,explanationBlocks,optionExplanations,config={}){
 if(!Number.isInteger(number)||number<36||number>70||options?.length!==4||optionExplanations?.length!==4||explanationBlocks?.length<2||optionExplanations.some(x=>typeof x!=='string'||!x.trim()))throw Error('컴퓨터과학개론 기출문항 형식/해설 오류: '+number);
 const answerSymbol=answerKey[number-36];
 const answers=answerSymbol==='E'?[1,3]:[Number(answerSymbol)-1];
 if(answers.some(i=>!Number.isInteger(i)||i<0||i>3))throw Error('정답표 검증 실패: '+number);
 return {id:'cs-intro-2019-2-'+String(number).padStart(2,'0'),
   prompt:String(number)+'. '+prompt,source:'past',sourceLabel:'2019학년도 2학기 컴퓨터과학개론 '+number+'번',
   units:[1],options,answer:answers[0],...(answers.length>1?{acceptedAnswers:answers}:{}),
   shuffleOptions:false,explanationBlocks,optionExplanations,
   ...(config.materialId?{materialId:config.materialId}:{}),
   ...(config.blocks?{blocks:config.blocks}:{})};
}
