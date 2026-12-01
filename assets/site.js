/* Progressive enhancement only. All portfolio content works without JavaScript. */
(() => {
  "use strict";

  const sectionLinks = [...document.querySelectorAll('.section-nav a[href^="#"]')];
  const sections = sectionLinks.map(link => document.querySelector(link.getAttribute("href"))).filter(Boolean);
  let scrollScheduled = false;

  const updateNavigation = () => {
    scrollScheduled = false;
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 150) current = section;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 20) {
      current = sections.at(-1);
    }
    for (const link of sectionLinks) {
      if (current && link.hash === `#${current.id}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  };
  window.addEventListener("scroll", () => {
    if (!scrollScheduled) {
      scrollScheduled = true;
      window.requestAnimationFrame(updateNavigation);
    }
  }, { passive: true });
  window.addEventListener("resize", updateNavigation, { passive: true });
  updateNavigation();

  const copyButton = document.querySelector("[data-copy-email]");
  const copyStatus = document.querySelector(".copy-status");
  if (copyButton && copyStatus && navigator.clipboard && window.isSecureContext) {
    copyButton.hidden = false;
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(copyButton.dataset.copyEmail);
        copyStatus.textContent = "Email address copied.";
      } catch {
        copyStatus.textContent = "Copy is unavailable here. You can select the email address above.";
      }
    });
  }

})();
