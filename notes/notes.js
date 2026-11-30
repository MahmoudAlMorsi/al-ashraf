const STORAGE_KEY = "ashraf-notes-v1";
const noteDate = document.getElementById("noteDate");
const noteTime = document.getElementById("noteTime");
const noteText = document.getElementById("noteText");
const notesList = document.getElementById("notesList");
const notesCount = document.getElementById("notesCount");

function getLocalDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getLocalTime(date = new Date()) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function loadNotes() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function saveNotes(notes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function formatDate(dateValue) {
  if (!dateValue) return "";
  const date = new Date(`${dateValue}T12:00:00`);
  return new Intl.DateTimeFormat("ar-EG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(date);
}

function formatTime(timeValue) {
  if (!timeValue) return "";
  const [hour, minute] = timeValue.split(":").map(Number);
  const date = new Date(2020, 0, 1, hour, minute);
  return new Intl.DateTimeFormat("ar-EG", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  }).format(date);
}

function noteClass(dateValue) {
  const today = getLocalDate();
  if (dateValue === today) return "today";
  return dateValue < today ? "past" : "future";
}

function sortNotes(notes) {
  return [...notes].sort((a, b) => {
    const dateCompare = `${b.date}T${b.time || "00:00"}`.localeCompare(`${a.date}T${a.time || "00:00"}`);
    return dateCompare || String(b.createdAt).localeCompare(String(a.createdAt));
  });
}

function renderNotes() {
  const notes = sortNotes(loadNotes());
  notesCount.textContent = `${notes.length} ${notes.length === 1 ? "ملاحظة" : "ملاحظات"}`;
  notesList.innerHTML = "";

  if (!notes.length) {
    notesList.innerHTML = '<div class="empty-state">لا توجد ملاحظات مسجلة بعد</div>';
    return;
  }

  notes.forEach((note) => {
    const card = document.createElement("article");
    card.className = `note-card ${noteClass(note.date)}`;
    card.dataset.id = note.id;
    card.innerHTML = `
      <div class="note-meta">
        <strong>${formatTime(note.time)}</strong>
        <span>${formatDate(note.date)}</span>
      </div>
      <div class="note-content"></div>
      <div class="note-actions">
        <button class="edit-note" type="button">تعديل</button>
        <button class="delete-note" type="button">حذف</button>
      </div>
    `;
    card.querySelector(".note-content").textContent = note.text;
    notesList.appendChild(card);
  });
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

document.getElementById("addNoteButton").addEventListener("click", () => {
  const date = noteDate.value;
  const time = noteTime.value;
  const lines = noteText.value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (!date) {
    alert("يرجى اختيار التاريخ");
    noteDate.focus();
    return;
  }

  if (!time) {
    alert("يرجى اختيار الوقت");
    noteTime.focus();
    return;
  }

  if (!lines.length) {
    alert("يرجى كتابة الملاحظة");
    noteText.focus();
    return;
  }

  const notes = loadNotes();
  lines.forEach((text) => {
    notes.push({
      id: createId(),
      date,
      time,
      text,
      createdAt: Date.now()
    });
  });
  saveNotes(notes);
  noteText.value = "";
  renderNotes();
  noteText.focus();
});

notesList.addEventListener("click", (event) => {
  const card = event.target.closest(".note-card");
  if (!card) return;
  const id = card.dataset.id;
  const notes = loadNotes();
  const note = notes.find((item) => item.id === id);
  if (!note) return;

  if (event.target.closest(".delete-note")) {
    if (!confirm("هل تريد حذف هذه الملاحظة؟")) return;
    saveNotes(notes.filter((item) => item.id !== id));
    renderNotes();
    return;
  }

  if (event.target.closest(".edit-note")) {
    card.innerHTML = `
      <div class="edit-fields">
        <input class="edit-date" type="date" value="${note.date}">
        <input class="edit-time" type="time" value="${note.time}">
        <textarea class="edit-text" rows="3"></textarea>
      </div>
      <div class="note-actions">
        <button class="save-edit" type="button">حفظ</button>
        <button class="cancel-edit" type="button">إلغاء</button>
      </div>
    `;
    card.querySelector(".edit-text").value = note.text;
    card.querySelector(".edit-text").focus();
  }

  if (event.target.closest(".cancel-edit")) {
    renderNotes();
  }

  if (event.target.closest(".save-edit")) {
    const date = card.querySelector(".edit-date").value;
    const time = card.querySelector(".edit-time").value;
    const text = card.querySelector(".edit-text").value.trim();

    if (!date || !time) {
      alert("يرجى اختيار التاريخ والوقت");
      return;
    }
    if (!text) {
      alert("لا يمكن أن تكون الملاحظة فارغة");
      return;
    }

    note.date = date;
    note.time = time;
    note.text = text;
    saveNotes(notes);
    renderNotes();
  }
});

noteDate.value = getLocalDate();
noteTime.value = getLocalTime();
renderNotes();
