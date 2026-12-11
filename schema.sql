CREATE TABLE IF NOT EXISTS portfolio_projects (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(120) NOT NULL,
  description VARCHAR(600) NOT NULL,
  tech_stack VARCHAR(255) NOT NULL,
  project_url TEXT NULL,
  display_order SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(254) NOT NULL,
  message VARCHAR(2000) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO portfolio_projects
  (slug, title, description, tech_stack, project_url, display_order)
VALUES
  (
    'personal-portfolio',
    'Personal Portfolio Website',
    'A responsive website about me, my skills, and my projects, built as part of my Thiranex internship.',
    'HTML, CSS, JavaScript, Node.js, Express, PostgreSQL',
    NULL,
    1
  )
ON CONFLICT (slug) DO NOTHING;
