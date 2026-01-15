const SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1EPHVdC3ewCe9EdxgYkOMq88ZeZg1JNW4npETXb9biEE/gviz/tq?tqx=out:json';

let filmList = [];
let lastFilm = null;

async function fetchFilms() {
  try {
    const url = `${SHEET_URL}&_=${Date.now()}`;
    const res = await fetch(url, { cache: "no-store" });
    const text = await res.text();

    const jsonText = text.substring(
      text.indexOf("{"),
      text.lastIndexOf("}") + 1
    );
    const data = JSON.parse(jsonText);

    const rows = data.table.rows;

    filmList = rows
      .map(r => (r.c && r.c[0] ? r.c[0].v : null))
      .filter(v => typeof v === "string" && v.trim().length > 0);

    document.getElementById("film-box").innerText =
      `Bereit (${filmList.length} Filme). Drücke den Button!`;

  } catch (e) {
    document.getElementById("film-box").innerText =
      "Fehler beim Laden der Filme.";
    console.error(e);
  }
}

function pickRandomNoRepeat() {
  if (filmList.length === 1) return filmList[0];

  let film;
  do {
    film = filmList[Math.floor(Math.random() * filmList.length)];
  } while (film === lastFilm);

  lastFilm = film;
  return film;
}

function shuffleWithEffect() {
  if (!filmList.length) return;

  const box = document.getElementById("film-box");
  const rattleSound = document.getElementById("rattle-sound");
  const confettiSound = document.getElementById("confetti-sound");

  let counter = 0;
  const maxCount = 20;

  if (rattleSound) {
    rattleSound.currentTime = 0;
    rattleSound.play().catch(() => {});
  }

  const interval = setInterval(() => {
    box.innerText =
      "🎬 " + filmList[Math.floor(Math.random() * filmList.length)];

    counter++;

    if (counter >= maxCount) {
      clearInterval(interval);

      const finalFilm = pickRandomNoRepeat();
      box.innerText = "🎬 " + finalFilm;

      if (rattleSound) rattleSound.pause();

      if (confettiSound) {
        confettiSound.currentTime = 0;
        confettiSound.play().catch(() => {});
      }

      launchConfetti();
    }
  }, 100);
}

document
  .getElementById("shuffle-btn")
  .addEventListener("click", shuffleWithEffect);

fetchFilms();

// ------------------- KONFETTI -------------------

const canvas = document.getElementById("confetti-canvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

let confetti = [];
const colors = ["#fde132", "#009bde", "#ff6b00", "#ffffff"];

class Confetto {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = canvas.height + Math.random() * 100;
    this.radius = Math.random() * 6 + 4;
    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.speedX = Math.random() * 6 - 3;
    this.speedY = Math.random() * -12 - 10;
    this.gravity = 0.5;
    this.opacity = 1;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = Math.random() * 0.1 - 0.05;
  }

  update() {
    this.speedY += this.gravity;
    this.x += this.speedX;
    this.y += this.speedY;
    this.rotation += this.rotationSpeed;
    if (this.y > canvas.height) this.opacity -= 0.02;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.restore();
  }
}

function launchConfetti() {
  confetti = [];
  for (let i = 0; i < 150; i++) {
    confetti.push(new Confetto());
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    confetti.forEach((c, i) => {
      c.update();
      c.draw();
      if (c.opacity <= 0) confetti.splice(i, 1);
    });

    if (confetti.length > 0) {
      requestAnimationFrame(animate);
    }
  }

  animate();
}
