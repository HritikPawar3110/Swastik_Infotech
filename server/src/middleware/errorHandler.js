import { log } from "../utils/logger.js";

export function notFoundHandler(req,res){
 res.status(404).json({message:"Route not found",requestId:req.requestId});
}
export function errorHandler(error,req,res,_next){
 const requestId=req.requestId;
 const code=error?.code;
 let status=500,message="Unexpected server error";
 if(error?.type==="entity.parse.failed"){status=400;message="Invalid JSON request body";}
 else if(error?.type==="entity.too.large"){status=413;message="Request body is too large";}
 else if(code==="ER_DUP_ENTRY"){status=409;message="A record with these details already exists";}
 else if(code==="ER_NO_REFERENCED_ROW_2"||code==="ER_ROW_IS_REFERENCED_2"){status=409;message="This record is linked to other data and cannot be changed this way";}
 else if(code==="ER_BAD_FIELD_ERROR"||code==="ER_NO_SUCH_TABLE"){message="Database schema is not up to date. Contact support with the request ID.";}
 else if(code==="ECONNREFUSED"||code==="ETIMEDOUT"||code==="PROTOCOL_CONNECTION_LOST"||code==="POOL_ENQUEUELIMIT"){status=503;message="Database service is temporarily unavailable";}
 else if(error?.name==="JsonWebTokenError"||error?.name==="TokenExpiredError"){status=401;message="Session expired or invalid token";}
 const safeDetails={requestId,method:req.method,path:req.originalUrl,statusCode:status,errorName:error?.name,errorCode:code,errorMessage:error?.message,stack:error?.stack,userId:req.user?.sub};
 log(status>=500?"error":status>=400?"warn":"info","http.error",safeDetails);
 if(res.headersSent)return;
 res.status(status).json({message,requestId});
}
