const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const router = express.Router();

// REGISTER
router.post("/register", async (req, res) => {
  const {
  name,
  email,
  password,
  role,
  college_id,
  university_id,
  branch,
  cgpa,
  graduation_year,
  skills,
  company_name,
} = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({
      message: "Please fill all required fields",
    });
  }

  if (!["student", "company"].includes(role)) {
    return res.status(400).json({
      message: "Invalid registration role",
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      message: "Password must contain at least 6 characters",
    });
  }
if (role === "student" && !college_id) {
  return res.status(400).json({
    message: "College is required",
  });
}
 if (role === "student" && !university_id) {
  return res.status(400).json({
    message: "University ID is required",
  });
}

  if (role === "company" && !company_name) {
    return res.status(400).json({
      message: "Company name is required",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existingUser = await client.query(
      "SELECT user_id FROM users WHERE email = $1",
      [email],
    );

    if (existingUser.rows.length > 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const userResult = await client.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING user_id, name, email, role`,
      [name, email, passwordHash, role],
    );

    const user = userResult.rows[0];

    if (role === "student") {
  await client.query(
    `INSERT INTO students
    (user_id, college_id, university_id, branch, cgpa, graduation_year, skills)
    VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      user.user_id,
      college_id,
      university_id,
      branch,
      cgpa,
      graduation_year,
      skills,
    ],
  );
}

    if (role === "company") {
      await client.query(
        `INSERT INTO companies (user_id, company_name)
         VALUES ($1, $2)`,
        [user.user_id, company_name],
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Registration successful",
      user,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Registration error:", error.message);

    res.status(500).json({
      message: "Registration failed",
    });
  } finally {
    client.release();
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        user_id: user.user_id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    res.status(500).json({
      message: "Login failed",
    });
  }
});
router.get("/profile", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication token required",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const result = await pool.query(
      `SELECT
        u.user_id,
        u.name,
        u.email,
        u.role,
        s.university_id,
        s.branch,
        s.cgpa,
        s.graduation_year,
        s.skills,
        s.resume_url,
        c.college_name
       FROM users u
       LEFT JOIN students s ON u.user_id = s.user_id
       LEFT JOIN colleges c ON s.college_id = c.college_id
       WHERE u.user_id = $1`,
      [decoded.user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      success: true,
      profile: result.rows[0],
    });

  } catch (error) {
    res.status(401).json({
      message: "Invalid or expired token",
    });
  }
});

// UPDATE STUDENT PROFILE
router.put("/profile", async (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication token required",
    });
  }

  let client;

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can update their profile",
      });
    }

    const {
      name,
      email,
      university_id,
      branch,
      cgpa,
      graduation_year,
      skills,
    } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !university_id?.trim() ||
      !branch?.trim() ||
      cgpa === "" ||
      cgpa === undefined ||
      graduation_year === "" ||
      graduation_year === undefined ||
      !Array.isArray(skills)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    if (
      !Number.isFinite(Number(cgpa)) ||
      Number(cgpa) < 0 ||
      Number(cgpa) > 10 ||
      !Number.isInteger(Number(graduation_year))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid CGPA or graduation year",
      });
    }

    const normalizedSkills = skills
      .map((skill) => String(skill).trim())
      .filter(Boolean);

    client = await pool.connect();

    await client.query("BEGIN");

    await client.query(
      `UPDATE users
       SET name = $1, email = $2
       WHERE user_id = $3`,
      [name.trim(), email.trim().toLowerCase(), decoded.user_id]
    );

    const result = await client.query(
      `UPDATE students
       SET university_id = $1,
           branch = $2,
           cgpa = $3,
           graduation_year = $4,
           skills = $5
       WHERE user_id = $6
       RETURNING user_id`,
      [
        university_id.trim(),
        branch.trim(),
        Number(cgpa),
        Number(graduation_year),
        normalizedSkills,
        decoded.user_id,
      ]
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    await client.query("COMMIT");
const io = req.app.get("io");

if (io) {
  io.emit("jobs_changed", {
    action: "profile_updated",
  });
}
    res.json({
      success: true,
      message: "Profile updated successfully!",
    });

  } catch (error) {
    if (client) {
      await client.query("ROLLBACK");
    }

    console.error("Update profile error:", error.message);

    res.status(error.code === "23505" ? 409 : 500).json({
      success: false,
      message:
        error.code === "23505"
          ? "Email or University ID already exists"
          : "Unable to update profile",
    });

  } finally {
    if (client) client.release();
  }
});

module.exports = router;
