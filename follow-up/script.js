const paintingMainOptions = ["اختر", "سماره", "أبو رجب", "عمرو", "سامح", "أبو زيد", "شتا"];
const cuttingOptions = ["اختر", "إبراهيم", "مندور", "أبو زيد", "محمود منصور", "شتا"];

const tableBody = document.getElementById("tableBody");
const rowCount = document.getElementById("rowCount");
const pageDateInput = document.getElementById("pageDate");
const importFile = document.getElementById("importFile");
const storageKey = "work-follow-up-draft";
const historyKey = "work-follow-up-history";
let currentDate = "";

localStorage.setItem("ashraf-last-view", "follow-up");

document.querySelectorAll(".system-nav-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".system-nav-button").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".system-view").forEach((view) => {
      view.hidden = true;
    });

    button.classList.add("active");
    document.getElementById(button.dataset.view).hidden = false;
  });
});

function createSelect(options, value, field) {
  const select = document.createElement("select");
  select.dataset.field = field;

  options.forEach((optionText) => {
    const option = document.createElement("option");
    option.value = optionText;
    option.textContent = optionText;
    select.appendChild(option);
  });

  select.value = options.includes(value) ? value : options[0];
  return select;
}

function setCheckButton(button, status) {
  button.className = "";
  if (status === true) {
    button.textContent = "✓";
    button.classList.add("yes");
  } else if (status === false) {
    button.textContent = "×";
    button.classList.add("no");
  } else {
    button.textContent = "—";
  }
  button.dataset.status = status === true ? "yes" : status === false ? "no" : "unset";
}

function createRow(row = {}) {
  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td><input class="customer-input" data-field="customer" type="text" value="" placeholder="اسم العميل" autocomplete="off"></td>
    <td><input data-field="color" type="text" inputmode="numeric" value="" placeholder="رقم اللون"></td>
    <td>
      <div class="time-wrap">
        <input data-field="time" type="time" value="">
        <button class="now-button" type="button" title="تسجيل الوقت الحالي">الآن</button>
      </div>
    </td>
    <td class="main-slot"></td>
    <td class="main-slot"></td>
    <td class="cut-slot"></td>
    <td class="cut-slot"></td>
    <td><div class="check-control"><button type="button" data-field="checked" title="اضغط للتغيير">—</button></div></td>
    <td><input data-field="notes" type="text" value="" placeholder="اكتب ملاحظة" autocomplete="off"></td>
    <td><button class="delete-button" type="button" title="حذف الصف">×</button></td>
  `;

  tr.querySelector('[data-field="customer"]').value = row.customer || "";
  tr.querySelector('[data-field="color"]').value = row.color || "";
  tr.querySelector('[data-field="time"]').value = row.time || "";
  tr.querySelector('[data-field="notes"]').value = row.notes || "";

  tr.querySelectorAll(".main-slot")[0].append(createSelect(paintingMainOptions, row.paintMain1, "paintMain1"));
  tr.querySelectorAll(".main-slot")[1].append(createSelect(paintingMainOptions, row.paintMain2, "paintMain2"));
  tr.querySelectorAll(".cut-slot")[0].append(createSelect(cuttingOptions, row.cut1, "cut1"));
  tr.querySelectorAll(".cut-slot")[1].append(createSelect(cuttingOptions, row.cut2, "cut2"));

  setCheckButton(tr.querySelector('[data-field="checked"]'), row.checked);
  tableBody.appendChild(tr);
  updateRowCount();
  return tr;
}

function getRowData(tr) {
  const data = {};
  tr.querySelectorAll("[data-field]").forEach((control) => {
    if (control.dataset.field !== "checked") data[control.dataset.field] = control.value;
  });

  const status = tr.querySelector('[data-field="checked"]').dataset.status;
  data.checked = status === "yes" ? true : status === "no" ? false : null;
  return data;
}

function getRows() {
  return [...tableBody.querySelectorAll("tr")].map(getRowData);
}

function saveDraft() {
  localStorage.setItem(storageKey, JSON.stringify({ date: currentDate, rows: getRows() }));
  updateRowCount();
}

function getHistory() {
  return JSON.parse(localStorage.getItem(historyKey) || "{}");
}

function formatDate(dateValue) {
  const date = new Date(`${dateValue}T12:00:00`);
  return new Intl.DateTimeFormat("ar-EG", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(date);
}

function renderHistory() {
  const list = document.getElementById("historyList");
  const history = getHistory();
  const dates = Object.keys(history).sort().reverse();
  list.innerHTML = "";

  if (!dates.length) {
    list.innerHTML = '<div class="history-empty">لا توجد أيام محفوظة بعد</div>';
    return;
  }

  dates.forEach((date) => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = `
      <button class="history-open" type="button" data-date="${date}">${formatDate(date)} · ${history[date].length} صفوف</button>
      <button class="history-delete" type="button" data-date="${date}" title="حذف من السجل">×</button>
    `;
    list.appendChild(item);
  });
}

function openDate(date) {
  if (!date) return;
  const history = getHistory();
  currentDate = date;
  pageDateInput.value = date;
  tableBody.innerHTML = "";

  if (history[date]) {
    history[date].forEach(createRow);
  } else {
    createRow();
  }

  saveDraft();
}

function updateRowCount() {
  const count = tableBody.querySelectorAll("tr").length;
  rowCount.textContent = `${count} ${count === 1 ? "صف" : "صفوف"}`;
}

function nowTime() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

tableBody.addEventListener("input", (event) => {
  if (event.target.classList.contains("customer-input")) {
    const arabicOnly = event.target.value.replace(/[^\u0600-\u06FF\u0660-\u0669\s]/g, "");
    if (event.target.value !== arabicOnly) event.target.value = arabicOnly;
  }
  if (event.target.dataset.field === "color") {
    event.target.value = event.target.value.replace(/[^0-9٠-٩]/g, "");
  }
  saveDraft();
});

tableBody.addEventListener("change", saveDraft);

tableBody.addEventListener("click", (event) => {
  const checkButton = event.target.closest('[data-field="checked"]');
  if (checkButton) {
    const status = checkButton.dataset.status;
    setCheckButton(checkButton, status === "unset" ? true : status === "yes" ? false : null);
    saveDraft();
  }

  if (event.target.classList.contains("now-button")) {
    event.target.parentElement.querySelector('[data-field="time"]').value = nowTime();
    saveDraft();
  }

  if (event.target.classList.contains("delete-button")) {
    event.target.closest("tr").remove();
    if (!tableBody.querySelector("tr")) createRow();
    saveDraft();
  }
});

document.getElementById("addRowButton").addEventListener("click", () => {
  const tr = createRow();
  tr.querySelector(".customer-input").focus();
  saveDraft();
});

document.getElementById("clearButton").addEventListener("click", () => {
  if (!confirm("هل تريد مسح جميع الصفوف؟")) return;
  tableBody.innerHTML = "";
  createRow();
  saveDraft();
});

document.getElementById("saveHistoryButton").addEventListener("click", () => {
  const history = getHistory();
  history[currentDate] = getRows();
  localStorage.setItem(historyKey, JSON.stringify(history));
  saveDraft();
  renderHistory();
});

document.getElementById("historyList").addEventListener("click", (event) => {
  const openButton = event.target.closest(".history-open");
  if (openButton) openDate(openButton.dataset.date);

  const deleteButton = event.target.closest(".history-delete");
  if (deleteButton) {
    if (!confirm("هل تريد حذف هذا اليوم من السجل؟")) return;
    const history = getHistory();
    delete history[deleteButton.dataset.date];
    localStorage.setItem(historyKey, JSON.stringify(history));
    renderHistory();
  }
});

pageDateInput.addEventListener("change", () => openDate(pageDateInput.value));
document.getElementById("printButton").addEventListener("click", () => window.print());

document.getElementById("exportButton").addEventListener("click", () => {
  const history = getHistory();
  history[currentDate] = getRows();

  const blob = new Blob([JSON.stringify({
    app: "work-follow-up",
    exportedAt: new Date().toISOString(),
    history
  }, null, 2)], { type: "application/json" });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `work-follow-up-${currentDate}.json`;
  link.click();
  URL.revokeObjectURL(url);
});

document.getElementById("importButton").addEventListener("click", () => importFile.click());

importFile.addEventListener("change", () => {
  const file = importFile.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const backup = JSON.parse(reader.result);
      if (!backup.history || typeof backup.history !== "object") throw new Error("Invalid backup");
      localStorage.setItem(historyKey, JSON.stringify(backup.history));
      const dates = Object.keys(backup.history).sort().reverse();
      renderHistory();
      if (dates.length) openDate(dates[0]);
      alert("تم استيراد البيانات بنجاح");
    } catch (error) {
      alert("تعذر استيراد الملف. تأكد أنه ملف احتياطي صحيح.");
    }
  };
  reader.readAsText(file);
  importFile.value = "";
});

const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
const draft = JSON.parse(localStorage.getItem(storageKey) || "null");

if (draft && draft.date) {
  currentDate = draft.date;
  pageDateInput.value = draft.date;
  tableBody.innerHTML = "";
  (draft.rows || []).forEach(createRow);
  if (!tableBody.querySelector("tr")) createRow();
} else {
  currentDate = today;
  pageDateInput.value = today;
  openDate(today);
}

renderHistory();
