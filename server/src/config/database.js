import mysql from "mysql2/promise";
import { log } from "../utils/logger.js";

export const pool = mysql.createPool({
 host: process.env.DB_HOST,
 port: Number(process.env.DB_PORT || 3306),
 user: process.env.DB_USER,
 password: process.env.DB_PASSWORD,
 database: process.env.DB_NAME,
 waitForConnections: true,
 connectionLimit: Number(process.env.DB_CONNECTION_LIMIT||5),
 queueLimit: Number(process.env.DB_QUEUE_LIMIT||50),
 enableKeepAlive: true,
 connectTimeout: 10000,
 decimalNumbers: true,
 dateStrings: false
});
pool.on("connection",()=>log("info","database.connection.created"));
pool.on("enqueue",()=>log("warn","database.pool.enqueue"));
