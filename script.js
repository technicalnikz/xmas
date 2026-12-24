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
  button.addEventListener("click", () => button.classList.toggle("muted"));
});
