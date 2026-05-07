const STORAGE_KEY = "call-coaching-tracker.records";

const demoRecords = [
  {
    id: "demo-1",
    repName: "Avery Stone",
    callName: "Acme discovery call",
    callDate: "2026-05-07",
    callType: "Discovery",
    score: 4,
    status: "In progress",
    focusArea: "Discovery depth",
    dueDate: "2026-05-10",
    strengths: "Set a clear agenda and uncovered the buyer's expansion goal.",
    feedback:
      "Ask one more layer of impact questions before moving into product fit so the value story is easier to quantify.",
    nextAction: "Practice a 3-question impact sequence before the next discovery call.",
    createdAt: "2026-05-07T15:00:00.000Z",
  },
  {
    id: "demo-2",
    repName: "Jordan Lee",
    callName: "Northstar renewal review",
    callDate: "2026-05-06",
    callType: "Renewal",
    score: 5,
    status: "Done",
    focusArea: "Executive recap",
    dueDate: "2026-05-08",
    strengths: "Summarized outcomes clearly and confirmed the customer's timeline.",
    feedback:
      "Strong close. Keep using the recap structure: business goal, proof point, next decision.",
    nextAction: "Share recap template with the team during coaching huddle.",
    createdAt: "2026-05-06T18:30:00.000Z",
  },
];

const state = {
  records: [],
  searchTerm: "",
  statusFilter: "All",
};

const elements = {
  form: document.querySelector("#feedbackForm"),
  feedbackList: document.querySelector("#feedbackList"),
  emptyState: document.querySelector("#emptyState"),
  template: document.querySelector("#feedbackCardTemplate"),
  searchInput: document.querySelector("#searchInput"),
  statusFilter: document.querySelector("#statusFilter"),
  exportButton: document.querySelector("#exportButton"),
  importInput: document.querySelector("#importInput"),
  totalCalls: document.querySelector("#totalCalls"),
  openItems: document.querySelector("#openItems"),
  avgScore: document.querySelector("#avgScore"),
  topFocus: document.querySelector("#topFocus"),
  callDate: document.querySelector("#callDate"),
};

function loadRecords() {
  const savedRecords = localStorage.getItem(STORAGE_KEY);

  if (!savedRecords) {
    state.records = demoRecords;
    saveRecords();
    return;
  }

  try {
    const parsedRecords = JSON.parse(savedRecords);
    state.records = Array.isArray(parsedRecords) ? parsedRecords : [];
  } catch (error) {
    console.warn("Could not load coaching records:", error);
    state.records = [];
  }
}

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.records));
}

function handleFormSubmit(event) {
  event.preventDefault();

  const formData = new FormData(elements.form);
  const record = {
    id: crypto.randomUUID(),
    repName: getValue(formData, "repName"),
    callName: getValue(formData, "callName"),
    callDate: getValue(formData, "callDate"),
    callType: getValue(formData, "callType"),
    score: Number(getValue(formData, "score")),
    status: getValue(formData, "status"),
    focusArea: getValue(formData, "focusArea"),
    dueDate: getValue(formData, "dueDate"),
    strengths: getValue(formData, "strengths"),
    feedback: getValue(formData, "feedback"),
    nextAction: getValue(formData, "nextAction"),
    createdAt: new Date().toISOString(),
  };

  state.records = [record, ...state.records];
  saveRecords();
  elements.form.reset();
  setDefaultDate();
  render();
}

function getValue(formData, key) {
  return String(formData.get(key) ?? "").trim();
}

function render() {
  renderMetrics();
  renderRecordList();
}

function renderMetrics() {
  elements.totalCalls.textContent = state.records.length;

  const openCount = state.records.filter((record) => record.status !== "Done").length;
  elements.openItems.textContent = openCount;

  if (state.records.length === 0) {
    elements.avgScore.textContent = "-";
    elements.topFocus.textContent = "-";
    return;
  }

  const scoreTotal = state.records.reduce((total, record) => total + Number(record.score || 0), 0);
  elements.avgScore.textContent = (scoreTotal / state.records.length).toFixed(1);
  elements.topFocus.textContent = getTopFocusArea();
}

function getTopFocusArea() {
  const counts = state.records.reduce((focusCounts, record) => {
    const focusArea = record.focusArea || "Uncategorized";
    focusCounts[focusArea] = (focusCounts[focusArea] || 0) + 1;
    return focusCounts;
  }, {});

  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "-";
}

function renderRecordList() {
  elements.feedbackList.innerHTML = "";

  const records = getFilteredRecords();
  elements.emptyState.classList.toggle("is-visible", records.length === 0);

  records.forEach((record) => {
    const card = createRecordCard(record);
    elements.feedbackList.append(card);
  });
}

function getFilteredRecords() {
  const normalizedTerm = state.searchTerm.toLowerCase();

  return state.records
    .filter((record) => state.statusFilter === "All" || record.status === state.statusFilter)
    .filter((record) => {
      if (!normalizedTerm) {
        return true;
      }

      return [
        record.repName,
        record.callName,
        record.callType,
        record.focusArea,
        record.strengths,
        record.feedback,
        record.nextAction,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedTerm);
    })
    .sort((a, b) => new Date(b.callDate) - new Date(a.callDate));
}

function createRecordCard(record) {
  const fragment = elements.template.content.cloneNode(true);
  const card = fragment.querySelector(".feedback-card");
  const title = fragment.querySelector("h3");
  const kicker = fragment.querySelector(".card-kicker");
  const scoreBadge = fragment.querySelector(".score-badge");
  const meta = fragment.querySelector(".card-meta");
  const strengths = fragment.querySelector(".strengths");
  const feedback = fragment.querySelector(".feedback");
  const nextActionSection = fragment.querySelector(".next-action-section");
  const nextAction = fragment.querySelector(".next-action");
  const statusPill = fragment.querySelector(".status-pill");
  const doneButton = fragment.querySelector(".mark-done-button");
  const deleteButton = fragment.querySelector(".delete-button");

  card.dataset.recordId = record.id;
  title.textContent = record.callName;
  kicker.textContent = `${record.repName} | ${record.focusArea}`;
  scoreBadge.textContent = `${record.score}/5`;
  meta.textContent = buildMetaText(record);
  strengths.textContent = record.strengths;
  feedback.textContent = record.feedback;
  nextAction.textContent = record.nextAction || "";
  nextActionSection.classList.toggle("is-empty", !record.nextAction);
  statusPill.textContent = record.status;
  statusPill.dataset.status = record.status;
  doneButton.disabled = record.status === "Done";
  doneButton.textContent = record.status === "Done" ? "Completed" : "Mark done";

  doneButton.addEventListener("click", () => updateRecordStatus(record.id, "Done"));
  deleteButton.addEventListener("click", () => deleteRecord(record.id));

  return fragment;
}

function buildMetaText(record) {
  const parts = [
    formatDate(record.callDate),
    record.callType,
    record.dueDate ? `Follow-up due ${formatDate(record.dueDate)}` : "No due date",
  ];

  return parts.join(" | ");
}

function formatDate(value) {
  if (!value) {
    return "No date";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function updateRecordStatus(recordId, status) {
  state.records = state.records.map((record) =>
    record.id === recordId ? { ...record, status } : record,
  );
  saveRecords();
  render();
}

function deleteRecord(recordId) {
  const record = state.records.find((item) => item.id === recordId);

  if (!record) {
    return;
  }

  const shouldDelete = window.confirm(`Delete feedback for "${record.callName}"?`);

  if (!shouldDelete) {
    return;
  }

  state.records = state.records.filter((item) => item.id !== recordId);
  saveRecords();
  render();
}

function exportRecords() {
  const payload = JSON.stringify(state.records, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `call-coaching-records-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function importRecords(event) {
  const [file] = event.target.files;

  if (!file) {
    return;
  }

  const reader = new FileReader();

  reader.addEventListener("load", () => {
    try {
      const imported = JSON.parse(String(reader.result));

      if (!Array.isArray(imported)) {
        throw new Error("Imported file must contain an array of records.");
      }

      state.records = normalizeImportedRecords(imported);
      saveRecords();
      render();
    } catch (error) {
      window.alert(`Import failed: ${error.message}`);
    } finally {
      elements.importInput.value = "";
    }
  });

  reader.readAsText(file);
}

function normalizeImportedRecords(records) {
  return records.map((record) => ({
    id: String(record.id || crypto.randomUUID()),
    repName: String(record.repName || "Unknown teammate"),
    callName: String(record.callName || "Untitled call"),
    callDate: String(record.callDate || new Date().toISOString().slice(0, 10)),
    callType: String(record.callType || "Other"),
    score: Number(record.score || 3),
    status: ["Open", "In progress", "Done"].includes(record.status) ? record.status : "Open",
    focusArea: String(record.focusArea || "Uncategorized"),
    dueDate: String(record.dueDate || ""),
    strengths: String(record.strengths || ""),
    feedback: String(record.feedback || ""),
    nextAction: String(record.nextAction || ""),
    createdAt: String(record.createdAt || new Date().toISOString()),
  }));
}

function setDefaultDate() {
  elements.callDate.value = new Date().toISOString().slice(0, 10);
}

function bindEvents() {
  elements.form.addEventListener("submit", handleFormSubmit);
  elements.searchInput.addEventListener("input", (event) => {
    state.searchTerm = event.target.value;
    renderRecordList();
  });
  elements.statusFilter.addEventListener("change", (event) => {
    state.statusFilter = event.target.value;
    renderRecordList();
  });
  elements.exportButton.addEventListener("click", exportRecords);
  elements.importInput.addEventListener("change", importRecords);
}

loadRecords();
setDefaultDate();
bindEvents();
render();
