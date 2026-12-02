const form = document.getElementById("noteForm");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const submitBtn = form.querySelector("button[type='submit']");
const notesList = document.getElementById("notesList");
const statusEl = document.getElementById("status");

let editingId = null; // null = creating new note, number = editing existing note

// 1. GET /notes -> Fetch all notes and render cards with Edit & Delete buttons
async function loadNotes() {
  const res = await fetch("/notes");
  const notes = await res.json();

  if (!notes || notes.length === 0) {
    notesList.innerHTML = `<p class="text-slate-500 text-sm">No notes yet. Create one above!</p>`;
    return;
  }

  notesList.innerHTML = notes.map(note => `
    <div class="note-card">
      <div class="note-header">
        <h3 class="note-title">${escapeHtml(note.title)}</h3>
        <span class="note-id">#${note.id}</span>
      </div>
      <p class="note-content">${escapeHtml(note.content)}</p>
      <div class="note-actions">
        <button type="button" class="btn-edit" onclick="startEdit(${note.id}, '${escapeAttr(note.title)}', '${escapeAttr(note.content)}')">Edit</button>
        <button type="button" class="btn-delete" onclick="deleteNote(${note.id})">Delete</button>
      </div>
    </div>
  `).join("");
}

// 2. POST /notes OR PUT /notes/{id}
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = titleInput.value;
  const content = contentInput.value;

  const url = editingId ? `/notes/${editingId}` : "/notes";
  const method = editingId ? "PUT" : "POST";

  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, content })
  });

  if (res.ok) {
    showStatus(editingId ? "Note updated!" : "Note saved!");
    resetFormMode();
    loadNotes();
  }
});

// 3. Fill form with selected note to edit
function startEdit(id, title, content) {
  editingId = id;
  titleInput.value = title;
  contentInput.value = content;
  submitBtn.textContent = `Update Note #${id}`;
  titleInput.focus();
}

// 4. DELETE /notes/{id}
async function deleteNote(id) {
  const res = await fetch(`/notes/${id}`, { method: "DELETE" });
  if (res.ok) {
    if (editingId === id) resetFormMode();
    showStatus("Note deleted!");
    loadNotes();
  }
}

function resetFormMode() {
  editingId = null;
  form.reset();
  submitBtn.textContent = "Save Note";
}

function showStatus(msg) {
  statusEl.textContent = msg;
  statusEl.classList.remove("hidden");
  setTimeout(() => statusEl.classList.add("hidden"), 2000);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function escapeAttr(text) {
  return String(text).replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n");
}

loadNotes();
