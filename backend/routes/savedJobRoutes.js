
const express = require("express");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const router = express.Router();

// Verify student
const verifyStudent = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    const decoded = jwt.verify(
      authHeader.split(" ")[1],
      process.env.JWT_SECRET
    );

    if (decoded.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Student access only",
      });
    }

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// Get saved jobs
router.get("/my", verifyStudent, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT sj.saved_job_id, sj.saved_at,
              j.*, c.company_name
       FROM saved_jobs sj
       JOIN students s ON sj.student_id = s.student_id
       JOIN jobs j ON sj.job_id = j.job_id
       JOIN companies c ON j.company_id = c.company_id
       WHERE s.user_id = $1
       ORDER BY sj.saved_at DESC`,
      [req.user.user_id]
    );

    res.json({
      success: true,
      savedJobs: result.rows,
    });
  } catch (error) {
    console.error("Get saved jobs error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to fetch saved jobs",
    });
  }
});

// Save a job
router.post("/:jobId", verifyStudent, async (req, res) => {
  try {
    const result = await pool.query(
      `INSERT INTO saved_jobs (student_id, job_id)
       SELECT student_id, $2
       FROM students
       WHERE user_id = $1
       ON CONFLICT (student_id, job_id) DO NOTHING
       RETURNING *`,
      [req.user.user_id, req.params.jobId]
    );

    res.json({
      success: true,
      message: result.rowCount
        ? "Job bookmarked successfully"
        : "Job already bookmarked",
    });
  } catch (error) {
    console.error("Save job error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to bookmark job",
    });
  }
});

// Remove saved job
router.delete("/:jobId", verifyStudent, async (req, res) => {
  try {
    await pool.query(
      `DELETE FROM saved_jobs
       WHERE job_id = $1
       AND student_id = (
         SELECT student_id FROM students WHERE user_id = $2
       )`,
      [req.params.jobId, req.user.user_id]
    );

    res.json({
      success: true,
      message: "Bookmark removed",
    });
  } catch (error) {
    console.error("Remove bookmark error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to remove bookmark",
    });
  }
});

module.exports = router;
