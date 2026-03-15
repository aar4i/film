// ── TILT EFFECT ──────────────────────────────
const grid  = document.querySelector(".grid");
const tiles = document.querySelectorAll(".tile");

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function handleMove(event) {
  tiles.forEach((tile) => {
    const tileRect = tile.getBoundingClientRect();
    const cx = tileRect.left + tileRect.width  / 2;
    const cy = tileRect.top  + tileRect.height / 2;
    const dx = (event.clientX - cx) / tileRect.width;
    const dy = (event.clientY - cy) / tileRect.height;
    tile.style.setProperty("--tilt-x", `${clamp(dx * 8, -10, 10)}px`);
    tile.style.setProperty("--tilt-y", `${clamp(dy * 8, -10, 10)}px`);
  });
}

function resetTiles() {
  tiles.forEach((tile) => {
    tile.style.setProperty("--tilt-x", "0px");
    tile.style.setProperty("--tilt-y", "0px");
  });
}

if (grid) {
  grid.addEventListener("mousemove", handleMove);
  grid.addEventListener("mouseleave", resetTiles);
}

// ── LIGHTBOX ──────────────────────────────────
const overlay   = document.getElementById("lightbox");
const lbImg     = document.getElementById("lb-img");
const lbCounter = document.getElementById("lb-counter");
const lbClose   = document.getElementById("lb-close");
const lbPrev    = document.getElementById("lb-prev");
const lbNext    = document.getElementById("lb-next");

// Collect all photo sources from tiles (img src or bg url)
const photos = Array.from(tiles).map((tile, i) => {
  const img = tile.querySelector("img");
  if (img) return { src: img.src, num: i + 1 };
  const bg = tile.querySelector(".bg");
  if (bg) {
    const style = bg.style.backgroundImage;
    const match = style.match(/url\(['"]?([^'"]+)['"]?\)/);
    return { src: match ? match[1] : "", num: i + 1 };
  }
  return { src: "", num: i + 1 };
});

let current = 0;

function openLightbox(index) {
  current = index;
  showPhoto(current);
  overlay.classList.add("is-open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  overlay.classList.remove("is-open");
  overlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  lbImg.classList.remove("is-loaded");
}

function showPhoto(index) {
  lbImg.classList.remove("is-loaded");
  const photo = photos[index];
  lbImg.src = photo.src;
  lbImg.onload = () => lbImg.classList.add("is-loaded");
  const n     = String(index + 1).padStart(2, "0");
  const total = String(photos.length).padStart(2, "0");
  lbCounter.textContent = `${n} / ${total}`;
}

function prevPhoto() {
  current = (current - 1 + photos.length) % photos.length;
  showPhoto(current);
}

function nextPhoto() {
  current = (current + 1) % photos.length;
  showPhoto(current);
}

// Attach click to each tile
tiles.forEach((tile, i) => {
  tile.addEventListener("click", () => openLightbox(i));
});

lbClose.addEventListener("click", closeLightbox);
lbPrev.addEventListener("click",  prevPhoto);
lbNext.addEventListener("click",  nextPhoto);

// Click backdrop to close
overlay.addEventListener("click", (e) => {
  if (e.target === overlay) closeLightbox();
});

// Keyboard navigation
document.addEventListener("keydown", (e) => {
  if (!overlay.classList.contains("is-open")) return;
  if (e.key === "Escape")     closeLightbox();
  if (e.key === "ArrowLeft")  prevPhoto();
  if (e.key === "ArrowRight") nextPhoto();
});
