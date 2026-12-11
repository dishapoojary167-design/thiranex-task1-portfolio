require("dotenv").config();

const express = require("express");
const { Pool } = require("pg");
const fs = require("fs/promises");
const path = require("path");

const app = express();
const port = Number(process.env.PORT || 3000);
const homePagePath = path.resolve(__dirname, "index.html");

const database = new Pool({
  host: process.env.PGHOST || "127.0.0.1",
  port: Number(process.env.PGPORT || 5432),
  user: process.env.PGUSER || "postgres",
  password: process.env.PGPASSWORD || "",
  database: process.env.PGDATABASE || "portfolio",
  max: 10,
});

app.use(express.json({ limit: "10kb" }));

// Serve the three public website files without exposing project configuration.
async function sendWebsiteFile(response, fileName, contentType) {
  const filePath = path.resolve(__dirname, fileName);
  try {
    const fileContents = await fs.readFile(filePath, "utf8");
    response.type(contentType).send(fileContents);
  } catch (error) {
    console.error(`Could not read ${filePath}: ${error.code || error.message}`);
    response.status(500).send(`The server could not read ${fileName}. Check the server terminal.`);
  }
}

app.get("/", (_request, response) => {
  sendWebsiteFile(response, "index.html", "html");
});

app.get("/styles.css", (_request, response) => {
  sendWebsiteFile(response, "styles.css", "css");
});

app.get("/script.js", (_request, response) => {
  sendWebsiteFile(response, "script.js", "javascript");
});

// Return project cards from the PostgreSQL database.
app.get("/api/projects", async (_request, response) => {
  try {
    const { rows: projects } = await database.query(
      `SELECT id, title, description, tech_stack, project_url
       FROM portfolio_projects
       ORDER BY display_order, id`,
    );

    response.json(projects);
  } catch (error) {
    console.error("Could not load projects:", error.message);
    response.status(500).json({ message: "Projects are temporarily unavailable." });
  }
});

// Check that the API can reach PostgreSQL.
app.get("/api/health", async (_request, response) => {
  try {
    await database.query("SELECT 1");
    response.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Database health check failed:", error.message);
    response.status(503).json({ status: "error", database: "unavailable" });
  }
});

// Save a visitor's contact form message to PostgreSQL.
app.post("/api/contact", async (request, response) => {
  const { name, email, message } = request.body || {};

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof message !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !message.trim()
  ) {
    return response.status(400).json({ message: "Please complete all fields." });
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const cleanMessage = message.trim();

  if (cleanName.length > 100 || cleanEmail.length > 254 || cleanMessage.length > 2000) {
    return response.status(400).json({ message: "One or more fields are too long." });
  }

  try {
    await database.query(
      "INSERT INTO contact_messages (name, email, message) VALUES ($1, $2, $3)",
      [cleanName, cleanEmail, cleanMessage],
    );

    response.status(201).json({ message: "Thanks! Your message has been saved." });
  } catch (error) {
    console.error("Could not save contact message:", error.message);
    response.status(500).json({ message: "Your message could not be saved right now." });
  }
});

app.listen(port, () => {
  console.log(`Portfolio server is running at http://localhost:${port}`);
  console.log(`Home page file: ${homePagePath}`);
});
