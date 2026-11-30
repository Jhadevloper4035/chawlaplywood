const assert = require("node:assert/strict");
const test = require("node:test");
const mongoose = require("mongoose");
const config = require("../../src/config/appConfig");
const connectDatabase = require("../../src/config/database");

test("database connection requires a MongoDB URI", async () => {
  await assert.rejects(connectDatabase(""), /MONGODB_URI must be set/);
});

test("database connection uses the configured connection options", async (t) => {
  const originalConnect = mongoose.connect;
  const originalConfig = {
    mongoMaxPoolSize: config.mongoMaxPoolSize,
    mongoMinPoolSize: config.mongoMinPoolSize,
    env: config.env,
  };
  let connectionOptions;

  t.after(() => {
    mongoose.connect = originalConnect;
    Object.assign(config, originalConfig);
  });

  Object.assign(config, {
    mongoMaxPoolSize: 12,
    mongoMinPoolSize: 3,
    env: "production",
  });
  mongoose.connect = async (_uri, options) => {
    connectionOptions = options;
  };

  await connectDatabase("mongodb://127.0.0.1:27017/chawla-plywood-test");

  assert.deepEqual(connectionOptions, {
    maxPoolSize: 12,
    minPoolSize: 3,
    maxIdleTimeMS: 30_000,
    serverSelectionTimeoutMS: 5_000,
    connectTimeoutMS: 10_000,
    socketTimeoutMS: 45_000,
    heartbeatFrequencyMS: 10_000,
    retryWrites: true,
    w: "majority",
    family: 4,
    autoIndex: false,
  });

  config.env = "development";
  await connectDatabase("mongodb://127.0.0.1:27017/chawla-plywood-test");
  assert.equal(connectionOptions.autoIndex, true);
});
