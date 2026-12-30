export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  // Mongo duplicate key error
  if (err?.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    if (fields.includes("email")) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    if (fields.includes("nameLower")) {
      return res.status(409).json({ message: "A category with this name already exists." });
    }
    return res.status(409).json({ message: "Duplicate record already exists." });
  }

  // Mongoose validation errors
  if (err?.name === "ValidationError") {
    const firstMessage = Object.values(err.errors)[0]?.message || "Validation failed.";
    return res.status(400).json({ message: firstMessage });
  }

  // Mongoose invalid ObjectId
  if (err?.name === "CastError") {
    return res.status(400).json({ message: "Invalid identifier format." });
  }

  const statusCode = err?.statusCode || 500;
  if (statusCode >= 500) {
    console.error("Server error:", err);
  }

  res.status(statusCode).json({
    message: statusCode >= 500 ? "Internal server error." : err.message,
  });
}
