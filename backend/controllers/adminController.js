const db = require("../config/db");

// ===============================
// Get All Users
// ===============================
const getAllUsers = (req, res) => {
    const sql = `
        SELECT
            id,
            full_name,
            mobile,
            dob,
            email,
            gender,
            course,
            address,
            status
        FROM users
        ORDER BY id DESC
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        return res.status(200).json(result);
    });
};

// ===============================
// Approve / Reject / Pending User
// ===============================
const updateUserStatus = (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatus = ["approved", "rejected", "pending"];

    if (!allowedStatus.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid status"
        });
    }

    db.query(
        "SELECT * FROM users WHERE id = ?",
        [id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            if (result.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "User not found"
                });
            }

            db.query(
                "UPDATE users SET status=? WHERE id=?",
                [status, id],
                (err) => {
                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: err.message
                        });
                    }

                    return res.status(200).json({
                        success: true,
                        message: `User status updated to ${status} successfully`
                    });
                }
            );
        }
    );
};

// ===============================
// Admin Update User
// ===============================
const adminUpdateUser = (req, res) => {
    const { id } = req.params;

    const {
        full_name,
        mobile,
        dob,
        email,
        gender,
        course,
        address
    } = req.body;

    db.query(
        "SELECT * FROM users WHERE id=?",
        [id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            if (result.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "User not found"
                });
            }

            const sql = `
                UPDATE users
                SET
                    full_name=?,
                    mobile=?,
                    dob=?,
                    email=?,
                    gender=?,
                    course=?,
                    address=?
                WHERE id=?
            `;

            db.query(
                sql,
                [
                    full_name,
                    mobile,
                    dob,
                    email.toLowerCase(),
                    gender,
                    course,
                    address,
                    id
                ],
                (err) => {
                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: err.message
                        });
                    }

                    return res.status(200).json({
                        success: true,
                        message: "User updated successfully"
                    });
                }
            );
        }
    );
};

// ===============================
// Admin Delete User
// ===============================
const adminDeleteUser = (req, res) => {
    const { id } = req.params;

    db.query(
        "SELECT * FROM users WHERE id=?",
        [id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            if (result.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "User not found"
                });
            }

            db.query(
                "DELETE FROM users WHERE id=?",
                [id],
                (err) => {
                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: err.message
                        });
                    }

                    return res.status(200).json({
                        success: true,
                        message: "User deleted successfully"
                    });
                }
            );
        }
    );
};

module.exports = {
    getAllUsers,
    updateUserStatus,
    adminUpdateUser,
    adminDeleteUser
};