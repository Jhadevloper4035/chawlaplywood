const AppError = require("../errors/AppError");
const { buildSeo } = require("../config/seo");

const renderNotFound = (req, res) => {
  res.status(404).render("public/layouts/main", {
    seo: buildSeo({
      title: "Page Not Found | Chawla Plywood",
      description: "The requested page could not be found.",
      keywords: "Chawla Plywood",
      path: req.originalUrl,
      robots: "noindex, follow",
    }),
    view: "pages/404",
  });
};

const notFoundHandler = (req, res, next) => {
  if (req.accepts("html")) {
    return renderNotFound(req, res);
  }

  return next(new AppError("Route not found", 404));
};

const normalizeError = (error) => {
  if (error.isOperational) return error;

  if (error.name === "CastError") {
    return new AppError("Invalid request data", 400);
  }

  if (error.name === "ValidationError") {
    return new AppError("Validation failed", 422);
  }

  if (error.name === "MulterError") {
    if (error.code === "LIMIT_FILE_SIZE") {
      return new AppError("File must be 10 MB or smaller", 413);
    }

    return new AppError("Invalid upload", 400);
  }

  if (error.code === 11000) {
    return new AppError("A record with that value already exists", 409);
  }

  return new AppError("Internal server error");
};

const errorHandler = (error, req, res, next) => {
  const appError = normalizeError(error);

  if (req.accepts("html") && appError.statusCode === 404) {
    return renderNotFound(req, res);
  }

  return res.status(appError.statusCode).json({
    success: false,
    message: appError.message,
    errors: appError.details || undefined,
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
