export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly details?: any;

  constructor(
    message: string,
    statusCode: number,
    isOperational = true,
    details?: any
  ) {
    super(message);

    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.details = details;

    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

// Not Found Error
export class NotFound extends AppError {
  constructor(message = "Resources not found") {
    super(message, 404);
  }
}
// Validation Error (Comes from zod, use-hook-form etc)
export class ValidationError extends AppError {
  constructor(message = "Invalid request data") {
    super(message, 404);
  }
}

// Authentication Error
export class AuthError extends AppError {
  constructor(message: string) {
    super(message, 401);
  }
}

// Forbidden Error (For insuficient Permissions)
export class ForbiddenError extends AppError {
  constructor(message = "Forbidden Access") {
    super(message, 403);
  }
}

// Database Error (For MongoDB/Postgres etc)
export class DatabaseError extends AppError {
  constructor(message = "Forbidden Access", details: any) {
    super(message, 500, true, details);
  }
}

// Rate Limiting Error (If user exceed rate limit)
export class RateLimitError extends AppError {
  constructor(message = "Too many request. Please try again later") {
    super(message, 429);
  }
}
