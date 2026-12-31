"use strict";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// roept onLeft of onRight op wanneer de bezoeker horizontaal over het element veegt
function onSwipe(element, onLeft, onRight) {
  let startX = 0;
  let startY = 0;

  element.addEventListener(
    "touchstart",
    (event) => {
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
    },
    { passive: true }
  );
  element.addEventListener("touchend", (event) => {
    const x = event.changedTouches[0].clientX - startX;
    const y = event.changedTouches[0].clientY - startY;
    if (Math.abs(x) < 40 || Math.abs(x) < Math.abs(y)) return;
    if (x < 0) onLeft();
    else onRight();
  });
}

/* ---------- Mobiel menu ---------- */

const menu = document.querySelector(".menu");
const menuToggle = document.querySelector(".menu-toggle");

function setMenuOpen(open) {
  menu.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Menu sluiten" : "Menu openen");
  menuToggle.querySelector("i").className = open ? "bi bi-x" : "bi bi-list";
}

menuToggle.addEventListener("click", () => setMenuOpen(!menu.classList.contains("open")));

menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuOpen(false);
});

/* ---------- Carrousel (praktijk) ---------- */

function initCarousel(carousel) {
  const INTERVAL = 4000;
  const TRANSITION = 600; // gelijk aan de transitie in style.css

  const slides = [...carousel.querySelectorAll(".carousel-item")];
  const indicators = [...carousel.querySelectorAll(".carousel-indicators button")];
  let current = 0;
  let moving = false;
  let timer;

  // de foto's laden pas wanneer ze bijna aan de beurt zijn
  function load(index) {
    slides[(index + slides.length) % slides.length].querySelector("img").loading = "eager";
  }

  function loadAround(index) {
    [index, index + 1, index - 1].forEach(load);
  }

  function show(index, forward) {
    if (moving || index === current) return;
    moving = true;
    loadAround(index);

    const oldSlide = slides[current];
    const newSlide = slides[index];
    const start = forward ? "from-right" : "from-left";
    const end = forward ? "to-left" : "to-right";

    newSlide.classList.add(start);
    newSlide.getBoundingClientRect(); // startpositie toepassen voor de animatie begint
    newSlide.classList.add("moving");
    oldSlide.classList.add(end);

    indicators[current].classList.remove("active");
    indicators[current].removeAttribute("aria-current");
    indicators[index].classList.add("active");
    indicators[index].setAttribute("aria-current", "true");
    current = index;

    setTimeout(() => {
      oldSlide.classList.remove("active", end);
      newSlide.classList.remove(start, "moving");
      newSlide.classList.add("active");
      moving = false;
    }, TRANSITION);
  }

  const next = () => show((current + 1) % slides.length, true);
  const previous = () => show((current - 1 + slides.length) % slides.length, false);

  const play = () => {
    clearInterval(timer);
    if (!reducedMotion) timer = setInterval(next, INTERVAL);
  };
  const pause = () => clearInterval(timer);

  carousel.querySelector(".prev").addEventListener("click", () => {
    carousel.focus();
    previous();
  });
  carousel.querySelector(".next").addEventListener("click", () => {
    carousel.focus();
    next();
  });
  indicators.forEach((indicator, index) => {
    indicator.addEventListener("click", () => {
      carousel.focus();
      show(index, index > current);
    });
  });

  carousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") previous();
    if (event.key === "ArrowRight") next();
  });

  // niet doorschuiven zolang de bezoeker de carrousel zelf bedient
  carousel.addEventListener("focusin", pause);
  carousel.addEventListener("focusout", play);

  onSwipe(carousel, next, previous);

  loadAround(current);
  play();
}

/* ---------- Fotoviewer (foto's) ---------- */

function initLightbox(lightbox) {
  const INTERVAL = 3000;
  const THUMB_WIDTH = 120; // gelijk aan .lightbox-thumb in style.css

  const photos = [...document.querySelectorAll(".photo-grid button")];
  const slides = lightbox.querySelector(".lightbox-slides");
  const thumbs = lightbox.querySelector(".lightbox-thumbs");
  const counter = lightbox.querySelector(".lightbox-counter");
  let current = 0;
  let timer;

  photos.forEach((photo, index) => {
    const image = photo.querySelector("img");

    const slide = new Image();
    slide.src = image.src;
    slide.alt = image.alt;
    slides.append(slide);

    const thumb = document.createElement("button");
    const thumbImage = new Image();
    thumb.type = "button";
    thumb.className = "lightbox-thumb";
    thumb.setAttribute("aria-label", `Toon foto ${index + 1}`);
    thumbImage.src = image.src;
    thumbImage.alt = "";
    thumb.append(thumbImage);
    thumb.addEventListener("click", () => show(index));
    thumbs.append(thumb);

    photo.addEventListener("click", () => {
      show(index);
      lightbox.showModal();
    });
  });

  function show(index) {
    current = (index + photos.length) % photos.length;
    slides.style.transform = `translateX(${-100 * current}%)`;
    thumbs.style.transform = `translateX(${-THUMB_WIDTH * (current + 0.5)}px)`;
    [...thumbs.children].forEach((thumb, i) => thumb.classList.toggle("active", i === current));
    counter.textContent = `${current + 1}/${photos.length}`;

    clearTimeout(timer);
    if (!reducedMotion) timer = setTimeout(() => show(current + 1), INTERVAL);
  }

  lightbox.querySelector(".lightbox-prev").addEventListener("click", () => show(current - 1));
  lightbox.querySelector(".lightbox-next").addEventListener("click", () => show(current + 1));
  lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  onSwipe(lightbox, () => show(current + 1), () => show(current - 1));
  lightbox.addEventListener("close", () => clearTimeout(timer));
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });
}

const carousel = document.querySelector(".carousel");
if (carousel) initCarousel(carousel);

const lightbox = document.querySelector(".lightbox");
if (lightbox) initLightbox(lightbox);
