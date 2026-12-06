const form = document.getElementById("noteForm");
const companyInput = document.getElementById("company");
const roleInput = document.getElementById("role");
const statusSelect = document.getElementById("statusSelect");
const jobUrlInput = document.getElementById("jobUrl");
const contentInput = document.getElementById("content");
const submitBtn = form.querySelector("button[type='submit']");
const notesList = document.getElementById("notesList");
const foundInInput = document.getElementById("foundIn");
const statusEl = document.getElementById("status");

let editingId = null;

async function loadNotes() {
  const res = await fetch("/notes");
  const notes = await res.json();

  if (!notes || notes.length === 0) {
    notesList.innerHTML = `<p style="color:#64748b;font-size:0.9rem;">No job applications logged yet.</p>`;
    return;
  }

  notesList.innerHTML = notes.map(job => `
  <div class="note-card">
    <div class="note-header">
      <div>
        <h3 class="note-title">${escapeHtml(job.company)} — ${escapeHtml(job.role)}</h3>
        ${job.found_in ? `<span style="font-size:0.8rem;color:#64748b;">Found via: <strong>${escapeHtml(job.found_in)}</strong></span><br>` : ""}
        ${job.job_url ? `<a class="job-link" href="${escapeHtml(job.job_url)}" target="_blank" rel="noopener">View Job Posting ↗</a>` : ""}
      </div>
      <span class="badge badge-${escapeHtml(job.status.split(' ')[0])}">${escapeHtml(job.status)}</span>
    </div>
    ${job.content ? `<p class="note-content">${escapeHtml(job.content)}</p>` : ""}
    <div class="note-actions">
      <button type="button" class="btn-edit" onclick="startEdit(${job.id}, '${escapeAttr(job.company)}', '${escapeAttr(job.role)}', '${escapeAttr(job.status)}', '${escapeAttr(job.found_in)}', '${escapeAttr(job.job_url)}', '${escapeAttr(job.content)}')">Edit</button>
      <button type="button" class="btn-delete" onclick="deleteNote(${job.id})">Delete</button>
    </div>
  </div>
`).join("");
}

form.addEventListener("submit", async (e) => {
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
    showStatus(editingId ? "Application updated!" : "Application saved!");
    resetFormMode();
    loadNotes();
  }
});

function startEdit(id, company, role, status, foundIn, jobUrl, content) {
  editingId = id;
  companyInput.value = company;
  roleInput.value = role;
  statusSelect.value = status;
  foundInInput.value = foundIn;
  jobUrlInput.value = jobUrl;
  contentInput.value = content;
  submitBtn.textContent = `Update Application #${id}`;
  companyInput.focus();
}

async function deleteNote(id) {
  const res = await fetch(`/notes/${id}`, { method: "DELETE" });
  if (res.ok) {
    if (editingId === id) resetFormMode();
    showStatus("Application deleted!");
    loadNotes();
  }
}

function resetFormMode() {
  editingId = null;
  form.reset();
  submitBtn.textContent = "Add Application";
}

function showStatus(msg) {
  statusEl.textContent = msg;
  statusEl.classList.remove("hidden");
  setTimeout(() => statusEl.classList.add("hidden"), 2000);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text || "";
  return div.innerHTML;
}

function escapeAttr(text) {
  return String(text || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n");
}

loadNotes();
