const mongoose = require("mongoose");
const config = require("./appConfig");

const connectDatabase = async (mongoUri = config.mongoUri) => {
  if (!mongoUri) {
    throw new Error("MONGODB_URI must be set");
  }
  await mongoose.connect(mongoUri, {
    // Keep a bounded pool and release unused connections.
    maxPoolSize: config.mongoMaxPoolSize,
    minPoolSize: config.mongoMinPoolSize,
    maxIdleTimeMS: 30_000,
    // Fail requests promptly when MongoDB cannot be reached.
    serverSelectionTimeoutMS: 5_000,
    connectTimeoutMS: 10_000,
    socketTimeoutMS: 45_000,
    heartbeatFrequencyMS: 10_000,
    retryWrites: true,
    w: "majority",
    family: 4,
    autoIndex: config.env !== "production",
  });
  console.log("Database connected Successfully ");
};

module.exports = connectDatabase;
