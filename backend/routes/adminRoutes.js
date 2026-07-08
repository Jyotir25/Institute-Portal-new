const express = require("express");
const router = express.Router();

const {
    getAllUsers,
    updateUserStatus,
    adminUpdateUser,
    adminDeleteUser
} = require("../controllers/adminController");

// Get All Users
router.get("/users", getAllUsers);

// Approve / Reject / Pending User
router.put("/users/:id/status", updateUserStatus);

// Update User
router.put("/users/:id", adminUpdateUser);

// Delete User
router.delete("/users/:id", adminDeleteUser);

module.exports = router;
