const User=require("../models/user");

// --GET /user/me------- get own profile
const getMyProfile=async(req, res)=>{
 try{
   const user=await User.findById(req.user.userId);
   if(!user){
    return res.status(404).json({success:false, message:"User not found"});
   }
   res.status(200).json({success: true, data: user});
 } catch(error){
    res.status(500).json({success: false, message: "Internal server error"});
 }
}

// ---Put /users/me update owen profile
const updateMyProfile=async (req, res)=>{
    try{
      // fields user can update (never allow  role/password here)
   const allowedFields=["name", "phone", "address", "avatar"];
   const updates={};
   allowedFields.forEach((field)=>{
    if(req.body[field]!==undefined) updates[field]=req.body[field];
   })
   const user= await User.findByIdAndUpdate(
    req.user.userId,
    { $set: updates },
    {new:true, runValidators: true}
   )
   if(!user){
    return res.status(404).json({success: false, message:"User not found"});
   }
   res.status(200).json({
    success:true,
    message:"Profile updated successfully",
    data:user,
   })
   
    }catch(error){
        res.status(500).json({success: false, message:"Internal server error"})
    }
}
// /users/:id admin gets user by id
const getUserById= async(req, res)=>{
  try{
    const user=await User.findById(req.params.id);
    if(!user){
      return res.status(404).json({success: false, message:"user not found"});
    }
    res.status(200).json({success: true, data:user});
  }
  catch(error){
    res.status(500).json({success: false, message:"Internal server error"});
  }
};

//get /users --admin gets all users
const getAllUsers= async(req, res)=>{
  try{
     const page =parseInt(req.query.page) || 1;
     const limit=parseInt(req.query.limit) || 10;
     const skip=(page-1)*limit;
     const role=req.query.role;
     const filter=role? {role}:{};
     const [user, total]=await Promise.all([
      User.find(filter).skip(skip).limit(limit).sort({createdAt: -1}),
      User.countDocuments(filter),
     ]);
     res.status(200).json({
      success: true,
      data:{
        user,
        pagination:{
          total,
          page,
          limit,
          totalPages:Math.ceil(total/limit),
        },
      },
     });
  }catch(err){
   res.status(500).json({success:false, message:"Internal server error"});
  }
}

//Get /user/:id --- admin deactivate user
  const deactivateUser=async(req, res)=>{
    try{
      const user=await User.findByIdAndUpdate(
        req.params.id,
        {isActive: false},
        {new: true}
      );
      if(!user){
        return res.status(404).json({success: false, message: "user not found"});
      }
      res.status(200).json({
        success: true,
        message: "User deactivated successfully",
      });
    }catch(err){
       res.status(500).json({success: false, message: "Internal server error"});
    }
  }

  // get /users/heath
const healthCheck=(req, res)=>{
  res.status(200).json({
    success: true,
    service:"user-service",
    status:"healthy",
    timestamp: new Date().toISOString(),
    uptime:process.uptime(),
  });
}
module.exports = {
  getMyProfile,
  updateMyProfile,
  getUserById,
  getAllUsers,
  deactivateUser,
  healthCheck,
};
