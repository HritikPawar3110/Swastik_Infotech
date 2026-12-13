import { randomUUID } from "node:crypto";

const SENSITIVE_KEYS=/authorization|cookie|password|token|secret|api.?key/i;
function sanitize(value,key="",depth=0){
 if(SENSITIVE_KEYS.test(key)) return "[REDACTED]";
 if(depth>5) return "[TRUNCATED]";
 if(value instanceof Error) return {name:value.name,message:value.message,code:value.code,stack:process.env.NODE_ENV==="production"?undefined:value.stack};
 if(Array.isArray(value)) return value.slice(0,30).map(v=>sanitize(v,"",depth+1));
 if(value&&typeof value==="object"){
  const out={};for(const [k,v] of Object.entries(value).slice(0,50))out[k]=sanitize(v,k,depth+1);return out;
 }
 if(typeof value==="string")return value.length>2000?value.slice(0,2000)+"…":value;
 return value;
}
export function log(level,event,details={}){
 const record={timestamp:new Date().toISOString(),level,event,...sanitize(details)};
 const line=JSON.stringify(record);
 if(level==="error")console.error(line);else if(level==="warn")console.warn(line);else console.log(line);
}
export function requestLogger(req,res,next){
 req.requestId=req.headers["x-request-id"]?.toString().slice(0,100)||randomUUID();
 const started=process.hrtime.bigint();
 res.setHeader("X-Request-Id",req.requestId);
 res.on("finish",()=>{
  const durationMs=Number(process.hrtime.bigint()-started)/1e6;
  log(res.statusCode>=500?"error":res.statusCode>=400?"warn":"info","http.request",{requestId:req.requestId,method:req.method,path:req.originalUrl,statusCode:res.statusCode,durationMs:Number(durationMs.toFixed(2)),userId:req.user?.sub});
 });
 next();
}
