// Whatever goes wrong, the front end gets { "error": "..." }.

// Throw this anywhere to stop and send an error to the front end.
export class ApiError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export function notFound(req, res) {
  res.status(404).json({ error: "Not found" });
}

// Express knows this is the error handler because it has four parameters.
export function handleError(error, req, res, next) {
  if (error instanceof ApiError) {
    return res.status(error.code).json({ error: error.message });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Send the data as JSON" });
  }
  // PostgreSQL codes starting with 22 mean it refused a value,
  // for example an id that is too big to be a real id.
  if (typeof error.code === "string" && /^22\w{3}$/.test(error.code)) {
    return res.status(400).json({ error: "Invalid value" });
  }
  // The details go to the server log, never to the browser.
  console.error(error);
  res.status(500).json({ error: "Server problem" });
}
