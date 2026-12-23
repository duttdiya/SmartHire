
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

// Apply for a job
router.post("/:jobId", verifyStudent, async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!/^\d+$/.test(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const studentResult = await pool.query(
      `SELECT student_id, branch, cgpa, graduation_year
       FROM students WHERE user_id = $1`,
      [req.user.user_id]
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    const student = studentResult.rows[0];

    const jobResult = await pool.query(
      "SELECT * FROM jobs WHERE job_id = $1",
      [jobId]
    );

    if (jobResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const job = jobResult.rows[0];

    const branches = (job.eligible_branches || []).map(
      branch => branch.trim().toLowerCase()
    );

    const cgpaEligible =
      Number(student.cgpa) >= Number(job.min_cgpa || 0);

    const branchEligible =
      branches.length === 0 ||
      branches.includes((student.branch || "").trim().toLowerCase());

    const yearEligible =
      !job.graduation_year ||
      Number(student.graduation_year) === Number(job.graduation_year);

    if (!cgpaEligible || !branchEligible || !yearEligible) {
      return res.status(403).json({
        success: false,
        message: "You are not eligible for this job.",
      });
    }

    const result = await pool.query(
      `INSERT INTO applications (student_id, job_id)
       VALUES ($1, $2)
       ON CONFLICT (student_id, job_id) DO NOTHING
       RETURNING *`,
      [student.student_id, job.job_id]
    );

    if (result.rowCount === 0) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job.",
      });
    }

    res.status(201).json({
      success: true,
      message: "Application submitted successfully!",
      application: result.rows[0],
    });

  } catch (error) {
    console.error("Application error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to submit application",
    });
  }
});

// Get student's applications
router.get("/my", verifyStudent, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         a.application_id,
         a.applied_date,
         a.status,
         j.job_id,
         j.job_title,
         j.salary,
         j.location,
         c.company_name
       FROM applications a
       JOIN students s ON a.student_id = s.student_id
       JOIN jobs j ON a.job_id = j.job_id
       JOIN companies c ON j.company_id = c.company_id
       WHERE s.user_id = $1
       ORDER BY a.applied_date DESC`,
      [req.user.user_id]
    );

    res.json({
      success: true,
      applications: result.rows,
    });
  } catch (error) {
    console.error("Fetch applications error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to fetch applications",
    });
  }
});

module.exports = router;
