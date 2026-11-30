/** 2019년 2학기 컴퓨터구조: 문제은행을 만드는 읽기 전용 헬퍼. */
export const H=text=>({type:"heading",text});
export const T=text=>({type:"text",text});
export const N=text=>({type:"note",text});
export const I=text=>({type:"important",text});
export const F=text=>({type:"formula",text});
export const B=(headers,rows,caption)=>({type:"table",headers,rows,...(caption?{caption}:{})});
export const S=(...items)=>({type:"steps",items});
export const X=text=>({type:"code",text});
export const answerKey="33223"+"22214"+"42131"+"41113"+"44321"+"43132"+"13243";
if(answerKey.length!==35)throw Error("정답표 문항 수 오류");
export function Q(number,prompt,options,blocks,optionExplanations,config={}){
  if(!Number.isInteger(number)||number<10||number>35||!Array.isArray(options)||options.length!==4||!Array.isArray(blocks)||!Array.isArray(optionExplanations)||optionExplanations.length!==4||optionExplanations.some(x=>!x.trim()))throw Error("문항 자료 누락/형식 오류 "+number);
  const id="ca-2019-2-pilot-"+String(number).padStart(2,"0");
  return {
    id, source:"past", sourceLabel:"2019학년도 2학기 컴퓨터구조 "+number+"번",
    units:[1], prompt,options, answer:Number(answerKey[number-1])-1,
    explanationBlocks:blocks, optionExplanations, shuffleOptions:false,
    ...(config.materialId?{materialId:config.materialId}:{}),
    ...(config.blocks?{blocks:config.blocks}:{})
  };
}
