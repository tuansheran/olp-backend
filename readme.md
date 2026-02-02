# Online Learning Backend

This is the backend server for the Online Learning Mobile App built with **MERN stack** (MongoDB, Express.js, Node.js).  
It supports **JWT authentication**, **role-based access**, **course management**, and **GPT-3 course recommendations**.

---

## **Setup Instructions**

```bash
git clone <your-repo-url>
cd backend

yarn install

MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-secret-key>
OPENAI_API_KEY=<your-openai-api-key>
GPT_REQUEST_LIMIT=250
PORT=5000

yarn dev
