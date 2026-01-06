const form = document.getElementById("record-form");
const resetButton = document.getElementById("reset-form");
const recordsContainer = document.getElementById("records");
const template = document.getElementById("record-template");

const searchInput = document.getElementById("search-input");
const statusFilter = document.getElementById("status-filter");
const priorityFilter = document.getElementById("priority-filter");
const clearFilterButton = document.getElementById("clear-filter");
const clearAllButton = document.getElementById("clear-all");

const totalCount = document.getElementById("total-count");
const processingCount = document.getElementById("processing-count");
const approvedCount = document.getElementById("approved-count");
const needCount = document.getElementById("need-count");

const STORAGE_KEY = "submitted-records-v1";

const statusLabel = {
  processing: "Đang xử lý",
  approved: "Đã duyệt",
  need: "Cần bổ sung",
  rejected: "Từ chối",
};

const priorityLabel = {
  high: "Ưu tiên cao",
  medium: "Ưu tiên trung bình",
  low: "Ưu tiên thấp",
};

const statusClass = {
  processing: "status-processing",
  approved: "status-approved",
  need: "status-need",
  rejected: "status-rejected",
};

const records = loadRecords();

function loadRecords() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [
      {
        id: crypto.randomUUID(),
        applicant: "Lê Hải Anh",
        code: "HS-2024-001",
        submittedAt: "2024-04-12",
        dueAt: "2024-04-22",
        status: "processing",
        priority: "high",
        note: "Đợi bổ sung chứng minh thu nhập.",
      },
      {
        id: crypto.randomUUID(),
        applicant: "Trần Đức Minh",
        code: "HS-2024-002",
        submittedAt: "2024-04-10",
        dueAt: "2024-04-18",
        status: "approved",
        priority: "medium",
        note: "Hồ sơ đã duyệt, chờ bàn giao.",
      },
    ];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function renderRecords() {
  const term = searchInput.value.trim().toLowerCase();
  const statusValue = statusFilter.value;
  const priorityValue = priorityFilter.value;

  const filtered = records.filter((record) => {
    const matchesTerm =
      record.applicant.toLowerCase().includes(term) ||
      record.code.toLowerCase().includes(term);
    const matchesStatus = statusValue === "all" || record.status === statusValue;
    const matchesPriority =
      priorityValue === "all" || record.priority === priorityValue;
    return matchesTerm && matchesStatus && matchesPriority;
  });

  recordsContainer.innerHTML = "";
  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Chưa có hồ sơ phù hợp với bộ lọc.";
    recordsContainer.appendChild(empty);
  } else {
    filtered.forEach((record) => {
      const card = template.content.cloneNode(true);
      card.querySelector(".record").dataset.id = record.id;
      card.querySelector(".record__name").textContent = record.applicant;
      card.querySelector(".record__code").textContent = record.code;
      const statusTag = card.querySelector(".record__status");
      statusTag.textContent = statusLabel[record.status];
      statusTag.classList.add(statusClass[record.status]);
      card.querySelector(".record__badge").textContent = priorityLabel[record.priority];
      card.querySelector(".record__date").textContent = `Nộp: ${formatDate(
        record.submittedAt
      )}`;
      card.querySelector(".record__due").textContent = `Hạn xử lý: ${formatDate(
        record.dueAt
      )}`;
      card.querySelector(".record__note").textContent =
        record.note || "Không có ghi chú.";
      const statusSelect = card.querySelector(".record__status-select");
      statusSelect.value = record.status;
      statusSelect.addEventListener("change", (event) => {
        record.status = event.target.value;
        saveRecords();
        renderRecords();
        renderSummary();
      });
      card.querySelector(".record__delete").addEventListener("click", () => {
        const index = records.findIndex((item) => item.id === record.id);
        if (index >= 0) {
          records.splice(index, 1);
          saveRecords();
          renderRecords();
          renderSummary();
        }
      });
      recordsContainer.appendChild(card);
    });
  }
}

function renderSummary() {
  totalCount.textContent = records.length;
  processingCount.textContent = records.filter(
    (record) => record.status === "processing"
  ).length;
  approvedCount.textContent = records.filter(
    (record) => record.status === "approved"
  ).length;
  needCount.textContent = records.filter((record) => record.status === "need").length;
}

function formatDate(value) {
  if (!value) return "--";
  const date = new Date(value);
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const record = {
    id: crypto.randomUUID(),
    applicant: formData.get("applicant").trim(),
    code: formData.get("code").trim(),
    submittedAt: formData.get("submittedAt"),
    dueAt: formData.get("dueAt"),
    status: formData.get("status"),
    priority: formData.get("priority"),
    note: formData.get("note").trim(),
  };

  records.unshift(record);
  saveRecords();
  form.reset();
  renderRecords();
  renderSummary();
});

resetButton.addEventListener("click", () => {
  form.reset();
});

[searchInput, statusFilter, priorityFilter].forEach((element) => {
  element.addEventListener("input", renderRecords);
});

clearFilterButton.addEventListener("click", () => {
  searchInput.value = "";
  statusFilter.value = "all";
  priorityFilter.value = "all";
  renderRecords();
});

clearAllButton.addEventListener("click", () => {
  const confirmed = confirm("Bạn có chắc muốn xoá toàn bộ hồ sơ?");
  if (!confirmed) return;
  records.splice(0, records.length);
  saveRecords();
  renderRecords();
  renderSummary();
});

renderRecords();
renderSummary();
