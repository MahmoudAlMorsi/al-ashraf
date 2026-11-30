const lastViewKey = "ashraf-last-view";
const explicitMenu = new URLSearchParams(window.location.search).has("home");
const mainNotes = document.getElementById("mainNotes");
const mainNotesKey = "ashraf-main-notes";

mainNotes.value = localStorage.getItem(mainNotesKey) || "";
mainNotes.addEventListener("input", () => {
  localStorage.setItem(mainNotesKey, mainNotes.value);
});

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
  } else if (lastView === "notes") {
    window.location.replace("notes/index.html");
  }
}
