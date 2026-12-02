/* =========================================================
   Dipanshu Yawalkar — Portfolio interactions
   Vanilla JavaScript only. No dependencies or API calls.
   ========================================================= */

(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile navigation: expose the links with a real button state for assistive tech.
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  const closeMenu = () => {
    if (!menuToggle || !navLinks) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    navLinks.classList.remove("is-open");
  };

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
      navLinks.classList.toggle("is-open", !isExpanded);
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        const wasOpen = menuToggle.getAttribute("aria-expanded") === "true";
        closeMenu();
        if (wasOpen) menuToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      const clickedInsideMenu = navLinks.contains(event.target) || menuToggle.contains(event.target);
      if (!clickedInsideMenu) closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 780) closeMenu();
    });
  }

  // Reveal elements as they enter the viewport. Content remains visible if IO is unavailable.
  const revealItems = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  // Update the active navigation link based on the section currently in view.
  const sections = document.querySelectorAll("main section[id]");
  const sectionLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  if ("IntersectionObserver" in window && sections.length && sectionLinks.length) {
    const activeObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const currentId = entry.target.id;
        sectionLinks.forEach((link) => {
          const isActive = link.getAttribute("href") === `#${currentId}`;
          link.classList.toggle("is-active", isActive);
          if (isActive) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-25% 0px -60% 0px", threshold: 0 });

    sections.forEach((section) => activeObserver.observe(section));
  }

  // Architecture explainer: a selected node updates the concise description below the flow.
  const architectureContent = {
    query: {
      title: "User query",
      description: "Receives a recruitment-domain question or an application-status request from the user."
    },
    api: {
      title: "FastAPI",
      description: "Accepts the request through the API layer and coordinates the application workflow. The project also exposes document-ingestion and WebSocket chat routes."
    },
    retrieval: {
      title: "Retrieval Agent",
      description: "Searches the HR knowledge base for relevant policy and process information, then passes grounded context into the workflow."
    },
    chroma: {
      title: "ChromaDB",
      description: "Stores embedded knowledge chunks for semantic retrieval. The project compared fixed-size and sentence-based chunking strategies."
    },
    lookup: {
      title: "Lookup Agent",
      description: "Owns the application-status lookup tool. Keeping the tool scoped to this agent follows the project's least-autonomy design."
    },
    composer: {
      title: "Composer Agent",
      description: "Combines the retrieved context and available lookup result into a user-facing response without owning additional tools."
    },
    validation: {
      title: "Pydantic validation",
      description: "Checks the response against a defined schema so the application receives structured, predictable output."
    },
    final: {
      title: "Final response",
      description: "Returns the composed answer to the user, with safety controls and request logging applied in the API workflow."
    }
  };

  const architectureNodes = document.querySelectorAll("[data-architecture]");
  const architectureTitle = document.getElementById("architecture-title");
  const architectureDescription = document.getElementById("architecture-description");

  architectureNodes.forEach((node) => {
    node.addEventListener("click", () => {
      const content = architectureContent[node.dataset.architecture];
      if (!content || !architectureTitle || !architectureDescription) return;

      architectureNodes.forEach((candidate) => {
        const selected = candidate === node;
        candidate.classList.toggle("is-selected", selected);
        candidate.setAttribute("aria-pressed", String(selected));
      });

      architectureTitle.textContent = content.title;
      architectureDescription.textContent = content.description;
    });
  });

  // Copy-to-clipboard control with a fallback for browsers without Clipboard API access.
  const copyButton = document.querySelector("[data-copy-email]");
  const feedback = document.querySelector("[data-copy-feedback]");
  const emailLink = document.getElementById("contact-email");

  const fallbackCopy = (text) => {
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = text;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "absolute";
    temporaryInput.style.left = "-9999px";
    document.body.appendChild(temporaryInput);
    temporaryInput.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    temporaryInput.remove();
    return copied;
  };

  if (copyButton && emailLink && feedback) {
    copyButton.addEventListener("click", async () => {
      const email = emailLink.textContent.trim();
      let copied = false;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          copied = true;
        } else {
          copied = fallbackCopy(email);
        }
      } catch (error) {
        copied = fallbackCopy(email);
      }

      feedback.textContent = copied ? "Email address copied to clipboard." : "Copy was unavailable. Please select the email address manually.";
      copyButton.textContent = copied ? "Copied" : "Copy again";
      copyButton.setAttribute("aria-label", copied ? "Email address copied" : "Try copying email address again");

      window.setTimeout(() => {
        copyButton.textContent = "Copy";
        copyButton.setAttribute("aria-label", "Copy email address");
      }, 2600);
    });
  }

  // Keep the copyright year current without requiring edits each January.
  const yearElement = document.querySelector("[data-current-year]");
  if (yearElement) yearElement.textContent = String(new Date().getFullYear());
})();
