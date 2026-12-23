const express = require("express");
const pool = require("../config/db");
const authenticateToken = require("../middleware/authMiddleware");

const { generateOfferLetter } = require("../services/offerLetterService");
const { sendOfferEmail } = require("../services/emailService");
const router = express.Router();

router.post("/jobs", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        success: false,
        message: "Only company accounts can post jobs.",
      });
    }

    const {
      job_title,
      description,
      min_cgpa,
      eligible_branches,
      graduation_year,
      required_skills,
      salary,
      location,
    } = req.body;
    const normalizedSkills = Array.isArray(required_skills)
      ? required_skills
          .flatMap((skill) => String(skill).split(","))
          .map((skill) => skill.trim().toLowerCase())
          .filter(Boolean)
      : typeof required_skills === "string"
        ? required_skills
            .split(",")
            .map((skill) => skill.trim().toLowerCase())
            .filter(Boolean)
        : [];
    if (!job_title || !description) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    const companyResult = await pool.query(
      "SELECT company_id FROM companies WHERE user_id = $1",
      [req.user.user_id],
    );

    if (companyResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found.",
      });
    }

    const company_id = companyResult.rows[0].company_id;

    const result = await pool.query(
      `INSERT INTO jobs
      (company_id, job_title, description, min_cgpa,
       eligible_branches, graduation_year, required_skills,
       salary, location)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING *`,
      [
        company_id,
        job_title,
        description,
        min_cgpa || 0,
        eligible_branches || [],
        graduation_year,
        normalizedSkills,
        salary,
        location,
      ],
    );
const io = req.app.get("io");

io.emit("jobs_changed", {
  action: "added",
});
    res.status(201).json({
      success: true,
      message: "Job posted successfully!",
      job: result.rows[0],
    });
  } catch (error) {
    console.error("Job posting error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to post job.",
    });
  }
});
// GET COMPANY PROFILE
router.get("/profile", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        success: false,
        message: "Only company accounts can access this profile.",
      });
    }

    const result = await pool.query(
      `SELECT
         u.name,
         u.email,
         c.company_name
       FROM users u
       JOIN companies c ON u.user_id = c.user_id
       WHERE u.user_id = $1`,
      [req.user.user_id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found.",
      });
    }

    res.json({
      success: true,
      profile: result.rows[0],
    });
  } catch (error) {
    console.error("Company profile error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to fetch company profile.",
    });
  }
});

// GET JOBS POSTED BY LOGGED-IN COMPANY
router.get("/my-jobs", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        success: false,
        message: "Only company accounts can view their jobs.",
      });
    }

    const companyResult = await pool.query(
      "SELECT company_id FROM companies WHERE user_id = $1",
      [req.user.user_id],
    );

    if (companyResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found.",
      });
    }

    const company_id = companyResult.rows[0].company_id;

    const result = await pool.query(
      `SELECT *
       FROM jobs
       WHERE company_id = $1
       ORDER BY job_id DESC`,
      [company_id],
    );

    res.json({
      success: true,
      jobs: result.rows,
    });
  } catch (error) {
    console.error("Fetch company jobs error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch jobs.",
    });
  }
});

// UPDATE JOB
router.put("/jobs/:jobId", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        success: false,
        message: "Only companies can update jobs.",
      });
    }

    const { jobId } = req.params;

    const {
      job_title,
      description,
      min_cgpa,
      eligible_branches,
      graduation_year,
      required_skills,
      salary,
      location,
    } = req.body;

    const companyResult = await pool.query(
      "SELECT company_id FROM companies WHERE user_id = $1",
      [req.user.user_id]
    );

    if (companyResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found.",
      });
    }

    const companyId = companyResult.rows[0].company_id;

    const normalizedSkills = Array.isArray(required_skills)
      ? required_skills
          .flatMap((skill) => String(skill).split(","))
          .map((skill) => skill.trim().toLowerCase())
          .filter(Boolean)
      : typeof required_skills === "string"
        ? required_skills
            .split(",")
            .map((skill) => skill.trim().toLowerCase())
            .filter(Boolean)
        : [];

    const result = await pool.query(
      `UPDATE jobs
       SET job_title = $1,
           description = $2,
           min_cgpa = $3,
           eligible_branches = $4,
           graduation_year = $5,
           required_skills = $6,
           salary = $7,
           location = $8
       WHERE job_id = $9 AND company_id = $10
       RETURNING *`,
      [
        job_title,
        description,
        min_cgpa || 0,
        eligible_branches || [],
        graduation_year,
        normalizedSkills,
        salary,
        location,
        jobId,
        companyId,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job.",
      });
    }
const io = req.app.get("io");

io.emit("jobs_changed", {
  action: "updated",
});
    res.json({
      success: true,
      message: "Job updated successfully!",
      job: result.rows[0],
    });

  } catch (error) {
    console.error("Update job error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update job.",
    });
  }
});

// DELETE JOB

router.delete("/jobs/:jobId", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        success: false,
        message: "Only companies can delete jobs.",
      });
    }

    const companyResult = await pool.query(
      "SELECT company_id FROM companies WHERE user_id = $1",
      [req.user.user_id]
    );

    if (companyResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found.",
      });
    }

    const companyId = companyResult.rows[0].company_id;

    const result = await pool.query(
      `DELETE FROM jobs
       WHERE job_id = $1 AND company_id = $2
       RETURNING job_id`,
      [req.params.jobId, companyId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job.",
      });
    }

    // Notify student dashboards after successful deletion
    const io = req.app.get("io");

    io.emit("jobs_changed", {
      action: "deleted",
    });

    res.json({
      success: true,
      message: "Job deleted successfully!",
    });

  } catch (error) {
    console.error("Delete job error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to delete job.",
    });
  }
});



router.get("/jobs/:jobId/applicants", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        success: false,
        message: "Company access only",
      });
    }

    const { jobId } = req.params;

    if (!/^\d+$/.test(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    // Find the company belonging to the logged-in user
    const companyResult = await pool.query(
      "SELECT company_id FROM companies WHERE user_id = $1",
      [req.user.user_id],
    );

    if (companyResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found",
      });
    }

    const companyId = companyResult.rows[0].company_id;

    // Fetch applicants only for this company's job
    const result = await pool.query(
      `SELECT
        a.application_id,
        a.applied_date,
        a.status,
        u.name,
        u.email,
        s.student_id,
        s.university_id,
        s.branch,
        s.cgpa,
        s.graduation_year,
        s.skills,
        s.resume_url,
        col.college_name,
        j.job_title,
        j.required_skills
       FROM applications a
       JOIN students s ON a.student_id = s.student_id
       JOIN users u ON s.user_id = u.user_id
       LEFT JOIN colleges col ON s.college_id = col.college_id
       JOIN jobs j ON a.job_id = j.job_id
       WHERE j.job_id = $1 AND j.company_id = $2
       ORDER BY a.applied_date DESC`,
      [jobId, companyId],
    );

    // Calculate skill match percentage for each applicant
    const applicants = result.rows.map((student) => {
      const studentSkills = (student.skills || []).map((skill) =>
        skill.trim().toLowerCase(),
      );

      const requiredSkills = (student.required_skills || []).map((skill) =>
        skill.trim().toLowerCase(),
      );

      const matchedSkills = requiredSkills.filter((skill) =>
        studentSkills.includes(skill),
      );

      const missingSkills = requiredSkills.filter(
        (skill) => !studentSkills.includes(skill),
      );

      const matchPercentage =
        requiredSkills.length === 0
          ? 100
          : Math.round((matchedSkills.length / requiredSkills.length) * 100);

      return {
        ...student,
        match_percentage: matchPercentage,
        matched_skills: matchedSkills,
        missing_skills: missingSkills,
      };
    });

    // Show highest matching applicants first
    applicants.sort((a, b) => b.match_percentage - a.match_percentage);

    res.json({
      success: true,
      applicants,
    });
  } catch (error) {
    console.error("Fetch applicants error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch applicants",
    });
  }
});

// SEND OFFER LETTER TO SELECTED STUDENT
router.post(
  "/applications/:applicationId/send-offer",
  authenticateToken,
  async (req, res) => {
    try {
      if (req.user.role !== "company") {
        return res.status(403).json({
          success: false,
          message: "Company access only",
        });
      }

      const { applicationId } = req.params;
      const { designation, salary, joiningDate, message } = req.body;

      if (!/^\d+$/.test(applicationId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid application ID",
        });
      }

      if (!designation || !salary || !joiningDate) {
        return res.status(400).json({
          success: false,
          message: "Designation, salary and joining date are required.",
        });
      }

      // Verify application belongs to this company
      const result = await pool.query(
        `SELECT
           a.application_id,
           a.status,
           u.name AS student_name,
           u.email AS student_email,
           c.company_name,
           company_user.email AS company_email,
           j.job_title
         FROM applications a
         JOIN students s ON a.student_id = s.student_id
         JOIN users u ON s.user_id = u.user_id
         JOIN jobs j ON a.job_id = j.job_id
         JOIN companies c ON j.company_id = c.company_id
         JOIN users company_user ON c.user_id = company_user.user_id
         WHERE a.application_id = $1
           AND c.user_id = $2`,
        [applicationId, req.user.user_id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Application not found or access denied.",
        });
      }

      const student = result.rows[0];

      if (student.status === "Selected") {
        return res.status(400).json({
          success: false,
          message: "An offer has already been sent for this application.",
        });
      }

      // Generate PDF offer letter
      const pdfPath = await generateOfferLetter({
        companyName: student.company_name,
        studentName: student.student_name,
        designation,
        salary,
        joiningDate,
        message,
      });

      // Send PDF to student's registered email
      await sendOfferEmail(
        student.student_email,
        student.student_name,
        student.company_name,
        student.company_email,
        pdfPath
      );

      // Update application only after successful email sending
      const updateResult = await pool.query(
        `UPDATE applications
         SET status = 'Selected'
         WHERE application_id = $1
         RETURNING application_id, student_id, status`,
        [applicationId]
      );

      const application = updateResult.rows[0];

      // Save student notification
      const notificationResult = await pool.query(
        `INSERT INTO notifications (user_id, title, message, type)
         SELECT s.user_id, $1, $2, $3
         FROM students s
         WHERE s.student_id = $4
         RETURNING *`,
        [
          "Offer Letter Received! 🎉",
          `${student.company_name} has sent you an offer letter for ${designation}. Please check your email.`,
          "application_status",
          application.student_id,
        ]
      );

      // Real-time updates
      const io = req.app.get("io");

      if (io) {
        io.to(`student_${notificationResult.rows[0].user_id}`).emit(
          "application_status_updated",
          {
            application_id: application.application_id,
            status: "Selected",
          }
        );

        io.to(`student_${notificationResult.rows[0].user_id}`).emit(
          "new_notification",
          notificationResult.rows[0]
        );
      }

      res.json({
        success: true,
        message: "Offer letter generated and emailed successfully!",
        application,
      });

    } catch (error) {
      console.error("Send offer letter error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to send offer letter.",
      });
    }
  }
);

// Update applicant status (Accept / Reject)
router.put("/applications/:applicationId/status", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        success: false,
        message: "Company access only",
      });
    }

    const { applicationId } = req.params;
    const { status } = req.body;

    if (!/^\d+$/.test(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

if (status !== "Rejected") {
  return res.status(400).json({
    success: false,
    message: "To select a student, please send an official offer letter.",
  });
}

   
const result = await pool.query(
  `UPDATE applications a
   SET status = $1
   FROM jobs j, companies c
   WHERE a.application_id = $2
     AND a.job_id = j.job_id
     AND j.company_id = c.company_id
     AND c.user_id = $3
   RETURNING a.application_id, a.student_id, a.status`,
  [status, applicationId, req.user.user_id]
);


    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Application not found or access denied",
      });
    }

const updatedApplication = result.rows[0];

// Get student's user ID and job/company details
const studentResult = await pool.query(
  `SELECT
     s.user_id,
     j.job_title,
     c.company_name
   FROM applications a
   JOIN students s ON a.student_id = s.student_id
   JOIN jobs j ON a.job_id = j.job_id
   JOIN companies c ON j.company_id = c.company_id
   WHERE a.application_id = $1`,
  [updatedApplication.application_id]
);

const student = studentResult.rows[0];
console.log("Student details for notification:", student);
const title =
  updatedApplication.status === "Selected"
    ? "Application Selected! 🎉"
    : "Application Rejected";

const message =
  updatedApplication.status === "Selected"
    ? `Congratulations! ${student.company_name} has selected you for ${student.job_title}.`
    : `${student.company_name} has rejected your application for ${student.job_title}.`;

// Save notification in PostgreSQL
const notificationResult = await pool.query(
  `INSERT INTO notifications (user_id, title, message, type)
   VALUES ($1, $2, $3, $4)
   RETURNING *`,
  [
    student.user_id,
    title,
    message,
    "application_status",
  ]
);
console.log("Notification inserted:", notificationResult.rows[0]);
// Send real-time updates
const io = req.app.get("io");

if (io) {
  io.to(`student_${student.user_id}`).emit(
    "application_status_updated",
    {
      application_id: updatedApplication.application_id,
      status: updatedApplication.status,
    }
  );

  io.to(`student_${student.user_id}`).emit(
    "new_notification",
    notificationResult.rows[0]
  );
}

    res.json({
      success: true,
      message: `Application ${status.toLowerCase()} successfully`,
      application: result.rows[0],
    });

  } catch (error) {
console.error("Update application status error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to update application status",
    });
  }
});

module.exports = router;
