# Disha Poojary — Personal Portfolio

A responsive personal portfolio built for the Thiranex internship Task 1. It uses HTML, CSS, and JavaScript for the website, Node.js and Express for the server, and PostgreSQL to store project and contact data.

## Features

- Responsive portfolio sections for About, Skills, Projects, and Contact
- Project cards loaded from PostgreSQL
- Contact form messages saved to PostgreSQL
- Mobile navigation menu
- Dark navy, black, and blue styling

## Run locally

1. Install Node.js and PostgreSQL.
2. Create a PostgreSQL database named `portfolio`.
3. In SQL Shell, connect to `portfolio` and run the schema file:

   ```text
   \i 'C:/path/to/task1-portfolio/schema.sql'
   ```

4. Copy `.env.example` to `.env` and add your local PostgreSQL password to `PGPASSWORD` in `.env`. Leave `DATABASE_URL` blank for local development.
5. In this folder, install dependencies and start the server:

   ```powershell
   npm install
   npm.cmd start
   ```

6. Open [http://localhost:3000](http://localhost:3000).

The `.env` file contains a local database password and is excluded from Git. Do not commit it.

## Deployment

The website files are in `public/` so Vercel can serve them, while `server.js` handles the API routes. To deploy the full-stack app, connect this repository to Vercel and set `DATABASE_URL` to a secure connection string from a hosted PostgreSQL provider. Run `schema.sql` against that hosted database before testing the live site. Keep the connection string in Vercel's Environment Variables; never commit it to Git.

## API routes

- `GET /api/health` — reports whether PostgreSQL is connected
- `GET /api/projects` — returns the project cards
- `POST /api/contact` — saves a contact message
