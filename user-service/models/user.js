const mongoose=require("mongoose");

const bcrypt=require("bcryptjs");

//Address Shema
const addressSchema=new mongoose.Schema({
    street:{type:String , default:""},
    city:{type:String, default: ""},
    state:{type:String ,default:"" },
    pincode:{type:String, default: ""},
    country:{type: String, default:"India"},
});

// defines the structure of a user document
const userSchema=new mongoose.Schema(
    {
        name:{
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength:[2, "Name must be at least 2 char"],
            maxlength: [50, "Name cannot exceed 50 char"],
        },
        email:{
            type: String,
            required:[true, "Email is required"],
            unique: true,
            lowercase: true,
            index:true,
            trim : true, 
            match:[/^\S+@\S+\.\S+$/, " Invalid email format"],
        },
        password:{
            type:String, 
            required:[true, "Password is requied"],
            minlength:[8, "password must be at least 8 characters"],
            select:false, //never return password in queries
        },
        role:{
            type: String,
            enum:["customer", "admin", "manager"],
            default: "customer",
        },
        phone:{
            type:String,
            match:[/^[0-9]{10}$/, "Invalid phone number"],
            default:"",
        },
        address:addressSchema,
        avatar:{type: String, default: ""},
        isActive:{type: Boolean , default: true},
        lastLogin:{type:Date},
        refreshToken:{type:String , select: false},
    },
    {
        timestamps:true,
    }
);

//indexes for fast queries
userSchema.index({email:1});
userSchema.index({role:1, isActive:1});

//Hash password-- runs automatically before saving into the document
userSchema.pre("save", async function (next){
    if(!this.isModified("password")) return ;
    const salt=await bcrypt.genSalt(12);
    this.password=await bcrypt.hash(this.password, salt);

});

userSchema.methods.comparePassword=async function(candidatePassword){
    return bcrypt.compare(candidatePassword, this.password);
};

// removes sensitive fields before sending data to clients
userSchema.methods.toJSON=function(){
    const obj=this.toObject();
    delete obj.password;
    delete obj.refreshToken;
    delete obj.__v;
    return obj;
};
module.exports=mongoose.model("User", userSchema);