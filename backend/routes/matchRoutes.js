
const express = require("express");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const router = express.Router();

// Verify student login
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

// Get personalized job matches
router.get("/me", verifyStudent, async (req, res) => {
  try {
    const studentResult = await pool.query(
      `SELECT student_id, branch, cgpa, graduation_year, skills
       FROM students
       WHERE user_id = $1`,
      [req.user.user_id]
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    const student = studentResult.rows[0];
console.log("Updated student skills:", student.skills);
    const jobsResult = await pool.query(
      `SELECT j.*, c.company_name
       FROM jobs j
       JOIN companies c ON j.company_id = c.company_id
       ORDER BY j.created_at DESC`
    );

    const studentSkills = (student.skills || []).map(
      skill => skill.trim().toLowerCase()
    );

    const matches = [];

    for (const job of jobsResult.rows) {
      const requiredSkills = (job.required_skills || []).map(
        skill => skill.trim().toLowerCase()
      );

      const matchedSkills = requiredSkills.filter(
        skill => studentSkills.includes(skill)
      );

      const missingSkills = requiredSkills.filter(
        skill => !studentSkills.includes(skill)
      );

      const matchPercentage = requiredSkills.length === 0
        ? 100
        : Math.round(
            (matchedSkills.length / requiredSkills.length) * 100
          );

      const reasons = [];

      const cgpaEligible =
        Number(student.cgpa) >= Number(job.min_cgpa || 0);

      const branches = (job.eligible_branches || []).map(
        branch => branch.trim().toLowerCase()
      );

      const branchEligible =
        branches.length === 0 ||
        branches.includes((student.branch || "").trim().toLowerCase());

      const yearEligible =
        !job.graduation_year ||
        Number(student.graduation_year) === Number(job.graduation_year);

      if (!cgpaEligible) reasons.push("Minimum CGPA requirement not met");
      if (!branchEligible) reasons.push("Branch is not eligible");
      if (!yearEligible) reasons.push("Graduation year does not match");

      const isEligible =
        cgpaEligible && branchEligible && yearEligible;

      await pool.query(
        `INSERT INTO match_results
         (student_id, job_id, match_percentage, matched_skills, missing_skills)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (student_id, job_id)
         DO UPDATE SET
           match_percentage = EXCLUDED.match_percentage,
           matched_skills = EXCLUDED.matched_skills,
           missing_skills = EXCLUDED.missing_skills`,
        [
          student.student_id,
          job.job_id,
          matchPercentage,
          matchedSkills,
          missingSkills,
        ]
      );

      matches.push({
        ...job,
        match_percentage: matchPercentage,
        matched_skills: matchedSkills,
        missing_skills: missingSkills,
        is_eligible: isEligible,
        eligibility_reasons: reasons,
      });
    }

    res.json({
      success: true,
      matches,
    });
  } catch (error) {
    console.error("Skill matching error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to calculate job matches",
    });
  }
});

module.exports = router;
