const jwt = require("jsonwebtoken");
const pool = require("./database");
const crypto = require("crypto");
require("dotenv").config();

function createaccesstoken(userId,email){
   return jwt.sign({userId,email,type:'access'},process.env.JWT_SECRET,{ expiresIn: "15m" });
}

function createrefreshtoken(userId,email){
   return jwt.sign({userId,email,type:'refresh'},process.env.JWT_SECRET,{ expiresIn: "7d" });
}

function refreshTokenHashs(refreshtoken){
   const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshtoken)
    .digest("hex");
   return refreshTokenHash;
}

async function sendtokens(req,res,userId,email){
   const accesstoken = createaccesstoken(userId,email);
   const refreshtoken = createrefreshtoken(userId,email);
   const refreshTokenHash = refreshTokenHashs(refreshtoken);
   const checkrefreshtoken = req.cookies.refresh_token;
   const checkacesstoken = req.cookies.access_token;
   if(checkrefreshtoken){
      return true;
   }
   try{
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const [rows] = await pool.execute("insert into refresh_tokens(user_id,token_hash,expires_at) values(?,?,?)",[userId,refreshTokenHash,expiresAt]);
   }catch(err){
      console.error("Error storing refresh token:", err);
      return false;
   }
   res.cookie("access_token",accesstoken,{
      httpOnly: true,        
      secure: false,        
      sameSite: "lax",       
      path: "/",
      maxAge: 15 * 60 * 1000
   });
   res.cookie("refresh_token",refreshtoken,{
      httpOnly: true,        
      secure: false,        
      sameSite: "lax",       
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000
   });
   return true;
}

async function sendrefreshtoken(res,userId,email){
   const accesstoken = createaccesstoken(userId,email);
   const refreshtoken = createrefreshtoken(userId,email);
   const refreshTokenHash = refreshTokenHashs(refreshtoken);
   try{
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const [rows] =await pool.execute("update refresh_tokens set token_hash = ?,expires_at = ?,created_at = NOW() where user_id = ? and revoked = false",[refreshTokenHash,expiresAt,userId]);
      if (rows.affectedRows === 0) {
      await pool.execute(
        `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
         VALUES (?, ?, ?)`,
        [userId, refreshTokenHash, expiresAt]
      );
    }
   }catch(err){
      console.error("Error storing refresh token:", err);
      return false;
   }
   res.cookie("access_token",accesstoken,{
      httpOnly: true,        
      secure: false,        
      sameSite: "lax",       
      path: "/",
      maxAge: 15 * 60 * 1000
   });
   res.cookie("refresh_token",refreshtoken,{
      httpOnly: true,        
      secure: false,        
      sameSite: "lax",       
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000
   });
   return true;
}

function verifyaccess(req,res,next){
   const token = req.cookies.access_token;
   if(!token) {
      return res.status(401).json({message : "access token require"});
   }
   try{
      const decode = jwt.verify(token,process.env.JWT_SECRET);
      if(decode.type!=='access'){
         return res.status(403).json("Invalid token type");
      }
      req.user = { userid: decode.userId,email:decode.email};
      next();
   }catch(err){
      return res.status(500).json({message :"token verfication failed error"});
   }
}

function verifyrefresh(req,res,next){
   const token = req.cookies.refresh_token;
   if(!token){
      return res.status(401).json({message : "refresh token require"});
   }
   try{
      const decode = jwt.verify(token,process.env.JWT_SECRET);
      if(decode.type!=='refresh'){
         return res.status(403).json("Invalid token type");
      }
      req.user = { userid: decode.userId,email:decode.email};
      next();
   }catch(err){
      return res.status(500).json({message :"token verfication failed error"});
   }
}

module.exports = {sendtokens,verifyaccess,verifyrefresh,sendrefreshtoken};