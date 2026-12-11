require("dotenv").config();

const express = require("express");
const { Pool } = require("pg");
const path = require("path");

const app = express();
const port = Number(process.env.PORT || 3000);

const database = new Pool(
  process.env.DATABASE_URL
    ? {
        // Hosted PostgreSQL providers supply a secure connection URL.
        connectionString: process.env.DATABASE_URL,
        max: 5,
      }
    : {
        // Keep the existing local PostgreSQL configuration for development.
        host: process.env.PGHOST || "127.0.0.1",
        port: Number(process.env.PGPORT || 5432),
        user: process.env.PGUSER || "postgres",
        password: process.env.PGPASSWORD || "",
        database: process.env.PGDATABASE || "portfolio",
        max: 5,
      },
);

// Initialize the app's schema on demand. This lets a newly provisioned hosted
// database become ready without requiring a separate SQL console step.
let databaseInitialization;
function ensureDatabaseInitialized() {
  if (!databaseInitialization) {
    databaseInitialization = (async () => {
      await database.query(`
        CREATE TABLE IF NOT EXISTS portfolio_projects (
          id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          slug VARCHAR(120) NOT NULL UNIQUE,
          title VARCHAR(120) NOT NULL,
          description VARCHAR(600) NOT NULL,
          tech_stack VARCHAR(255) NOT NULL,
          project_url TEXT NULL,
          display_order SMALLINT NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);

      await database.query(`
        CREATE TABLE IF NOT EXISTS contact_messages (
          id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          email VARCHAR(254) NOT NULL,
          message VARCHAR(2000) NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);

      await database.query(
        `INSERT INTO portfolio_projects
          (slug, title, description, tech_stack, project_url, display_order)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (slug) DO NOTHING`,
        [
          "personal-portfolio",
          "Personal Portfolio Website",
          "A responsive website about me, my skills, and my projects, built as part of my Thiranex internship.",
          "HTML, CSS, JavaScript, Node.js, Express, PostgreSQL",
          null,
          1,
        ],
      );
    })().catch((error) => {
      databaseInitialization = undefined;
      throw error;
    });
  }

  return databaseInitialization;
}

app.use(express.json({ limit: "10kb" }));
// Vercel serves public/ files through its CDN. This also serves them locally.
app.use(express.static(path.join(__dirname, "public")));

// Return project cards from the PostgreSQL database.
app.get("/api/projects", async (_request, response) => {
  try {
    await ensureDatabaseInitialized();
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
    await ensureDatabaseInitialized();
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
    await ensureDatabaseInitialized();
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
});
