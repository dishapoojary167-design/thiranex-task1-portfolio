// Find the mobile menu button and the list of navigation links.
const menuButton = document.querySelector(".menu-toggle");
const navigationLinks = document.querySelector(".navigation-links");

// Toggle the menu open or closed when the button is pressed.
menuButton.addEventListener("click", () => {
  const isOpen = navigationLinks.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", isOpen);
});

// Close the menu after someone chooses a section.
navigationLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navigationLinks.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

// Update the copyright year automatically.
document.querySelector("#year").textContent = new Date().getFullYear();

// Ask the portfolio server for the projects saved in PostgreSQL.
const projectList = document.querySelector("#project-list");

async function loadProjects() {
  try {
    const response = await fetch("/api/projects");
    if (!response.ok) throw new Error("Projects could not be loaded.");
    const projects = await response.json();

    projectList.replaceChildren();
    if (projects.length === 0) {
      projectList.textContent = "Projects will appear here soon.";
      return;
    }

    projects.forEach((project) => {
      const card = document.createElement("article");
      card.className = "project-card";

      const title = document.createElement("h3");
      title.textContent = project.title;
      const description = document.createElement("p");
      description.textContent = project.description;
      const stack = document.createElement("p");
      stack.className = "project-stack";
      stack.textContent = Array.isArray(project.tech_stack)
        ? project.tech_stack.join(" · ")
        : project.tech_stack;

      card.append(title, description, stack);
      if (project.project_url) {
        const link = document.createElement("a");
        link.href = project.project_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "View project";
        card.append(link);
      }
      projectList.append(card);
    });
  } catch (error) {
    projectList.textContent = "Projects are temporarily unavailable. Please try again later.";
    console.error(error);
  }
}

loadProjects();

// Send contact form details to the server, which stores them in PostgreSQL.
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  formStatus.textContent = "Sending…";

  const formData = new FormData(contactForm);
  const message = Object.fromEntries(formData.entries());

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Message could not be sent.");
    formStatus.textContent = result.message;
    contactForm.reset();
  } catch (error) {
    formStatus.textContent = error.message;
  }
});
