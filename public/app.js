let allJobs = [];
let activeStatus = "All";
let editingId = null;

const applicationsBody = document.getElementById("applicationsBody");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const statsGrid = document.getElementById("statsGrid");

// Modal elements
const appModal = document.getElementById("appModal");
const modalTitle = document.getElementById("modalTitle");
const openAddModalBtn = document.getElementById("openAddModalBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");
const noteForm = document.getElementById("noteForm");

// Form inputs
const companyInput = document.getElementById("company");
const roleInput = document.getElementById("role");
const statusSelect = document.getElementById("statusSelect");
const foundInInput = document.getElementById("foundIn");
const jobUrlInput = document.getElementById("jobUrl");
const contentInput = document.getElementById("content");
const submitBtn = document.getElementById("submitBtn");
const toastEl = document.getElementById("toast");

// 1. Fetch filtered applications from Go backend + refresh global counters
async function loadJobs() {
  const params = new URLSearchParams();
  if (activeStatus && activeStatus !== "All") {
    params.set("status", activeStatus);
  }
  const query = searchInput.value.trim();
  if (query) {
    params.set("q", query);
  }

  const url = params.toString() ? `/notes?${params.toString()}` : "/notes";
  const res = await fetch(url);
  allJobs = (await res.json()) || [];

  renderTable();
  refreshGlobalCounters();
}

// Keep the 6 top stat cards accurate across ALL applications
async function refreshGlobalCounters() {
  const res = await fetch("/notes");
  const everyJob = (await res.json()) || [];
  const statuses = ["Applied", "Interviewing", "Offer", "Rejected", "Withdrawn"];

  document.getElementById("count-All").textContent = everyJob.length;
  statuses.forEach(st => {
    const count = everyJob.filter(j => normalizeStatus(j.status) === st).length;
    document.getElementById(`count-${st}`).textContent = count;
  });
}

// 2. Update the 6 stat cards
function updateCounters() {
  const statuses = ["Applied", "Interviewing", "Offer", "Rejected", "Withdrawn"];
  document.getElementById("count-All").textContent = allJobs.length;

  statuses.forEach(st => {
    const count = allJobs.filter(j => normalizeStatus(j.status) === st).length;
    document.getElementById(`count-${st}`).textContent = count;
  });
}

// 3. Render rows returned directly from Go + Postgres
function renderTable() {
  if (allJobs.length === 0) {
    applicationsBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center;color:#64748b;padding:2rem;">
          No job applications match your filter.
        </td>
      </tr>
    `;
    return;
  }

  applicationsBody.innerHTML = allJobs.map(job => {
    const currentStatus = normalizeStatus(job.status);
    const dateStr = job.created_at ? job.created_at.slice(0, 10) : "-";

    return `
      <tr>
        <td>
          <div class="company-name">${escapeHtml(job.company)}</div>
          <div class="role-title">${escapeHtml(job.role)}</div>
          ${job.found_in ? `<div class="found-on">Found on: ${escapeHtml(job.found_in)}</div>` : ""}
          ${job.job_url ? `<a class="job-link" href="${escapeHtml(job.job_url)}" target="_blank" rel="noopener">View job posting ↗</a>` : ""}
        </td>
        <td class="date-cell">${escapeHtml(dateStr)}</td>
        <td>
          <div class="status-cell">
            <select id="row-status-${job.id}" class="inline-status">
              ${["Applied", "Interviewing", "Offer", "Rejected", "Withdrawn"]
                .map(opt => `<option value="${opt}" ${currentStatus === opt ? "selected" : ""}>${opt}</option>`)
                .join("")}
            </select>
            <button type="button" class="link-btn link-update" onclick="quickUpdateStatus(${job.id})">Update</button>
          </div>
        </td>
        <td class="notes-cell">
          ${job.content ? escapeHtml(job.content) : `<span class="notes-empty">No notes</span>`}
        </td>
        <td>
          <div class="actions-cell">
            <button type="button" class="link-btn link-edit" onclick="openEditModal(${job.id})">Edit</button>
            <button type="button" class="link-btn link-delete" onclick="deleteJob(${job.id})">Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

// 4. Inline status Update button (PUT /notes/{id})
async function quickUpdateStatus(id) {
  const job = allJobs.find(j => j.id === id);
  if (!job) return;

  const newStatus = document.getElementById(`row-status-${id}`).value;
  const payload = {
    company: job.company,
    role: job.role,
    status: newStatus,
    found_in: job.found_in || "",
    job_url: job.job_url || "",
    content: job.content || ""
  };

  const res = await fetch(`/notes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (res.ok) {
    showToast(`Status updated to ${newStatus}`);
    loadJobs();
  }
}

// 5. Modal Form Submit (POST /notes or PUT /notes/{id})
noteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    company: companyInput.value,
    role: roleInput.value,
    status: statusSelect.value,
    found_in: foundInInput.value,
    job_url: jobUrlInput.value,
    content: contentInput.value
  };

  const url = editingId ? `/notes/${editingId}` : "/notes";
  const method = editingId ? "PUT" : "POST";

  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (res.ok) {
    closeModal();
    showToast(editingId ? "Application updated!" : "Application added!");
    loadJobs();
  }
});

// 6. Delete Application (DELETE /notes/{id})
async function deleteJob(id) {
  const res = await fetch(`/notes/${id}`, { method: "DELETE" });
  if (res.ok) {
    showToast("Application deleted");
    loadJobs();
  }
}

// Stat card filtering
statsGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".stat-card");
  if (!card) return;

  document.querySelectorAll(".stat-card").forEach(c => c.classList.remove("active"));
  card.classList.add("active");
  activeStatus = card.dataset.status;
  loadJobs(); // Now queries Go backend: /notes?status=...
});

searchBtn.addEventListener("click", loadJobs);
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") loadJobs();
});

// Live search & Search button
searchInput.addEventListener("input", renderTable);
searchBtn.addEventListener("click", renderTable);

// Modal controls
openAddModalBtn.addEventListener("click", () => {
  editingId = null;
  noteForm.reset();
  modalTitle.textContent = "Add Application";
  submitBtn.textContent = "Save Application";
  appModal.classList.remove("hidden");
  companyInput.focus();
});

function openEditModal(id) {
  const job = allJobs.find(j => j.id === id);
  if (!job) return;

  editingId = id;
  companyInput.value = job.company || "";
  roleInput.value = job.role || "";
  statusSelect.value = normalizeStatus(job.status);
  foundInInput.value = job.found_in || "";
  jobUrlInput.value = job.job_url || "";
  contentInput.value = job.content || "";

  modalTitle.textContent = "Edit Application";
  submitBtn.textContent = "Update Application";
  appModal.classList.remove("hidden");
  companyInput.focus();
}

function closeModal() {
  appModal.classList.add("hidden");
  editingId = null;
}

closeModalBtn.addEventListener("click", closeModal);
cancelModalBtn.addEventListener("click", closeModal);
appModal.addEventListener("click", (e) => {
  if (e.target === appModal) closeModal();
});

// Helpers
function normalizeStatus(st) {
  if (!st) return "Applied";
  if (st === "Interview" || st === "Technical Test") return "Interviewing";
  return st;
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  setTimeout(() => toastEl.classList.add("hidden"), 2200);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text || "";
  return div.innerHTML;
}

// Initial load
loadJobs();
