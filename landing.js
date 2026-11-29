const lastViewKey = "ashraf-last-view";
const explicitMenu = new URLSearchParams(window.location.search).has("home");

document.querySelectorAll("[data-system]").forEach((button) => {
  button.addEventListener("click", () => {
    localStorage.setItem(lastViewKey, button.dataset.system);
  });
});

if (!explicitMenu) {
  const lastView = localStorage.getItem(lastViewKey);
  if (lastView === "attendance") {
    window.location.replace("attendance/index.html");
  } else if (lastView === "follow-up") {
    window.location.replace("follow-up/index.html");
  }
}
