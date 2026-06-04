const express=require("express");
const mongoose=require("mongoose")
const cors=require("cors");
const app=express();
const port=3001;
const morgan=require("morgan")
const rateLimit=require("express-rate-limit")
require("dotenv").config();

const authRoutes=require("./routes/auth");
const userRoutes=require("./routes/users");

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                  // 100 requests per window
  message: {
    success: false,
    message: "Too many requests, please try again later",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // stricter for auth endpoints
  message: {
    success: false,
    message: "Too many login attempts, please try again in 15 minutes",
  },
});

app.use(express.json());

app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(",") || "*",
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json({limit:"10kb"})); // limit payload size
app.use(express.urlencoded({extended: true}));
app.use(limiter);

app.use("/auth",authLimiter, authRoutes);
app.use("/users", userRoutes);

//--Mongodb connection-----
const connectDB=async()=>{
    try{
        await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/orderflow_users", {
        });
        console.log("Mongodb connected-user service");
    } catch(error){
        console.error("mongodb connection failure:" ,error.message);
        process.exit(1);

    }
};
//root heath check

app.get("/", (req, res)=>{
    res.json({
        service:"Orderflow user service",
        status:"running",
        timestamp:new Date().toISOString(),
    });
})
app.use((req, res)=>{
    res.status(404).json({
        success:false,
        message:`Route ${req.originalUrl} not found`,
    });
});
connectDB().then(()=>{
    app.listen(port, ()=>{
        console.log(`user service running at ${3001} port`);
    })
})