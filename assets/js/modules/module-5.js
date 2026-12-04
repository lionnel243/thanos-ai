// module-5.js - Global Memory System
// ==================================
// Gère la mémoire globale persistante, le stockage et la pertinence

const createMemorySystem = () => ({
  memories: [],

  // Ajoute une nouvelle mémoire dans IndexedDB et l'état courant
  add: async (content, tags = []) => {
    const entry = {
      id: crypto.randomUUID(),
      content,
      tags: Array.isArray(tags) ? tags : tags.split(",").map(t => t.trim()).filter(Boolean),
      created: Date.now(),
      importance: 1
    };

    // Stockage en mémoire locale
    this.memories.push(entry);

    // Stockage en IndexedDB (via window.db)
    try {
      if (window.db) {
        await window.db.put("global_memory", entry);
      }
    } catch (e) {
      console.warn("Impossible de stocker la mémoire en IndexedDB", e);
    }

    // Mise à jour de l'affichage
    const list = document.getElementById("memory-list");
    if (list) {
      const item = document.createElement("div");
      item.className = "memory-item";
      item.innerHTML = `
        <div class="content">${entry.content}</div>
        <div class="actions"><button onclick="window.memoryDelete('${entry.id}')">✕</button></div>
      `;
      list.appendChild(item);
    }

    return entry;
  },

  // Récupère toutes les mémoires depuis IndexedDB
  getAll: async () => {
    if (!window.db) {
      this.memories = [];
      return [];
    }
    const all = await window.db.getAll("global_memory") || [];
    this.memories = all;
    this.renderMemoryList();
    return all;
  },

  // Efface toutes les mémoires
  clear: async () => {
    if (!window.db) {
      this.memories = [];
      return;
    }
    for (const m of this.memories) {
      await window.db.delete("global_memory", m.id);
    }
    this.memories = [];
    this.renderMemoryList();
    window.toast("Mémoire globale effacée", "success");
  },

  // Recherche de mémoires pertinentes par rapport à une requête
  getRelevant: (query, limit = 5) => {
    if (!this.memories?.length) return [];

    const q = query.toLowerCase();
    return this.memories
      .map(m => ({
        ...m,
        score: (m.content.toLowerCase().includes(q) ? 2 : 0)
          + (m.tags && m.tags.some(t => q.includes(t.toLowerCase())) ? 1 : 0)
          + (m.importance || 1)
      }))
      .filter(m => m.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(m => `[MEM:${(m.tags || []).join(",")}] ${m.content}`);
  },

  // Rend la liste des mémoires dans l'interface
  renderMemoryList: () => {
    const list = document.getElementById("memory-list");
    if (!list) return;

    if (!this.memories?.length) {
      list.innerHTML = '<div style="color:var(--text-dim);font-family:var(--font-mono);font-size:11px;padding:8px 0">Aucune mémoire enregistrée</div>';
      return;
    }

    list.innerHTML = this.memories
      .slice(-12)
      .reverse()
      .map(m => `
        <div class="memory-item">
          <div class="content">${m.content}</div>
          <div class="actions"><button onclick="window.memoryDelete('${m.id}')">✕</button></div>
        </div>
      `).join("");
  }
});

// Export
window.createMemorySystem = createMemorySystem;