const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function apiRequest(path,{token,...options}={}){
 let response;
 try{
  response=await fetch(`${API_BASE_URL}${path}`,{
   ...options,
   headers:{
    ...(options.body?{"Content-Type":"application/json"}:{}),
    ...(token?{Authorization:`Bearer ${token}`}:{}),
    ...(options.headers||{})
   }
  });
 }catch(error){
  const networkError=new Error("Unable to reach the server. Check your connection or API deployment.");
  networkError.cause=error;
  throw networkError;
 }
 const requestId=response.headers.get("X-Request-Id");
 const data=await response.json().catch(()=>({}));
 if(!response.ok){
  const error=new Error(data.message||`Request failed (${response.status})`);
  error.status=response.status;
  error.requestId=data.requestId||requestId||null;
  error.code=data.code||null;
  if(error.requestId)error.message+=` (Request ID: ${error.requestId})`;
  throw error;
 }
 return data;
}
