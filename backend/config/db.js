const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Jyoti@2003",
    database: "institute_portal",
    port: 3306
});

db.connect((err) => {
    if (err) {
        console.error("❌ MySQL Connection Failed");
        console.error(err.message);
        process.exit(1);
    }

    console.log("✅ MySQL Connected Successfully");

    const createTableQuery = `
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            full_name VARCHAR(100),
            mobile VARCHAR(15),
            dob DATE,
            email VARCHAR(100),
            gender VARCHAR(10),
            course VARCHAR(100),
            address VARCHAR(255),
            password VARCHAR(255),
            status VARCHAR(20) DEFAULT 'pending'
        )
    `;

    db.query(createTableQuery, (err) => {
        if (err) {
            console.error("❌ Failed to create/verify users table:", err.message);
            return;
        }

        const checkStatusColumn = `
            SELECT COLUMN_NAME
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = 'institute_portal'
            AND TABLE_NAME = 'users'
            AND COLUMN_NAME = 'status'
        `;

        db.query(checkStatusColumn, (err, result) => {
            if (err) {
                console.log(err);
                return;
            }

            if (result.length === 0) {
                const addColumn = `
                    ALTER TABLE users
                    ADD COLUMN status VARCHAR(20) DEFAULT 'pending'
                `;

                db.query(addColumn, (err) => {
                    if (err) {
                        console.log(err);
                        return;
                    }

                    console.log("✅ Status column added successfully.");
                });
            }
        });
    });
});

module.exports = db;