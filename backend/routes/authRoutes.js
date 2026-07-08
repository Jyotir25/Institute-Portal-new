const express = require("express");
const router = express.Router();

const {
    signup,
    login,
    getUser,
    updateUser,
    deleteUser
} = require("../controllers/authController");

// Authentication
router.post("/signup", signup);
router.post("/login", login);

// User Profile
router.get("/users/:id", getUser);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

module.exports = router;