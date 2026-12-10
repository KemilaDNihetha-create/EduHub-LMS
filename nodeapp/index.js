require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');


// Import routers
const userRouter = require('./routers/userRouter');
const courseRouter = require('./routers/courseRouter');
const enrollmentRouter = require('./routers/enrollmentRouter');
const materialRouter = require('./routers/materialRouter');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

 const PORT = process.env.BACKEND_PORT || 8080;


// Setup MongoDB (Memory Server or .env)
async function connectDB() {
  let mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/eduhub";

  // If .env fails (undefined), start the Memory Server you just installed
  if (!mongoUri || mongoUri === "undefined") {
    console.log("⚠️  .env variables not found. Starting Memory Server...");
    // const mongoServer = await MongoMemoryServer.create();
    // mongoUri = mongoServer.getUri();
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB successfully at:', mongoUri);
    
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
}

connectDB();

// Routes
app.use('/api/users', userRouter);
app.use('/api/courses', courseRouter);
app.use('/api/enrollments', enrollmentRouter);
app.use('/api/materials', materialRouter);

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});