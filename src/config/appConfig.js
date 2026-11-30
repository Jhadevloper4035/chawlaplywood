const path = require("path");
require("dotenv").config();

const rootDir = path.join(__dirname, "..", "..");
const readPoolSize = (name, fallback, minimum) => {
  const value = process.env[name];

  if (value === undefined || value === "") {
    return fallback;
  }

  if (!/^\d+$/.test(value)) {
    throw new Error(`${name} must be a whole number`);
  }

  const size = Number(value);
  if (!Number.isSafeInteger(size) || size < minimum) {
    throw new Error(`${name} must be at least ${minimum}`);
  }

  return size;
};

const mongoMaxPoolSize = readPoolSize("MONGODB_MAX_POOL_SIZE", 10, 1);
const mongoMinPoolSize = readPoolSize("MONGODB_MIN_POOL_SIZE", 0, 0);

if (mongoMinPoolSize > mongoMaxPoolSize) {
  throw new Error("MONGODB_MIN_POOL_SIZE cannot exceed MONGODB_MAX_POOL_SIZE");
}

module.exports = {
  env: process.env.NODE_ENV || "development",
  port: process.env.PORT || 3000,
  mongoUri: process.env.MONGODB_URI,
  mongoMaxPoolSize,
  mongoMinPoolSize,
  siteName: "Chawla Plywood",
  siteUrl: process.env.SITE_URL || "http://localhost:3000",
  paths: {
    public: path.join(rootDir, "public"),
    views: path.join(__dirname, "..", "views"),
  },
};
