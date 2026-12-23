
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const router = express.Router();

// Authentication middleware
const verifyStudent = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// Create upload folder
const uploadDir = path.join(__dirname, "../uploads/resumes");
fs.mkdirSync(uploadDir, { recursive: true });

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `resume-${req.user.user_id}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

// File validation
const fileFilter = (req, file, cb) => {
  const isPDF =
    file.mimetype === "application/pdf" &&
    path.extname(file.originalname).toLowerCase() === ".pdf";

  if (isPDF) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF resumes are allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Upload resume
router.post(
  "/upload",
  verifyStudent,
  upload.single("resume"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please select a PDF resume",
        });
      }

      const result = await pool.query(
        `UPDATE students
         SET resume_url = $1
         WHERE user_id = $2
         RETURNING student_id`,
        [
          `/uploads/resumes/${req.file.filename}`,
          req.user.user_id,
        ]
      );

      if (result.rowCount === 0) {
        fs.unlinkSync(req.file.path);
        return res.status(404).json({
          success: false,
          message: "Student profile not found",
        });
      }

      res.json({
        success: true,
        message: "Resume uploaded successfully",
        resume_url: `/uploads/resumes/${req.file.filename}`,
      });
    } catch (error) {
      console.error("Resume upload error:", error.message);
      res.status(500).json({
        success: false,
        message: "Resume upload failed",
      });
    }
  }
);

module.exports = router;
