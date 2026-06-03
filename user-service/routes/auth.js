const express=require("express");
const router=express.Router();
const {register, login, logout}=require("../controllers/authControllers")
const {body}=require("express-validator")

const registerValidation=[
    body("name")
    .trim()
    .notEmpty().withMessage("Name is required")
    .isLength({min:2, max: 50}).withMessage("Name must be 2- 50 charachers"),
    body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email format")
    .normalizeEmail(),
    body("password")
      .notEmpty().withMessage("password is required")
      .isLength({min:8}).withMessage("password must be at least 6 characters")
      .matches(/\d/).withMessage(" password must contain at least one number"),
    body("phone")
    .optional()
    .matches(/^[0-9]{10}$/).withMessage("Phone must be 10 digits"),
]

const loginValidation=[
    body("email").trim().isEmail().withMessage("valid email required"),
    body("password").notEmpty().withMessage("password required"),
]
router.post("/register", registerValidation, register);
router.post("/login",loginValidation, login );
router.post("/logout" , logout);
module.exports=router;


module.export=router;