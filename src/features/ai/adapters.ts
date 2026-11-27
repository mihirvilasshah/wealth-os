import {z} from "zod";

export class AIAdapterError extends Error{constructor(public code:string,message:string){super(message);}}
export async function chatCompletion(baseUrl:string,key:string,model:string,prompt:string,system:string,maxTokens:number){
 if(!baseUrl.startsWith("https://"))throw new AIAdapterError("UNSAFE_ENDPOINT","Only HTTPS AI endpoints are allowed.");
 if(!key||!model)throw new AIAdapterError("CONFIG_MISSING","AI key or model is not configured.");
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),20000);
 try{
  const response=await fetch(baseUrl,{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},cache:"no-store",signal:controller.signal,
   body:JSON.stringify({model,messages:[{role:"system",content:system},{role:"user",content:prompt}],temperature:0.1,max_tokens:maxTokens})});
  if(!response.ok){
   if(response.status===429)throw new AIAdapterError("RATE_LIMITED","AI provider rate limit.");
   if(response.status===401||response.status===403)throw new AIAdapterError("AUTH_FAILED","AI provider rejected the key.");
   throw new AIAdapterError("PROVIDER_HTTP","AI provider returned an error.");
  }
  const parsed=z.object({choices:z.array(z.object({message:z.object({content:z.union([z.string(),z.null()])})}))}).safeParse(await response.json());
  if(!parsed.success||!parsed.data.choices[0]?.message.content)throw new AIAdapterError("UNEXPECTED_RESPONSE","AI provider returned no text.");
  return parsed.data.choices[0].message.content.slice(0,10000);
 }catch(error){
  if(error instanceof AIAdapterError)throw error;
  if(error instanceof DOMException&&error.name==="AbortError")throw new AIAdapterError("TIMEOUT","AI provider timed out.");
  throw new AIAdapterError("NETWORK_ERROR","AI provider connection failed.");
 }finally{clearTimeout(timer);}
}
