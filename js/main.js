const loader = document.querySelector("#page-loader");
const sections = Array.from(document.querySelectorAll("main section[id]"));
const navLinks = Array.from(document.querySelectorAll('body > header nav a[href^="#"]:not(.brand)'));
const navToggle = document.querySelector(".nav-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");
const projectGalleries = Array.from(document.querySelectorAll(".project-gallery"));
const projectLightbox = document.querySelector("#project-image-lightbox");
const projectLightboxImage = document.querySelector("#project-lightbox-image");
const projectLightboxCaption = document.querySelector("#project-lightbox-caption");
const projectLightboxClose = document.querySelector(".lightbox-close");
const projectLightboxPrevious = document.querySelector(".lightbox-previous");
const projectLightboxNext = document.querySelector(".lightbox-next");
const revealTargets = Array.from(document.querySelectorAll(
  "#inicio > .hero-copy, #inicio > .hero-art, " +
  "#proyectos > .eyebrow, #proyectos > h2, #proyectos > article, " +
  "#sobre-mi .about-copy, #sobre-mi .profile-card, #sobre-mi .strength-group, " +
  "#experiencia > h2, #experiencia .timeline-item, " +
  "#habilidades > .eyebrow, #habilidades > h2, #habilidades > .stack-intro, #habilidades .stack-group, " +
  "#contacto > *"
));
const contactForm = document.querySelector(".contact-form");
const contactFormStatus = document.querySelector("#contact-form-status");
const typedName = document.querySelector("#typed-name");
const experienceTimeline = document.querySelector(".experience-timeline");
const experienceTimelineProgress = document.querySelector(".experience-timeline-progress");
const startedAt = performance.now();
let loaderDismissalScheduled = false;
let experienceTimelineUpdateScheduled = false;

if (
  projectLightbox instanceof HTMLDialogElement &&
  projectLightboxImage instanceof HTMLImageElement &&
  projectLightboxCaption instanceof HTMLElement &&
  projectLightboxClose instanceof HTMLButtonElement &&
  projectLightboxPrevious instanceof HTMLButtonElement &&
  projectLightboxNext instanceof HTMLButtonElement &&
  projectGalleries.length > 0
) {
  let activeProjectImageIndex = 0;
  let activeProjectGalleryLinks = [];

  function showProjectImage(index) {
    activeProjectImageIndex = (index + activeProjectGalleryLinks.length) % activeProjectGalleryLinks.length;
    const link = activeProjectGalleryLinks[activeProjectImageIndex];
    const image = link.querySelector("img");
    const caption = link.querySelector("span");

    if (!(image instanceof HTMLImageElement) || !(caption instanceof HTMLElement)) {
      throw new Error("Project gallery items must include an image and a caption.");
    }

    projectLightboxImage.src = link.href;
    projectLightboxImage.alt = image.alt;
    projectLightboxCaption.textContent = caption.textContent.trim();
  }

  projectGalleries.forEach((gallery) => {
    const galleryLinks = Array.from(gallery.querySelectorAll("a"));

    galleryLinks.forEach((link, index) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        activeProjectGalleryLinks = galleryLinks;
        showProjectImage(index);
        projectLightbox.showModal();
      });
    });
  });

  projectLightboxClose.addEventListener("click", () => projectLightbox.close());
  projectLightboxPrevious.addEventListener("click", () => {
    showProjectImage(activeProjectImageIndex - 1);
  });
  projectLightboxNext.addEventListener("click", () => {
    showProjectImage(activeProjectImageIndex + 1);
  });
  projectLightbox.addEventListener("click", (event) => {
    if (event.target === projectLightbox) {
      projectLightbox.close();
    }
  });
  projectLightbox.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      projectLightbox.close();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      showProjectImage(activeProjectImageIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showProjectImage(activeProjectImageIndex + 1);
    }
  });
}

if (navToggle instanceof HTMLButtonElement && primaryNavigation instanceof HTMLElement) {
  const headerNavigation = navToggle.closest("nav");

  function closeMobileNavigation() {
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menú de navegación");
    primaryNavigation.classList.remove("is-open");
  }

  navToggle.addEventListener("click", () => {
    const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isExpanded));
    navToggle.setAttribute("aria-label", isExpanded ? "Abrir menú de navegación" : "Cerrar menú de navegación");
    primaryNavigation.classList.toggle("is-open", !isExpanded);
  });

  primaryNavigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileNavigation);
  });

  document.addEventListener("click", (event) => {
    if (event.target instanceof Node && headerNavigation && !headerNavigation.contains(event.target)) {
      closeMobileNavigation();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
      closeMobileNavigation();
      navToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) {
      closeMobileNavigation();
    }
  });
}

function updateExperienceTimelineProgress() {
  if (!(experienceTimeline instanceof HTMLElement) || !(experienceTimelineProgress instanceof HTMLElement)) {
    return;
  }

  const timelineBounds = experienceTimeline.getBoundingClientRect();
  const lineStart = 31;
  const lineLength = Math.max(0, timelineBounds.height - lineStart * 2);
  const scrollMarker = window.innerHeight * 0.35;
  const progress = Math.max(0, Math.min(lineLength, scrollMarker - timelineBounds.top - lineStart));

  experienceTimelineProgress.style.height = `${progress}px`;
}

function scheduleExperienceTimelineUpdate() {
  if (experienceTimelineUpdateScheduled) {
    return;
  }

  experienceTimelineUpdateScheduled = true;
  window.requestAnimationFrame(() => {
    experienceTimelineUpdateScheduled = false;
    updateExperienceTimelineProgress();
  });
}

if (experienceTimeline instanceof HTMLElement && experienceTimelineProgress instanceof HTMLElement) {
  updateExperienceTimelineProgress();
  window.addEventListener("scroll", scheduleExperienceTimelineUpdate, { passive: true });
  window.addEventListener("resize", scheduleExperienceTimelineUpdate);
  window.addEventListener("load", scheduleExperienceTimelineUpdate, { once: true });
}

if (typedName instanceof HTMLElement) {
  const name = "Kevyn";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (prefersReducedMotion.matches) {
    typedName.textContent = name;
  } else {
    let characterCount = 0;
    let isDeleting = false;

    typedName.textContent = "";

    function animateName() {
      characterCount += isDeleting ? -1 : 1;
      typedName.textContent = name.slice(0, characterCount);

      let delay = isDeleting ? 95 : 175;
      if (characterCount === name.length) {
        isDeleting = true;
        delay = 1400;
      } else if (characterCount === 0) {
        isDeleting = false;
        delay = 450;
      }

      window.setTimeout(animateName, delay);
    }

    window.setTimeout(animateName, 400);
  }
}

function setActiveLink(sectionId) {
  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${sectionId}`;
    link.classList.toggle("is-active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function dismissLoader() {
  if (!loader || loaderDismissalScheduled) {
    return;
  }

  loaderDismissalScheduled = true;
  const remainingTime = Math.max(0, 900 - (performance.now() - startedAt));

  window.setTimeout(() => {
    loader.classList.add("is-hidden");
    window.setTimeout(() => loader.remove(), 700);
  }, remainingTime);
}

if (contactForm instanceof HTMLFormElement && contactFormStatus instanceof HTMLElement) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = contactForm.querySelector('button[type="submit"]');
    if (!(submitButton instanceof HTMLButtonElement) || submitButton.disabled) {
      return;
    }

    submitButton.disabled = true;
    contactForm.setAttribute("aria-busy", "true");
    contactFormStatus.hidden = false;
    contactFormStatus.className = "form-status is-pending";
    contactFormStatus.textContent = "Enviando tu mensaje a Formspree...";

    try {
      const response = await fetch(contactForm.action, {
        method: contactForm.method,
        body: new FormData(contactForm),
        headers: { Accept: "application/json" }
      });

      if (!response.ok) {
        console.error(`Formspree rejected the submission with HTTP ${response.status}.`);
        contactFormStatus.className = "form-status is-error";
        contactFormStatus.textContent = `no se pudo enviar tu mensaje (error ${response.status}). Tus datos siguen aquí; puedes intentarlo de nuevo.`;
        return;
      }

      contactForm.reset();
      contactFormStatus.className = "form-status is-success";
      contactFormStatus.textContent = "¡Mensaje enviado!  Se recibió correctamente. Gracias por escribirme.";
    } catch (error) {
      console.error("Could not send the contact form to Formspree.", error);
      contactFormStatus.className = "form-status is-error";
      contactFormStatus.textContent = "No se pudo conectar con el Servidor. Verifica tu conexión e inténtalo de nuevo; tus datos siguen aquí.";
    } finally {
      contactForm.setAttribute("aria-busy", "false");
      submitButton.disabled = false;
    }
  });
}

setActiveLink("inicio");
window.addEventListener("load", dismissLoader, { once: true });
window.setTimeout(dismissLoader, 3200);

if (document.readyState === "complete") {
  dismissLoader();
}

if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("has-reveal");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.06, rootMargin: "0px 0px -8% 0px" });

  const activeSectionObserver = new IntersectionObserver((entries) => {
    const visibleSections = entries
      .filter((entry) => entry.isIntersecting)
      .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top);

    if (visibleSections.length > 0) {
      setActiveLink(visibleSections[0].target.id);
    }
  }, { threshold: 0, rootMargin: "-34% 0px -56% 0px" });

  const revealOrderBySection = new Map();
  revealTargets.forEach((target) => {
    const section = target.closest("section");
    const revealOrder = revealOrderBySection.get(section) || 0;
    revealOrderBySection.set(section, revealOrder + 1);
    target.style.setProperty("--reveal-delay", `${Math.min(revealOrder * 100, 300)}ms`);
    target.classList.add("reveal");
    revealObserver.observe(target);
  });

  sections.forEach((section) => {
    activeSectionObserver.observe(section);
  });
} else {
  window.addEventListener("scroll", () => {
    const activeSection = sections.find((section) => {
      const bounds = section.getBoundingClientRect();
      return bounds.top <= window.innerHeight * 0.4 && bounds.bottom > window.innerHeight * 0.4;
    });

    if (activeSection) {
      setActiveLink(activeSection.id);
    }
  }, { passive: true });
}
