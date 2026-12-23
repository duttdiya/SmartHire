
const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// GET ALL JOBS
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        j.job_id,
        j.job_title,
        j.description,
        j.min_cgpa,
        j.eligible_branches,
        j.graduation_year,
        j.required_skills,
        j.salary,
        j.location,
        j.created_at,
        c.company_name
      FROM jobs j
      JOIN companies c ON j.company_id = c.company_id
      ORDER BY j.created_at DESC
    `);

    res.json({
      success: true,
      jobs: result.rows,
    });
  } catch (error) {
    console.error("Fetch jobs error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch jobs",
    });
  }
});

module.exports = router;
