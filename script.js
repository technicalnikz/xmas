// Replace either value with a path to an MP3 you have permission to use.
const AUDIO_FILES = {
  background: "",
  dedicated: "assets/you-and-i.mp3"
};

const PHOTO_FILES = {
  letter: "784080459_1774208970663551_6432036899679839022_n-cutout.png",
  memoryOne: "784080459_1774208970663551_6432036899679839022_n-cutout.png",
  memoryTwo: "",
  memoryThree: ""
};

const screens = [...document.querySelectorAll(".screen")];
const statusMessage = document.querySelector("#app-status");
const soundToggle = document.querySelector("#sound-toggle");
const backgroundAudio = document.querySelector("#background-audio");
const dedicatedAudio = document.querySelector("#dedicated-audio");
const openedGifts = new Set();

if (AUDIO_FILES.background) backgroundAudio.src = AUDIO_FILES.background;
if (AUDIO_FILES.dedicated) dedicatedAudio.src = AUDIO_FILES.dedicated;
document.querySelectorAll("[data-photo-slot]").forEach((slot) => {
  const photo = PHOTO_FILES[slot.dataset.photoSlot];
  if (!photo) return;
  slot.style.backgroundImage = `linear-gradient(rgba(35, 18, 12, .12), rgba(35, 18, 12, .12)), url("${photo}")`;
  slot.classList.add("photo-filled");
});

function announce(message) {
  statusMessage.textContent = "";
  window.setTimeout(() => { statusMessage.textContent = message; }, 20);
}

function showScreen(id) {
  screens.forEach((screen) => {
    const active = screen.id === id;
    screen.hidden = !active;
    screen.classList.toggle("active", active);
  });
  const heading = document.querySelector(`#${id} h1, #${id} h2`);
  if (heading) {
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
  });
}

function syncBackgroundControls() {
  const musicAudio = backgroundAudio.src ? backgroundAudio : dedicatedAudio.src ? dedicatedAudio : null;
  const playing = musicAudio !== null && !musicAudio.paused;
  const label = musicAudio
    ? (playing ? "Turn background music off" : "Turn background music on")
    : "Open the dedicated song player";
  soundToggle.setAttribute("aria-pressed", String(playing));
  soundToggle.setAttribute("aria-label", label);
  soundToggle.title = label;
  const letterButton = document.querySelector("#letter-music-button");
  letterButton.setAttribute("aria-pressed", String(playing));
  letterButton.setAttribute("aria-label", musicAudio
    ? (playing ? "Pause the music" : "Play the music")
    : "Open the dedicated song player");
}

async function toggleBackgroundMusic() {
  const musicAudio = backgroundAudio.src ? backgroundAudio : dedicatedAudio.src ? dedicatedAudio : null;
  if (!musicAudio) {
    markGiftOpened("song");
    showScreen("song-screen");
    announce("Add an MP3 path in AUDIO_FILES to enable music playback.");
    return;
  }

  if (musicAudio.paused) {
    try {
      await musicAudio.play();
    } catch (error) {
      announce(`Music could not be played: ${error.message}`);
    }
  } else {
    musicAudio.pause();
  }
}

soundToggle.addEventListener("click", toggleBackgroundMusic);
document.querySelector("#letter-music-button").addEventListener("click", toggleBackgroundMusic);
backgroundAudio.addEventListener("play", syncBackgroundControls);
backgroundAudio.addEventListener("pause", syncBackgroundControls);
backgroundAudio.addEventListener("ended", syncBackgroundControls);
dedicatedAudio.addEventListener("play", syncBackgroundControls);
dedicatedAudio.addEventListener("pause", syncBackgroundControls);
dedicatedAudio.addEventListener("ended", syncBackgroundControls);

document.querySelector("#start-button").addEventListener("click", () => showScreen("readiness-screen"));
document.querySelector("#ready-button").addEventListener("click", () => showScreen("transition-screen"));
document.querySelector("#continue-to-gifts").addEventListener("click", () => showScreen("hub-screen"));

document.querySelector("#not-yet-button").addEventListener("click", () => {
  const card = document.querySelector(".prompt-card");
  card.classList.remove("shake");
  void card.offsetWidth;
  card.classList.add("shake");
  document.querySelector("#readiness-message").textContent = "No rush, sweetheart. Your surprise will be right here when you're ready.";
});

function markGiftOpened(gift) {
  openedGifts.add(gift);
  const button = document.querySelector(`[data-gift="${gift}"]`);
  const label = button.getAttribute("aria-label").replace(/ \(opened\)$/, "");
  button.classList.add("is-opened");
  button.setAttribute("aria-label", `${label} (opened)`);
  document.querySelector("#gift-progress").textContent = `${openedGifts.size} of 3 gifts opened.`;
}

document.querySelectorAll(".gift-choice").forEach((button) => {
  button.addEventListener("click", () => {
    const gift = button.dataset.gift;
    markGiftOpened(gift);

    if (gift === "letter") showScreen("letter-screen");
    if (gift === "flowers") showScreen("flowers-screen");
    if (gift === "song") showScreen("song-screen");
  });
});

document.querySelectorAll("[data-return]").forEach((button) => {
  button.addEventListener("click", () => showScreen("hub-screen"));
});

document.querySelector("#envelope-button").addEventListener("click", (event) => {
  const envelope = event.currentTarget;
  if (envelope.classList.contains("is-open")) return;
  envelope.classList.add("is-open");
  envelope.setAttribute("aria-label", "Envelope opened");
  document.querySelector("#envelope-hint").hidden = true;
  window.setTimeout(() => {
    document.querySelector("#envelope-wrap").hidden = true;
    document.querySelector("#letter-view").hidden = false;
    document.querySelector("#letter-view h3").focus({ preventScroll: true });
  }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 650);
});

document.querySelector("#show-collage").addEventListener("click", () => {
  document.querySelector(".bouquet").hidden = true;
  document.querySelector("#flower-note").hidden = true;
  document.querySelector("#show-collage").hidden = true;
  const collage = document.querySelector("#collage-view");
  collage.hidden = false;
  collage.querySelector("h3").setAttribute("tabindex", "-1");
  collage.querySelector("h3").focus({ preventScroll: true });
});

document.querySelectorAll(".letter-heading, .collage-title").forEach((heading) => {
  heading.setAttribute("tabindex", "-1");
});

const dedicatedPlay = document.querySelector("#dedicated-play");
const dedicatedVinyl = document.querySelector("#dedicated-vinyl");
const progressTrack = document.querySelector("#progress-track");
const progressFill = document.querySelector("#progress-fill");
const playerIcon = document.querySelector("#player-icon");
const playerLabel = document.querySelector("#player-label");
const currentTimeLabel = document.querySelector("#current-time");
const durationLabel = document.querySelector("#duration-time");

const hasDedicatedFile = Boolean(AUDIO_FILES.dedicated);
if (hasDedicatedFile) {
  document.querySelector("#audio-help").hidden = true;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function syncDedicatedPlayer() {
  const playing = !dedicatedAudio.paused;
  dedicatedPlay.setAttribute("aria-pressed", String(playing));
  dedicatedPlay.setAttribute("aria-label", playing ? "Pause dedicated song" : "Play dedicated song");
  playerIcon.textContent = playing ? "Ⅱ" : "▶";
  playerLabel.textContent = playing ? "Pause" : "Play";
  dedicatedVinyl.classList.toggle("is-playing", playing);
  const duration = dedicatedAudio.duration || 0;
  const progress = duration ? (dedicatedAudio.currentTime / duration) * 100 : 0;
  progressFill.style.width = `${progress}%`;
  progressTrack.setAttribute("aria-valuemax", String(Math.round(duration)));
  progressTrack.setAttribute("aria-valuenow", String(Math.round(dedicatedAudio.currentTime || 0)));
  currentTimeLabel.textContent = formatTime(dedicatedAudio.currentTime);
  durationLabel.textContent = formatTime(duration);
}

dedicatedPlay.addEventListener("click", async () => {
  if (!dedicatedAudio.src) {
    announce("Add an MP3 path to AUDIO_FILES.dedicated in script.js to play your dedication.");
    return;
  }
  if (dedicatedAudio.paused) {
    try {
      await dedicatedAudio.play();
    } catch (error) {
      announce(`The dedicated song could not be played: ${error.message}`);
    }
  } else {
    dedicatedAudio.pause();
  }
});

["play", "pause", "ended", "timeupdate", "loadedmetadata", "durationchange"].forEach((eventName) => {
  dedicatedAudio.addEventListener(eventName, syncDedicatedPlayer);
});

function seekTo(clientX) {
  if (!Number.isFinite(dedicatedAudio.duration) || !dedicatedAudio.duration) return;
  const bounds = progressTrack.getBoundingClientRect();
  const fraction = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
  dedicatedAudio.currentTime = fraction * dedicatedAudio.duration;
}

progressTrack.addEventListener("click", (event) => seekTo(event.clientX));
progressTrack.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  if (!Number.isFinite(dedicatedAudio.duration) || !dedicatedAudio.duration) return;
  const step = event.key === "ArrowRight" ? 5 : -5;
  dedicatedAudio.currentTime = Math.max(0, Math.min(dedicatedAudio.duration, dedicatedAudio.currentTime + step));
});

syncBackgroundControls();
syncDedicatedPlayer();
