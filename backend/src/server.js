import "dotenv/config";
import cors from "cors";
import express from "express";
// import { requireLogin } from "./auth.js";
import { handleError, notFound } from "./errors.js";
// import cars from "./routes/cars.js";
// import customers from "./routes/customers.js";
// import dashboard from "./routes/dashboard.js";
// import jobs from "./routes/jobs.js";
// import login from "./routes/login.js";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing in backend/.env");
if ((process.env.JWT_SECRET ?? "").length < 32) {
  throw new Error("JWT_SECRET in backend/.env needs at least 32 characters");
}

const app = express();

// A request goes through these from top to bottom.
app.use(cors()); // lets the front end call this API
app.use(express.json()); // turns the JSON that was sent into req.body

// app.use(login);
// app.use(requireLogin); // everything below this line needs a login
// app.use(customers);
// app.use(cars);
// app.use(jobs);
// app.use(dashboard);

app.use(notFound);
app.use(handleError);

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));