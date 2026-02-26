const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = process.env.DATABASE_URL
  ? mysql.createPool(process.env.DATABASE_URL)
    :mysql.createPool({
    host : process.env.DB_HOST,
    user : process.env.DB_USER,
    database : process.env.DB_NAME,
    password : process.env.DB_PASSWORD,
    waitForConnections : true,
    connectionLimit : 10,
    queueLimit : 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    connectTimeout: 10000, 
    timezone: 'Z'
});

(async () => {
    try{
        const connection = await pool.getConnection();
        console.log("database connected");
        connection.release();
    }catch(err){
        console.log("database connection failed",err.message);
        process.exit(1);
    }
})()

module.exports = pool;