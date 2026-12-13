import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { pool } from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import leadRoutes from "./routes/leadRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import operationsRoutes from "./routes/operationsRoutes.js";
import chatbotRoutes from "./routes/chatbotRoutes.js";
import { requestLogger,log } from "./utils/logger.js";
import { notFoundHandler,errorHandler } from "./middleware/errorHandler.js";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET must be set to a random value of at least 32 characters");
for(const key of ["DB_HOST","DB_USER","DB_NAME"])if(!process.env[key])throw new Error(`Missing required environment variable: ${key}`);

const app=express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({origin:(process.env.CLIENT_ORIGIN||"http://localhost:5173").split(",").map(x=>x.trim()),credentials:false}));
app.use(requestLogger);
app.use(express.json({limit:"100kb"}));
app.use("/api/auth/login",rateLimit({windowMs:15*60*1000,limit:10,standardHeaders:true,legacyHeaders:false}));
app.get("/api/health",async(req,res)=>{
 try{await pool.query("SELECT 1");res.json({status:"ok",service:"Swastik Infotech API",database:"connected",requestId:req.requestId});}
 catch(error){log("error","health.database.failed",{requestId:req.requestId,error});res.status(503).json({status:"error",service:"Swastik Infotech API",database:"unavailable",requestId:req.requestId});}
});
app.use("/api/auth",authRoutes);
app.use("/api/leads",leadRoutes);
app.use("/api/customers",customerRoutes);
app.use("/api/operations",operationsRoutes);
app.use("/api/chatbot",chatbotRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

const port=Number(process.env.PORT||5000);
const server=app.listen(port,"0.0.0.0",()=>log("info","server.started",{port,environment:process.env.NODE_ENV||"development"}));
async function shutdown(signal){
 log("warn","server.shutdown.started",{signal});
 server.close(async()=>{try{await pool.end();log("info","server.shutdown.completed");process.exit(0);}catch(error){log("error","server.shutdown.failed",{error});process.exit(1);}});
 setTimeout(()=>{log("error","server.shutdown.timeout");process.exit(1);},10000).unref();
}
process.on("SIGTERM",()=>shutdown("SIGTERM"));
process.on("SIGINT",()=>shutdown("SIGINT"));
process.on("unhandledRejection",reason=>log("error","process.unhandled_rejection",{reason}));
process.on("uncaughtException",error=>{log("error","process.uncaught_exception",{error});process.exit(1);});
