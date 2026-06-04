const express=require("express");
const {
  getMyProfile,
  updateMyProfile,
  getUserById,
  getAllUsers,
  deactivateUser,
  healthCheck,
} = require("../controllers/userControllers");
const {verifyToken , requireRole}=require("../middleware/auth");

const router=express.Router();
router.get("/health", healthCheck);

// ── Protected (any logged-in user) ───────────────────────
router.get("/me", verifyToken, getMyProfile);
router.put("/me", verifyToken, updateMyProfile);

// ── Admin Only ────────────────────────────────────────────
router.get("/", verifyToken, requireRole("admin"), getAllUsers);
router.get("/:id", verifyToken, requireRole("admin", "manager"), getUserById);
router.delete("/:id", verifyToken, requireRole("admin"), deactivateUser);


module.exports=router;