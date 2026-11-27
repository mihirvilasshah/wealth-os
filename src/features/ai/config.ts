export type AIProvider="gemini"|"groq";
export function aiConfig():{enabled:boolean;provider:AIProvider|null;key:string;model:string;maxPrompt:number;maxRequests:number;maxTokens:number;baseUrl:string}{
 const enabled=process.env.AI_ENABLED==="true";
 const provider=process.env.AI_PROVIDER==="groq"?"groq":process.env.AI_PROVIDER==="gemini"?"gemini":null;
 const key=process.env.AI_API_KEY?.trim()??"";
 const model=process.env.AI_MODEL?.trim()??"";
 const maxPrompt=parseBoundedInteger(process.env.AI_MAX_PROMPT_CHARS,4000,1,4000);
 const maxRequests=parseBoundedInteger(process.env.AI_MAX_REQUESTS_PER_DAY,20,1,1000);
 const maxTokens=parseBoundedInteger(process.env.AI_MAX_RESPONSE_TOKENS,600,1,2000);
 const baseUrl=process.env.AI_BASE_URL?.trim()|| (provider==="groq"?"https://api.groq.com/openai/v1/chat/completions":"https://generativelanguage.googleapis.com/v1beta/openai/chat/completions");
 return {enabled,provider,key,model,maxPrompt,maxRequests,maxTokens,baseUrl};
}
function parseBoundedInteger(value:string|undefined,fallback:number,min:number,max:number){
 const parsed=value?Number(value):NaN;
 return Number.isInteger(parsed)&&parsed>=min&&parsed<=max?parsed:fallback;
}
