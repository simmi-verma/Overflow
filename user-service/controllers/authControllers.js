const jwt =require("jsonwebtoken");
const {validationResult}=require("express-validator");
require("dotenv").config();
const User=require("../models/user");
const bcrypt=require("bcryptjs")
const generateToken=(userId, role)=>{
    // used to access protected api
    const accessToken=jwt.sign(
        {userId, role},
        process.env.JWT_SECRET,
        {expiresIn: process.env.JWT_EXPIRES_IN || "24h"}
    );
    // used to generate a new acess token when the old one expires
    const refreshToken=jwt.sign(
        {userId, role},
        process.env.JWT_REFRESH_SECRET,
        {expiresIn:"7d"}
    );
    return {accessToken ,refreshToken};
}
console.log("JWT_SECRET:", process.env.JWT_SECRET);
console.log("JWT_REFRESH_SECRET:", process.env.JWT_REFRESH_SECRET);

const register=async (req, res)=>{
    console.log(req.body)
    try{
        const errors=validationResult(req);
        if(!errors.isEmpty()){
            return res.status(400).json({
                success:false,
                message:"Validation failed",
                errors:errors.array(),
            })
        }
        const {name, email, password, phone , role}=req.body;
        const existingUser=await User.findOne({email});
        if(existingUser){
            return res.status(409).json({
                success:false,
                message:"Email already registered",
            });
        }
        const user=await User.create({
            name,
            email,
            password,
            phone:phone || "",
            role:role==="admin"? "admin": "customer",
        });
        const {accessToken, refreshToken}=generateToken(user._id, user.role);
        user.refreshToken=refreshToken;
        await user.save();
        res.status(201).json({
            success: true,
            message:"User registered successfully",
            data:{
                user,
                accessToken,
                refreshToken,
            },
        });
    } catch (error){
        console.error("Registered error:", error);
        res.status(500).json({
            success:false,
            message:"Internal server error",
            error:process.env.NODE_ENV==="development" ? error.message: undefined,
        });

    }
};

const login=async(req, res)=>{
    try{
      const error=validationResult(req);
      if(!error.isEmpty()){
        return res.status(400).json({
            success:false,
            message: "Validation failed",
            errors:error.array(), // return all errors as an array
        });
      }
      const {email, password}=req.body;
      
      // find user with password field (select is false by default)
      const user=await User.findOne({email, isActive: true}).select(
        "+password +refreshToken"
      );
      if(!user){
        return res.status(401).json({
            success:false,
            message: "Invalid email or password",
        });
      }

      const isMatch=await user.comparePassword(password);
      if(!isMatch){
        return res.status(401).json({
            success: false,
            message: "Invalid password or email",
        })
      }

      const {accessToken , refreshToken}=generateToken(user._id, user.role);
      
      // update last login and refresh token
      user.lastLogin=new Date();
      user.refreshToken=refreshToken;
      await user.save();
      res.status(200).json({
        success: true, 
        message: "Login successfully",
        data:{
            user,
            accessToken,
            refreshToken,
        },
      });
    }catch(error){
      console.error("Login error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      })
    }
}

const refreshToken =async(req, res)=>{
    try{
        const {refreshToken:token}=req.body;
        if(!token){
            return res.status(401).json({
                success:false,
                message:"Refresh token required",
            });
        }
         // verify refresh token
        const decoded=jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        
        // check token matches what's stored
        const user=await User.findById(decoded.userId).select("+refreshToken");
        if(!user || user.refreshToken!==token){
            return res.status(403).json({
                success:false,
                message:"Invalid refresh token",
            });
        }
        const {accessToken , refreshToken: newRefreshToken}=generateTokens(
            user._id,
            user.role
        );

        user.refreshToken=newRefreshToken;
        await user.save();


        res.status(200).json({
            success: true,
            data:{accessToken, refreshToken:newRefreshToken},
        });
    }catch(error){
      res.status(403).json({
        success:false,
        message:" Invalid or expired refresh token",
      })
    }
}

const logout =async(req, res)=>{
    try{
        await User.findByIDAndUpdate(req.user.userId, {refreshToken: null});
         res.status(200).json({success:true, message:"logged out successfully"});
    }catch(error){
      res.status(500).json({success:false, message: "Internal server error"});
    }
};
module.exports={register, login, refreshToken, logout};