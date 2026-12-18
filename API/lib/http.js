// An error with the status code and message the client should see.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Sends an HttpError as it is. Anything else is unexpected: it's logged and
// the client gets a 500 with the fallback message.
export function sendError(res, err, fallback) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message });
  }
  // A unique index refused the write (two requests raced past our check).
  if (err?.code === "P2002") {
    return res.status(409).json({ message: "That already exists" });
  }
  console.log(err);
  res.status(500).json({ message: fallback });
}
