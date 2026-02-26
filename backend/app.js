const express = require("express");
const helmet = require("helmet");
const bcrypt = require("bcrypt")
const cookie = require("cookie-parser");
const path = require("path");
const pool = require("./database");
const  {sendtokens,verifyaccess,verifyrefresh,sendrefreshtoken}  = require("./auth");
const app = express();
 

app.use(helmet());
app.use(cookie());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/login.html'));
});

app.post("/register",async (req,res)=>{
      const {email,password} = req.body;
      if(!email || !password){
        return res.status(400).json({message : "email and password are required!"});
      }
      const passwordRegex =  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
      if (!passwordRegex.test(password)) {
        return res.status(400).json({message : "Password must have upper/lowercase,number,special character & minimum 8 characters"});
      }
      try{
        const [rows] = await pool.execute("select * from companyusers where email = ?",[email.toLowerCase().trim()]);
        if(rows.length>0){
            return res.status(409).json({message : "already user exist !"});
        }
        const hash = await bcrypt.hash(password,10);
        await pool.execute("insert into companyusers(email,password) values(?,?)",[email.toLowerCase().trim(),hash]);
        res.status(201).json({message : "user successfully registerd!"});
      }catch(err){
        console.error("Registration error:", err); 
        return res.status(500).json({message : "intertnal server error"});
      }
});

app.post("/login",async (req,res)=>{
   const {email,password} = req.body;
   if(!email || !password){
      return res.status(409).json({message : "please fill the fields"});
   }
   try{
      const [rows] = await pool.execute("select * from companyusers where email = ?",[email]);
      if(rows.length==0){
        return res.status(404).json({message : "user doesnot found"})
      }
      const user = rows[0];
      const passwordcheck = await bcrypt.compare(password,user.password);
      if(!passwordcheck){
        return res.status(401).json({message : "password incorrect"});
      }
      const tokens = await sendtokens(req,res,user.id,user.email);
      if(!tokens){
        res.status(500).json({message : "internal server error"});
      }
      res.status(200).json({message : "login successfull"});
   }catch(err){
      return res.status(500).json({message : "internal server error"});
   }
});

app.get("/profile",verifyaccess, async (req,res)=>{
    try{
      const [rows] = await pool.execute("select * from companyusers where id = ?",[req.user.userid]);
      if(rows.length===0){
        return res.status(404).json({message : "user not found"});
      }
      return res.status(200).json(rows[0]);
    }catch(err){
      return res.status(500).json("internal server error");
    }
});

app.post("/refresh",verifyrefresh,async (req,res)=>{
   try{
      const [rows] = await pool.execute("select * from companyusers where id = ?",[req.user.userid]);
      if(rows.length===0){
        return res.status(404).json({message : "user not found"});
      }
      const user = rows[0];
      const token = await sendrefreshtoken(res,user.id,user.email);
      if(!token){
        res.status(500).json({message : "internal 1 server error"});
      }
      res.status(200).json({message : "refresh token successfull"});
   }catch(err){
      return res.status(500).json({message : "internal 2 server error"});
   }
});

app.post("/logout",verifyrefresh,async (req,res)=>{
   try{
     const refreshToken = req.cookies.refresh_token;
     if (refreshToken) {
      await pool.execute(
        "DELETE FROM refresh_tokens WHERE user_id = ?",
        [req.user.userid]
      );
      console.log("hello");
     }
    res.clearCookie("access_token", {
       httpOnly: true,        
      secure: false,        
      sameSite: "lax",       
      path: "/",
      maxAge: 15 * 60 * 1000
    });

    res.clearCookie("refresh_token", {
      httpOnly: true,        
      secure: false,        
      sameSite: "lax",       
      path: "/",
      maxAge: 15 * 60 * 1000
    });

    return res.status(200).json({ message: "Logout successful" });

  } catch (err) {
    return res.status(500).json({ message: "Logout failed" });
  }
});

app.listen(3000);
