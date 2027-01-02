import { createRequire } from "module";
import dotenv from "dotenv";
dotenv.config();
const require = createRequire(import.meta.url);
const oracledb = require("oracledb");

oracledb.initOracleClient({ libDir: process.env.ORACLE_LIB_DIR });

const brtdbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectString: process.env.DB_CONNECT_STRING,
  poolMin: 2, // keep 2 connections ready without triggering listener bursts
  poolMax: 50, // handle 40+ users comfortably with buffer
  poolIncrement: 2, // grow by 2 at a time under load
  poolTimeout: 180, // close idle connections after 2 minutes
  poolPingInterval: 60, // check connections are alive every 60s
  queueTimeout: 10000, // if no connection free in 10s → throw error
  queueMax: 100,
};

let pool;

export async function initPool() {
  try {
    pool = await oracledb.createPool(brtdbConfig);
    console.log("Oracle connection pool created successfully");
  } catch (err) {
    console.error("Failed to create Oracle pool:", err);
    process.exit(1); // stop server if DB pool fails at startup
  }
}

export async function getConnection() {
  if (!pool) {
    throw new Error("Pool not initialized. Call initPool() first.");
  }
  try {
    return await pool.getConnection();
  } catch (err) {
    // queueTimeout exceeded — too many concurrent users
    if (err.message.includes("NJS-040") || err.message.includes("NJS-076")) {
      throw new Error("Server busy. Please try again shortly.");
    }
    throw err;
  }
}

// Call this when server shuts down
export async function closePool() {
  try {
    await pool.close(10); // wait 10s for active connections to finish
    console.log("Oracle pool closed");
  } catch (err) {
    console.error("Error closing pool:", err);
  }
}
