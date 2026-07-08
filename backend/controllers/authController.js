const db = require("../config/db");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

// Legacy Password Verification for compatibility with FastAPI
function verifyLegacyPassword(password, hashedPassword) {
    if (!hashedPassword) return false;
    if (!hashedPassword.includes(':')) {
        // Legacy plain-text password fallback
        return password === hashedPassword;
    }
    try {
        const [saltHex, hashHex] = hashedPassword.split(':');
        const salt = Buffer.from(saltHex, 'hex');
        const hash = crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256');
        return hash.toString('hex') === hashHex;
    } catch (e) {
        return false;
    } 
}

const ADMIN_EMAIL = "admin@institute.com";
const ADMIN_PASSWORD = "Mayuresh@25";

// Password Validation
function validatePassword(password) {
    const regex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;
    return regex.test(password);
}

// =========================
// Signup
// =========================
const signup = async (req, res) => {
    try {
        const {
            full_name,
            mobile,
            dob,
            email,
            gender,
            course,
            address,
            password,
        } = req.body;

        const emailLower = email.trim().toLowerCase();

        db.query(
            "SELECT * FROM users WHERE email = ?",
            [emailLower],
            async (err, result) => {
                if (err)
                    return res.status(500).json({
                        success: false,
                        message: err.message,
                    });

                if (result.length > 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Email already registered",
                    });
                }

                if (!validatePassword(password)) {
                    return res.status(400).json({
                        success: false,
                        message:
                            "Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character.",
                    });
                }

                const hashedPassword = await bcrypt.hash(password, 10);

                const sql = `
                    INSERT INTO users
                    (full_name,mobile,dob,email,gender,course,address,password,status)
                    VALUES (?,?,?,?,?,?,?,?,?)
                `;

                db.query(
                    sql,
                    [
                        full_name,
                        mobile,
                        dob,
                        emailLower,
                        gender,
                        course,
                        address,
                        hashedPassword,
                        "pending",
                    ],
                    (err) => {
                        if (err)
                            return res.status(500).json({
                                success: false,
                                message: err.message,
                            });

                        return res.status(201).json({
                            success: true,
                            message: "User Registered Successfully",
                        });
                    }
                );
            }
        );
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// =========================
// Login
// =========================
const login = (req, res) => {
    try {
        const { email, password } = req.body;

        const emailLower = email.trim().toLowerCase();

        // Admin Login
        if (
            emailLower === ADMIN_EMAIL.toLowerCase() &&
            password === ADMIN_PASSWORD
        ) {
            return res.json({
                success: true,
                message: "Admin Login Successfully",
                role: "admin",
                user: {
                    email: ADMIN_EMAIL,
                    full_name: "Mayuresh Bhagat",
                    role: "admin",
                },
            });
        }

        db.query(
            "SELECT * FROM users WHERE email=?",
            [emailLower],
            async (err, result) => {
                if (err)
                    return res.status(500).json({
                        success: false,
                        message: err.message,
                    });

                if (result.length === 0) {
                    return res.json({
                        success: false,
                        message: "Invalid Email or Password",
                    });
                }

                const user = result[0];

                let match = false;
                try {
                    if (user.password && (user.password.startsWith("$2b$") || user.password.startsWith("$2a$"))) {
                        match = await bcrypt.compare(password, user.password);
                    } else {
                        match = verifyLegacyPassword(password, user.password);
                    }
                } catch (bcryptErr) {
                    match = verifyLegacyPassword(password, user.password);
                }

                if (!match) {
                    return res.json({
                        success: false,
                        message: "Invalid Email or Password",
                    });
                }

                if (user.status === "pending") {
                    return res.json({
                        success: false,
                        status: "pending",
                        message:
                            "Your registration is pending approval by the administrator.",
                    });
                }

                if (user.status === "rejected") {
                    return res.json({
                        success: false,
                        status: "rejected",
                        message:
                            "Your registration has been rejected by the administrator.",
                    });
                }

                return res.json({
                    success: true,
                    role: "user",
                    message: "Login Successfully",
                    user: {
                        id: user.id,
                        full_name: user.full_name,
                        mobile: user.mobile,
                        dob: user.dob,
                        email: user.email,
                        gender: user.gender,
                        course: user.course,
                        address: user.address,
                        status: user.status,
                    },
                });
            }
        );
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// =========================
// Get User
// =========================
const getUser = (req, res) => {
    const id = req.params.id;

    db.query(
        "SELECT * FROM users WHERE id=?",
        [id],
        (err, result) => {
            if (err)
                return res.status(500).json({
                    success: false,
                    message: err.message,
                });

            if (result.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "User not found",
                });
            }

            res.json(result[0]);
        }
    );
};

// =========================
// Update User
// =========================
const updateUser = (req, res) => {
    const id = req.params.id;

    const {
        full_name,
        mobile,
        dob,
        email,
        gender,
        course,
        address,
    } = req.body;

    const sql = `
        UPDATE users
        SET full_name=?,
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
            email,
            gender,
            course,
            address,
            id,
        ],
        (err) => {
            if (err)
                return res.status(500).json({
                    success: false,
                    message: err.message,
                });

            res.json({
                success: true,
                message: "Profile updated successfully",
            });
        }
    );
};

// =========================
// Delete User
// =========================
const deleteUser = (req, res) => {
    const id = req.params.id;

    db.query(
        "DELETE FROM users WHERE id=?",
        [id],
        (err) => {
            if (err)
                return res.status(500).json({
                    success: false,
                    message: err.message,
                });

            res.json({
                success: true,
                message: "Account deleted successfully",
            });
        }
    );
};

module.exports = {
    signup,
    login,
    getUser,
    updateUser,
    deleteUser,
};