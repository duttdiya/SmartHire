
const express = require("express");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const router = express.Router();

// Verify logged-in student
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

// Get student's notifications
router.get("/my", verifyStudent, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.user_id]
    );

    res.json({
      success: true,
      notifications: result.rows,
    });
  } catch (error) {
    console.error("Fetch notifications error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to fetch notifications",
    });
  }
});

// Mark a notification as read
router.put("/:notificationId/read", verifyStudent, async (req, res) => {
  try {
    const { notificationId } = req.params;

    if (!/^\d+$/.test(notificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID",
      });
    }

    const result = await pool.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE notification_id = $1 AND user_id = $2
       RETURNING *`,
      [notificationId, req.user.user_id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    res.json({
      success: true,
      message: "Notification marked as read",
      notification: result.rows[0],
    });
  } catch (error) {
    console.error("Update notification error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to update notification",
    });
  }
});
// MARK ALL NOTIFICATIONS AS READ
router.put("/read-all", verifyStudent, async (req, res) => {
  try {
    await pool.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE user_id = $1 AND is_read = FALSE`,
      [req.user.user_id]
    );

    res.json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (error) {
    console.error("Mark all notifications as read error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});
// DELETE ONE NOTIFICATION
router.delete("/:notificationId", verifyStudent, async (req, res) => {
  try {
    const { notificationId } = req.params;

    if (!/^\d+$/.test(notificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID",
      });
    }

    const result = await pool.query(
      `DELETE FROM notifications
       WHERE notification_id = $1
       AND user_id = $2
       RETURNING notification_id`,
      [notificationId, req.user.user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    res.json({
      success: true,
      message: "Notification deleted successfully",
    });
  } catch (error) {
    console.error("Delete notification error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});


// DELETE ALL NOTIFICATIONS
router.delete("/clear-all", verifyStudent, async (req, res) => {
  try {
    await pool.query(
      `DELETE FROM notifications
       WHERE user_id = $1`,
      [req.user.user_id]
    );

    res.json({
      success: true,
      message: "All notifications deleted successfully",
    });
  } catch (error) {
    console.error("Clear notifications error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});
module.exports = router;
