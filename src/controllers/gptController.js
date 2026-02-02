const OpenAI = require("openai");
const Course = require("../models/Course");
const {
  incrementRequest,
  getRequestCount
} = require("../utils/gptUsage");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

exports.getCourseRecommendations = async (req, res) => {
  try {
    // Request limit check
    // if (getRequestCount() >= process.env.GPT_REQUEST_LIMIT) {
    //   return res.status(429).json({
    //     message: "GPT request limit reached"
    //   });
    // }

    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({
        message: "Prompt is required"
      });
    }

    // 1️⃣ Fetch available courses
    const courses = await Course.find()
      .select("title description")
      .lean();

    if (!courses.length) {
      return res.status(400).json({
        message: "No courses available for recommendation"
      });
    }

    // 2️⃣ Build course list for GPT
    const courseList = courses
      .map(c => `- ${c.title}: ${c.description}`)
      .join("\n");

    const gptPrompt = `
User goal:
${prompt}

Available courses:
${courseList}

Instructions:
Recommend the most suitable courses ONLY from the list above.
Return course titles as bullet points.
`;

    incrementRequest();

    // 3️⃣ Single GPT request
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content:
            "You are an educational advisor for an online learning platform."
        },
        {
          role: "user",
          content: gptPrompt
        }
      ],
      max_tokens: 150
    });

    // 4️⃣ Response
    res.json({
      userPrompt: prompt,
      recommendations: completion.choices[0].message.content,
      totalCoursesAvailable: courses.length,
      requestsUsed: getRequestCount()
    });
  } catch (error) {
    console.error("GPT RECOMMENDATION ERROR:", error);
    res.status(500).json({
      message: "GPT service error"
    });
  }
};
