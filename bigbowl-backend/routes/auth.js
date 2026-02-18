const express = require("express");
const router = express.Router();
const pool = require("../db");
const jwt = require("jsonwebtoken");

// Generate OTP
function generateOTP() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

// SEND OTP
router.post("/send-otp", async (req, res) => {
  const { phone } = req.body;

  const otp = generateOTP();
  const expiry = new Date(Date.now() + 5 * 60 * 1000);

  try {
    await pool.query(
      `INSERT INTO users (phone, otp, otp_expiry)
       VALUES ($1, $2, $3)
       ON CONFLICT (phone)
       DO UPDATE SET otp=$2, otp_expiry=$3`,
      [phone, otp, expiry]
    );

    console.log("OTP:", otp); // For testing

    res.json({ message: "OTP sent successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// VERIFY OTP
router.post("/verify-otp", async (req, res) => {
  const { phone, otp } = req.body;

  try {
    const user = await pool.query(
      "SELECT * FROM users WHERE phone=$1",
      [phone]
    );

    if (!user.rows.length)
      return res.status(400).json({ message: "User not found" });

    const dbUser = user.rows[0];

    if (dbUser.otp !== otp)
      return res.status(400).json({ message: "Invalid OTP" });

    if (new Date() > dbUser.otp_expiry)
      return res.status(400).json({ message: "OTP expired" });

    await pool.query(
      "UPDATE users SET is_verified=true WHERE phone=$1",
      [phone]
    );

    const token = jwt.sign(
      { id: dbUser.id },
      "secretkey",
      { expiresIn: "7d" }
    );

    res.json({ message: "Login successful", token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
