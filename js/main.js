const loader = document.querySelector("#page-loader");
const sections = Array.from(document.querySelectorAll("main section[id]"));
const navLinks = Array.from(document.querySelectorAll('nav a[href^="#"]:not(.brand)'));
const startedAt = performance.now();
let loaderDismissalScheduled = false;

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
  }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });

  const activeSectionObserver = new IntersectionObserver((entries) => {
    const visibleSections = entries
      .filter((entry) => entry.isIntersecting)
      .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top);

    if (visibleSections.length > 0) {
      setActiveLink(visibleSections[0].target.id);
    }
  }, { threshold: 0, rootMargin: "-34% 0px -56% 0px" });

  sections.forEach((section) => {
    section.classList.add("reveal");
    revealObserver.observe(section);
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
