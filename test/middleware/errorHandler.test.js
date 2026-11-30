const assert = require("node:assert/strict");
const test = require("node:test");
const AppError = require("../../src/errors/AppError");
const { errorHandler, notFoundHandler } = require("../../src/middleware/errorHandler");

const createJsonResponse = () => {
  const response = {};
  response.status = (statusCode) => {
    response.statusCode = statusCode;
    return response;
  };
  response.json = (body) => { response.body = body; };
  return response;
};

test("unknown API routes reach the centralized 404 response", () => {
  let error;
  notFoundHandler({ accepts: () => false }, {}, (nextError) => { error = nextError; });

  const response = createJsonResponse();
  errorHandler(error, { accepts: () => false }, response);

  assert.equal(error.statusCode, 404);
  assert.equal(response.statusCode, 404);
  assert.deepEqual(response.body, { success: false, message: "Route not found", errors: undefined });
});

test("database and unexpected errors use safe client responses", () => {
  const castResponse = createJsonResponse();
  errorHandler({ name: "CastError" }, { accepts: () => false }, castResponse);
  assert.equal(castResponse.statusCode, 400);
  assert.equal(castResponse.body.message, "Invalid request data");

  const uploadResponse = createJsonResponse();
  errorHandler({ name: "MulterError", code: "LIMIT_FILE_SIZE" }, { accepts: () => false }, uploadResponse);
  assert.equal(uploadResponse.statusCode, 413);
  assert.equal(uploadResponse.body.message, "File must be 10 MB or smaller");

  const internalResponse = createJsonResponse();
  errorHandler(new Error("database password leaked"), { accepts: () => false }, internalResponse);
  assert.equal(internalResponse.statusCode, 500);
  assert.equal(internalResponse.body.message, "Internal server error");

  const validationResponse = createJsonResponse();
  errorHandler(new AppError("Validation failed", 422), { accepts: () => false }, validationResponse);
  assert.equal(validationResponse.statusCode, 422);
});
