const jwt=require("jsonwebtoken");

const verifyToken=(req, res, next)=>{
 const authHeader=req.headers["authorization"];
 const token =authHeader && authHeader.split(" ")[1]; // Bearer <token>
 if(!token){
    return res.status(401).json({
        success:false,
        message:"Access token required",
    })
 }

try{
 const decoded=jwt.verify(token, process.env.JWT_SECRET);
 req.user=decoded; 
 next();
}catch(error){
 if(error.name==="TokenExpiredError"){
    return res.status(401).json({
        success: false,
        message: "token expired , please login again",
    });
 }
 return res.status(403).json({
    success:false,
    message:"Invalid token",
 });
};
}


const requireRole=(...roles)=>{
   return (req, res, next)=>{
    if(!req.user){
        return res.status(401).json({success: false, message:"Unauthorized"});
    }
    if(!roles.includes(req.user.role)){
        return res.status(403).json({
            success: false,
            message:`Access denied. Required role: ${roles.join(" or ")}`,
        });
    }
    next();
   }
}
module.exports={verifyToken, requireRole};