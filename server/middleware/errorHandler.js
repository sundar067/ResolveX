function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
}

function errorHandler(err, req, res, next) {
  let status = err.status >= 400 && err.status < 500 ? err.status : (res.statusCode >= 400 ? res.statusCode : 500);
  let message = err.message || "Something went wrong.";

  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((item) => item.message).join(", ");
  }
  if (err.code === 11000) {
    status = 409;
    message = "An account with this email already exists.";
  }
  if (err.name === "CastError") {
    status = 400;
    message = "The requested record is invalid.";
  }

  if (err.name === "VersionError") {
    status = 409;
    message = "This complaint changed while you were editing. Refresh and try again.";
  }
  if (status >= 500) message = "Something went wrong. Please try again.";

  if (status >= 500 && process.env.NODE_ENV !== "production") {
    console.error(err);
  }
  res.status(status).json({ message });
}

module.exports = { notFound, errorHandler };
