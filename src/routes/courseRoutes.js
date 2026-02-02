const express = require("express");
const router = express.Router();

const {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  enrollInCourse,
  getMyCourses,
  getEnrolledStudents
} = require("../controllers/courseController");

const auth = require("../middleware/auth");
const {
  instructorOnly,
  studentOnly
} = require("../middleware/role");

// Public
router.get("/", getAllCourses);
router.get("/my", auth, getMyCourses);
router.get("/:id", getCourseById);


// Instructor only
router.post("/", auth, instructorOnly, createCourse);
router.put("/:id", auth, instructorOnly, updateCourse);
router.delete("/:id", auth, instructorOnly, deleteCourse);
router.get("/:id/students", auth, instructorOnly, getEnrolledStudents);

// Student only
router.post("/:id/enroll", auth, studentOnly, enrollInCourse);

module.exports = router;


