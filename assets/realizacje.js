const gallery = document.querySelectorAll(".event-gallery a");
const lightbox = document.querySelector(".photo-dialog");

if (lightbox && gallery.length) {
  const image = lightbox.querySelector("img");
  const caption = lightbox.querySelector("figcaption");
  const previous = lightbox.querySelector(".photo-prev");
  const next = lightbox.querySelector(".photo-next");
  const close = lightbox.querySelector(".photo-close");
  let opener;
  let current = 0;
  let touchStart;

  function showPhoto(index) {
    current = (index + gallery.length) % gallery.length;
    const link = gallery[current];
    image.src = link.href;
    image.alt = link.querySelector("img").alt;
    caption.textContent = `${current + 1} / ${gallery.length}`;
  }

  gallery.forEach((link, index) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      showPhoto(index);
      lightbox.showModal();
    });
  });

  previous.addEventListener("click", () => showPhoto(current - 1));
  next.addEventListener("click", () => showPhoto(current + 1));
  close.addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("close", () => {
    image.removeAttribute("src");
    opener?.focus();
  });
  lightbox.addEventListener("click", (event) => {
    if (event.target !== lightbox) return;
    const { left, top, right, bottom } = lightbox.getBoundingClientRect();
    const { clientX, clientY } = event;
    if (clientX < left || clientX > right || clientY < top || clientY > bottom) {
      lightbox.close();
    }
  });
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showPhoto(current + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
  image.addEventListener("touchstart", (event) => {
    const { clientX, clientY } = event.changedTouches[0];
    touchStart = [clientX, clientY];
  }, { passive: true });
  image.addEventListener("touchend", (event) => {
    if (!touchStart) return;
    const { clientX, clientY } = event.changedTouches[0];
    const x = clientX - touchStart[0];
    const y = clientY - touchStart[1];
    touchStart = undefined;
    if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y)) {
      showPhoto(current + (x < 0 ? 1 : -1));
    }
  }, { passive: true });
}

const filmButton = document.querySelector(".event-video button[data-video]");

filmButton?.addEventListener("click", () => {
  const player = document.createElement("iframe");
  player.src = filmButton.dataset.video;
  player.title = filmButton.dataset.title;
  player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  player.allowFullscreen = true;
  player.referrerPolicy = "strict-origin-when-cross-origin";
  filmButton.replaceWith(player);
  player.focus();
}, { once: true });

document.querySelectorAll(".event-video > video[controls]").forEach((video) => {
  const button = document.createElement("button");
  const title = video.getAttribute("aria-label")?.replace(/^Film – /, "film – ");
  button.type = "button";
  button.className = "event-video-play";
  button.setAttribute("aria-label", title ? `Odtwórz ${title}` : "Odtwórz film");
  button.innerHTML = '<span><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M8 4.5 21 12 8 19.5z"/></svg></span>';

  button.addEventListener("click", () => {
    video.controls = true;
    button.hidden = true;
    video.focus({ preventScroll: true });
    video.play().catch(() => {
      // The native controls remain available if playback cannot start.
    });
  }, { once: true });

  video.controls = false;
  video.after(button);
});
