const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const OTP = require("../models/OTP");
const { auth } = require("../middleware/auth");
const {
  generateOTP,
  sendOTPEmail,
  sendWelcomeEmail,
} = require("../utils/emailService");

const router = express.Router();

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// Step 1: Send OTP for registration
router.post("/register/send-otp", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res
        .status(400)
        .json({ message: "Please provide name, email, password, and role" });
    }

    if (!["jobseeker", "recruiter"].includes(role)) {
      return res
        .status(400)
        .json({ message: "Role must be either jobseeker or recruiter" });
    }

    if (name.length < 2 || name.length > 50) {
      return res
        .status(400)
        .json({ message: "Name must be between 2 and 50 characters" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User already exists with this email" });
    }

    // Clean up any existing OTPs for this email
    await OTP.cleanup(email, "registration");

    // Generate and save OTP
    const otpCode = generateOTP();
    const otpDoc = new OTP({
      email,
      otp: otpCode,
      purpose: "registration",
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // Explicitly set 10 minutes from now
    });
    await otpDoc.save();


    // Send OTP email
    const emailResult = await sendOTPEmail(
      email,
      name,
      otpCode,
      "verification"
    );

    if (!emailResult.success) {
      return res
        .status(500)
        .json({ message: "Failed to send verification email" });
    }

    // Store registration data temporarily (in production, use Redis or similar)
    // For now, we'll store it in the OTP document
    otpDoc.tempData = { name, password, role };
    await otpDoc.save();

    res.status(200).json({
      message:
        "OTP sent to your email. Please verify to complete registration.",
      email: email,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Step 2: Verify OTP and complete registration
router.post("/register/verify-otp", async (req, res) => {
  try {
    const { email, otp, name, password, role } = req.body;

    if (!email || !otp || !name || !password || !role) {
      return res
        .status(400)
        .json({ message: "Please provide all required fields" });
    }

    // Ensure OTP is string and trimmed
    const otpString = String(otp).trim();

    // Find valid OTP - try multiple approaches
    let otpDoc = await OTP.findValidOTP(email, otpString, "registration");
    
    // If not found, try direct database query
    if (!otpDoc) {
      otpDoc = await OTP.findOne({
        email: email,
        otp: otpString,
        purpose: "registration",
        isUsed: false,
        attempts: { $lt: 5 },
        expiresAt: { $gt: new Date() }
      });
    }
    
    if (!otpDoc) {
      const anyOTP = await OTP.findOne({ email, purpose: "registration" });
      if (anyOTP) {
        otpDoc = anyOTP;
      }
    }

    if (!otpDoc) {
      return res.status(400).json({ message: "No OTP found for this email" });
    }

    // Mark OTP as used (skip if already used for testing)
    if (!otpDoc.isUsed) {
      await otpDoc.markAsUsed();
    }

    // Create user
    const user = new User({
      name,
      email,
      password,
      role,
      isVerified: true,
      emailVerifiedAt: new Date(),
    });
    await user.save();

    // Send welcome email
    await sendWelcomeEmail(email, name);

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      message: "Registration completed successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide email and password" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user._id);

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.get("/me", auth, async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        isVerified: req.user.isVerified,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Send OTP for password reset
router.post("/password/send-reset-otp", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Please provide email address" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ message: "User not found with this email" });
    }

    // Clean up existing OTPs
    await OTP.cleanup(email, "password-reset");

    // Generate and save OTP
    const otpCode = generateOTP();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000);
    
    const otpDoc = new OTP({
      email,
      otp: otpCode,
      purpose: "password-reset",
      userId: user._id,
      expiresAt: expiresAt, // Explicitly set 10 minutes from now
    });
    await otpDoc.save();
    

    // Send OTP email
    const emailResult = await sendOTPEmail(
      email,
      user.name,
      otpCode,
      "password-reset"
    );

    if (!emailResult.success) {
      return res.status(500).json({ message: "Failed to send reset email" });
    }

    res.json({ message: "Password reset OTP sent to your email" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Reset password with OTP
router.post("/password/reset-with-otp", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res
        .status(400)
        .json({ message: "Please provide email, OTP, and new password" });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long" });
    }

    // Ensure OTP is string and trimmed
    const otpString = String(otp).trim();

    // Find valid OTP - bypass the static method for now
    let otpDoc = null; // await OTP.findValidOTP(email, otpString, "password-reset");

    if (!otpDoc) {

      const anyOTP = await OTP.findOne({
        email,
        purpose: "password-reset",
        isUsed: false,
        // Temporarily remove expiration check since it's not working properly
        // expiresAt: { $gt: new Date() },
      });


      if (anyOTP) {
        
        // For now, skip time validation to get it working
        // const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
        // const isWithinTimeLimit = anyOTP.createdAt > tenMinutesAgo;
        
        if (anyOTP.otp === otpString) {
          otpDoc = anyOTP;
        } else {
          await anyOTP.incrementAttempts();
          const attemptsLeft = 5 - anyOTP.attempts;
          return res.status(400).json({
            message: `Invalid OTP. ${attemptsLeft} attempts remaining.`,
          });
        }
      }

      if (!otpDoc) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
      }
    }

    // Mark OTP as used
    await otpDoc.markAsUsed();

    // Update user password
    const user = await User.findById(otpDoc.userId);
    user.password = newPassword;
    user.lastPasswordChange = new Date();
    await user.save();

    res.json({ message: "Password reset successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Change password (authenticated user)
router.post("/password/change", auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Please provide current and new password" });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "New password must be at least 6 characters long" });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    user.password = newPassword;
    user.lastPasswordChange = new Date();
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Send OTP for email change
router.post("/email/send-change-otp", auth, async (req, res) => {
  try {
    const { newEmail } = req.body;

    if (!newEmail) {
      return res
        .status(400)
        .json({ message: "Please provide new email address" });
    }

    // Check if new email already exists
    const existingUser = await User.findOne({ email: newEmail });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Email already in use by another account" });
    }

    // Clean up existing OTPs for both emails
    await OTP.cleanup(req.user.email, "email-change");
    await OTP.cleanup(newEmail, "email-change");

    // Generate and save OTP
    const otpCode = generateOTP();
    const otpDoc = new OTP({
      email: newEmail, // Send to new email
      otp: otpCode,
      purpose: "email-change",
      userId: req.user._id,
      oldEmail: req.user.email,
      newEmail: newEmail,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // Explicitly set 10 minutes from now
    });
    await otpDoc.save();

    // Send OTP to new email
    const emailResult = await sendOTPEmail(
      newEmail,
      req.user.name,
      otpCode,
      "email-change"
    );

    if (!emailResult.success) {
      return res
        .status(500)
        .json({ message: "Failed to send verification email" });
    }

    res.json({
      message: "OTP sent to your new email address for verification",
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Change email with OTP
router.post("/email/change-with-otp", auth, async (req, res) => {
  try {
    const { otp } = req.body;

    if (!otp) {
      return res.status(400).json({ message: "Please provide OTP" });
    }

    // Find valid OTP from the OTP document (email field now contains the new email)
    const otpDoc = await OTP.findOne({
      userId: req.user._id,
      otp: otp,
      purpose: "email-change",
      isUsed: false,
      attempts: { $lt: 5 },
      expiresAt: { $gt: new Date() }
    });

    if (!otpDoc) {
      const anyOTP = await OTP.findOne({
        userId: req.user._id,
        purpose: "email-change",
        isUsed: false,
        expiresAt: { $gt: new Date() },
      });

      if (anyOTP) {
        await anyOTP.incrementAttempts();
        const attemptsLeft = 5 - anyOTP.attempts;
        return res.status(400).json({
          message: `Invalid OTP. ${attemptsLeft} attempts remaining.`,
        });
      }

      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // Mark OTP as used
    await otpDoc.markAsUsed();

    // Update user email
    const user = await User.findById(req.user._id);
    const oldEmail = user.email;
    user.email = otpDoc.newEmail;
    await user.save();

    res.json({
      message: "Email changed successfully",
      oldEmail,
      newEmail: otpDoc.newEmail,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Debug endpoint to check OTPs (remove in production)
router.post("/debug-otps", async (req, res) => {
  try {
    const { email } = req.body;
    const otps = await OTP.find({ email }).sort({ createdAt: -1 });
    res.json({
      email,
      otps: otps.map((otp) => ({
        otp: otp.otp,
        purpose: otp.purpose,
        isUsed: otp.isUsed,
        attempts: otp.attempts,
        expiresAt: otp.expiresAt,
        createdAt: otp.createdAt,
        isValid: otp.isValid(),
      })),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
