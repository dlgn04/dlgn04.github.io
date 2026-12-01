/* Original-image viewer. Image links remain usable without JavaScript. */
(() => {
  "use strict";

  if (!window.HTMLDialogElement || typeof HTMLDialogElement.prototype.showModal !== "function") return;
  if (!document.querySelector("a[data-evidence]")) return;

  const dialog = document.createElement("dialog");
  dialog.className = "evidence-viewer";
  dialog.setAttribute("aria-labelledby", "evidence-viewer-title");
  dialog.setAttribute("aria-describedby", "evidence-viewer-caption");
  dialog.innerHTML = `
    <div class="evidence-viewer__header">
      <h2 id="evidence-viewer-title"></h2>
      <button type="button" class="evidence-viewer__close" autofocus>Close</button>
    </div>
    <div class="evidence-viewer__toolbar">
      <button type="button" class="evidence-viewer__zoom" aria-controls="evidence-viewer-viewport">Actual size</button>
      <a class="evidence-viewer__original" target="_blank" rel="noopener">Open original</a>
      <span class="evidence-viewer__hint">Scroll to inspect at actual size.</span>
    </div>
    <div id="evidence-viewer-viewport" class="evidence-viewer__viewport" tabindex="0" role="region" aria-label="Enlarged image. At actual size, scroll or use the arrow keys to inspect the image.">
      <img class="evidence-viewer__image" alt="">
    </div>
    <div class="evidence-viewer__description">
      <p id="evidence-viewer-caption"></p>
      <p class="evidence-viewer__source"></p>
      <p class="evidence-viewer__status sr-only" role="status" aria-live="polite"></p>
    </div>`;
  document.body.append(dialog);

  const title = dialog.querySelector("h2");
  const closeButton = dialog.querySelector(".evidence-viewer__close");
  const zoomButton = dialog.querySelector(".evidence-viewer__zoom");
  const originalLink = dialog.querySelector(".evidence-viewer__original");
  const viewport = dialog.querySelector(".evidence-viewer__viewport");
  const image = dialog.querySelector(".evidence-viewer__image");
  const caption = dialog.querySelector("#evidence-viewer-caption");
  const source = dialog.querySelector(".evidence-viewer__source");
  const status = dialog.querySelector(".evidence-viewer__status");
  let opener = null;
  let previousOverflow = "";
  let previousGutter = "";

  const setActualSize = (actual) => {
    dialog.classList.toggle("is-actual-size", actual);
    zoomButton.textContent = actual ? "Fit image" : "Actual size";
    viewport.scrollTop = 0;
    viewport.scrollLeft = 0;
    status.textContent = actual
      ? "Showing the cropped image at actual size. Scroll or use the arrow keys in the image area to inspect it."
      : "Image fitted to the viewer.";
  };

  document.addEventListener("click", (event) => {
    const anchor = event.target instanceof Element ? event.target.closest("a[data-evidence]") : null;
    if (!anchor || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const originalImage = anchor.querySelector("img");
    if (!originalImage || !anchor.href) return;

    const figure = anchor.closest("figure");
    title.textContent = anchor.dataset.evidenceTitle || "Research evidence";
    image.alt = originalImage.alt;
    image.src = anchor.href;
    originalLink.href = anchor.dataset.originalSrc || anchor.href;
    caption.textContent = figure?.querySelector(".figure-caption")?.textContent.trim()
      || figure?.querySelector("figcaption")?.textContent.trim() || originalImage.alt;
    source.textContent = figure?.querySelector(".figure-source")?.textContent.trim() || "";
    source.hidden = !source.textContent;
    zoomButton.disabled = false;
    setActualSize(false);

    // If the browser cannot open a modal, preserve the anchor's normal action.
    try {
      dialog.showModal();
    } catch {
      return;
    }
    event.preventDefault();
    opener = anchor;
    previousOverflow = document.documentElement.style.overflow;
    previousGutter = document.documentElement.style.scrollbarGutter;
    document.documentElement.style.scrollbarGutter = "stable";
    document.documentElement.style.overflow = "hidden";
    closeButton.focus({ preventScroll: true });
  });

  closeButton.addEventListener("click", () => dialog.close());
  zoomButton.addEventListener("click", () => {
    setActualSize(!dialog.classList.contains("is-actual-size"));
  });

  image.addEventListener("error", () => {
    if (!dialog.open) return;
    zoomButton.disabled = true;
    status.textContent = "The image could not load. Use Open original to view the supplied file.";
    status.classList.remove("sr-only");
  });
  image.addEventListener("load", () => {
    status.classList.add("sr-only");
  });

  // Escape uses the dialog's native cancel behavior and keyboard focus trap.
  dialog.addEventListener("close", () => {
    document.documentElement.style.overflow = previousOverflow;
    document.documentElement.style.scrollbarGutter = previousGutter;
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  });

  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right
        || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
})();
