const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const photoTrack = document.querySelector("#reel-track");
const photoControls = document.querySelector(".reel-controls");
const [previousPhoto, nextPhoto] = photoControls.querySelectorAll("button");

function updatePhotoControls() {
  previousPhoto.disabled = photoTrack.scrollLeft < 2;
  nextPhoto.disabled = photoTrack.scrollLeft + photoTrack.clientWidth >= photoTrack.scrollWidth - 2;
}

photoControls.hidden = false;
photoControls.addEventListener("click", event => {
  const button = event.target.closest("button[data-step]");
  if (!button) return;
  const [firstTile, secondTile] = photoTrack.children;
  const tileStep = secondTile.offsetLeft - firstTile.offsetLeft;
  const tilesPerPage = Math.max(1, Math.floor(photoTrack.clientWidth / tileStep) - 1);
  photoTrack.scrollBy({
    left: Number(button.dataset.step) * tileStep * tilesPerPage,
    behavior: reducedMotion.matches ? "instant" : "smooth",
  });
});
photoTrack.addEventListener("scroll", updatePhotoControls, { passive: true });
window.addEventListener("resize", updatePhotoControls);
updatePhotoControls();

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver(records => {
    for (const record of records) {
      if (!record.isIntersecting) continue;
      record.target.classList.add("in-view");
      reveal.unobserve(record.target);
    }
  }, { threshold: .12 });
  document.querySelectorAll("[data-reveal]").forEach(element => reveal.observe(element));
}
