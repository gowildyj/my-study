/** KNOU computer architecture, 2017 fall final exam (35 questions). */
export const answerGroups=['23143','34142','42131','31334','34414','21212','14214'];
export const answerKey=answerGroups.join('');
export const H=text=>({type:'heading',text});
export const T=text=>({type:'text',text});
export const N=text=>({type:'note',text});
export const I=text=>({type:'important',text});
export const F=text=>({type:'formula',text});
export const B=(headers,rows)=>({type:'table',headers,rows});
export const S=(...items)=>({type:'steps',items});
export const mid={
 addressing:'ca-2017-2-addressing-original',
 controlWord:'ca-2017-2-control-word-original',
 cpu:'ca-2017-2-cpu-original',
 controller:'ca-2017-2-controller-original'
};
export function Q(n,prompt,options,explanationBlocks,optionExplanations,config={}){
 if(!Number.isInteger(n)||n<1||n>35||options?.length!==4||optionExplanations?.length!==4||explanationBlocks?.length<2||optionExplanations.some(x=>!x.trim()))throw Error('2017 exam incomplete: '+n);
 return {id:'ca-2017-2-'+String(n).padStart(2,'0'),source:'past',
 sourceLabel:'2017학년도 2학기 컴퓨터구조 '+n+'번',units:[1],prompt,options,
 answer:Number(answerKey[n-1])-1,shuffleOptions:false,
 explanationBlocks,optionExplanations,...(config.materialId?{materialId:config.materialId}:{})};
}
