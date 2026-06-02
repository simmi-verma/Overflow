const express=require("express");
const mongoose=require("mongoose")
const app=express();
const port=3001;


const authRoutes=require("./routes/auth");
const userRoutes=require("./routes/users");

app.use("/auth", authRoutes);
app.use("/users", userRoues);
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