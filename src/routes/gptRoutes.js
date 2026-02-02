const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const { studentOnly } = require("../middleware/role");
const {
  getCourseRecommendations
} = require("../controllers/gptController");

router.post(
  "/recommend",
  auth,
  studentOnly,
  getCourseRecommendations
);

module.exports = router;
