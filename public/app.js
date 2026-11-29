const form = document.getElementById("noteForm");
const notesList = document.getElementById("notesList");
const statusEl = document.getElementById("status");

// 1. GET /notes -> Fetch JSON array from Go backend and render cards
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
    </div>
  `).join("");

}

// 2. POST /notes -> Send JSON body to Go backend
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("title").value;
  const content = document.getElementById("content").value;

  const res = await fetch("/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, content })
  });

  if (res.ok) {
    form.reset();
    statusEl.textContent = "Note saved!";
    statusEl.classList.remove("hidden");
    setTimeout(() => statusEl.classList.add("hidden"), 2000);
    loadNotes();
  }
});

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Load notes as soon as the page opens
loadNotes();
