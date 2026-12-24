function showPage(number) {
  document.querySelectorAll(".page").forEach((page) => page.classList.remove("active"));
  document.querySelector(`#page-${number}`).classList.add("active");
}

document.querySelectorAll("[data-next]").forEach((button) => {
  button.addEventListener("click", () => showPage(button.dataset.next));
});

document.querySelectorAll(".gift").forEach((gift) => {
  gift.addEventListener("click", () => showPage(4));
});

document.querySelectorAll(".choose-button").forEach((button) => {
  button.addEventListener("click", () => showPage(4));
});

document.querySelectorAll(".sound-button").forEach((button) => {
  button.addEventListener("click", async () => {
    const isPlaying = button.getAttribute("aria-pressed") === "true";

    if (!window.audioContext) {
      window.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      window.masterGain = window.audioContext.createGain();
      window.masterGain.gain.value = 0;
      window.masterGain.connect(window.audioContext.destination);

      [110, 164.81, 220].forEach((frequency, index) => {
        const oscillator = window.audioContext.createOscillator();
        oscillator.type = index === 0 ? "sine" : "triangle";
        oscillator.frequency.value = frequency;
        oscillator.connect(window.masterGain);
        oscillator.start();
      });
    }

    if (window.audioContext.state === "suspended") {
      await window.audioContext.resume();
    }

    const nextPlaying = !isPlaying;
    window.masterGain.gain.cancelScheduledValues(window.audioContext.currentTime);
    window.masterGain.gain.setTargetAtTime(nextPlaying ? 0.018 : 0, window.audioContext.currentTime, 0.08);

    document.querySelectorAll(".sound-button").forEach((toggle) => {
      toggle.setAttribute("aria-pressed", String(nextPlaying));
      toggle.setAttribute("aria-label", nextPlaying ? "Turn background music off" : "Turn background music on");
      toggle.setAttribute("title", nextPlaying ? "Turn background music off" : "Turn background music on");
    });
  });
});
