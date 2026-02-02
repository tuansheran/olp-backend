const Course = require("../models/Course");

// CREATE course (Instructor only)
exports.createCourse = async (req, res) => {
  try {
    const { title, description, content } = req.body;

    const course = await Course.create({
      title,
      description,
      content,
      instructor: req.user.id
    });

    res.status(201).json(course);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET all courses (Public)
exports.getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find().populate(
      "instructor",
      "name email"
    );
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET single course
exports.getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate(
      "instructor",
      "name email"
    );

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json(course);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// UPDATE course (Instructor only)
exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Ensure instructor owns course
    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    course.title = req.body.title || course.title;
    course.description = req.body.description || course.description;
    course.content = req.body.content || course.content;

    await course.save();
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE course (Instructor only)
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await course.deleteOne();
    res.json({ message: "Course deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


// ENROLL in course (Student only)
exports.enrollInCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Prevent duplicate enrollment
    if (course.enrolledStudents.includes(req.user.id)) {
      return res.status(400).json({ message: "Already enrolled" });
    }

    course.enrolledStudents.push(req.user.id);
    await course.save();

    res.json({ message: "Enrollment successful" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getMyCourses = async (req, res) => {
  try {
    const { id, role } = req.user;

    let courses;

    if (role === "instructor") {
      // Instructor → courses they created
      courses = await Course.find({ instructor: id });
    } 
    else if (role === "student") {
      // Student → courses they enrolled in
      courses = await Course.find({
        enrolledStudents: id
      });
    } 
    else {
      return res.status(403).json({
        message: "Invalid role"
      });
    }

    res.json(courses);
  } catch (error) {
    res.status(500).json({
      message: "Server error"
    });
  }
};

exports.getEnrolledStudents = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("enrolledStudents", "name email")
      .populate("instructor", "_id");

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Only the instructor who owns this course can see students
    if (course.instructor._id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    res.json({
      courseId: course._id,
      title: course.title,
      students: course.enrolledStudents
    });
  } catch (error) {
    console.error("GET ENROLLED STUDENTS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};
