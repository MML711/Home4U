// An error with the status code and message the client should see.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// MongoDB ids are 24 hexadecimal characters. Anything else would make Prisma
// throw (a 500), but it's the request that's wrong: a 400.
export function checkId(value, label = "id") {
  if (typeof value !== "string" || !/^[a-f\d]{24}$/i.test(value)) {
    throw new HttpError(400, `Invalid ${label}`);
  }
  return value;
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
