// module-4.js - Renderer / UI Rendering
// ======================================
// Fonctions de rendu DOM pour messages, toasts, interfaces utilisateur

const createRenderer = () => ({
  // Rend la liste des messages dans le chat container
  renderMessages: (messages, containerId = "chat-container") => {
    const c = document.getElementById(containerId);
    if (!c) return;

    if (!messages || messages.length === 0) {
      c.innerHTML = `
        <div class="welcome-banner">
          <div class="wv-logo">DUNIA AI</div>
          <div class="wv-sub">Assistant IA personnelle</div>
          <p>Organisez vos idées, créez vos agents spécialisés, analysez vos projets et automatisez vos tâches avec Mistral AI.</p>
        </div>`;
      return;
    }

    c.innerHTML = "";
    messages.forEach((m) => {
      const div = document.createElement("div");
      div.className = `message ${m.role}`;
      
      // Memory tags
      const memTags = m.memoryUsed && m.memoryUsed.length
        ? `<span class="mem-tag">⬡ MEM×${m.memoryUsed.length}</span>`
        : "";

      // Label (user/assistant/system)
      const label = m.role === "user" 
        ? "▸ VOUS" 
        : `▸ ${m.agent ? (m.agent.name || "DUNIA AI") : "DUNIA AI"}`;

      // Message ID for reference
      const msgId = m.ts || Date.now();

      // Image/audio if present
      const imgHtml = m.imageData
        ? `<div class="msg-image"><img src="${m.imageData}" alt="Image jointe" loading="lazy"></div>`
        : "";

      const audioHtml = m.audioName
        ? `<div style="font-family:var(--font-mono);font-size:10px;color:var(--text-dim);margin-top:4px">🎵 ${m.audioName}</div>`
        : "";

      // Rating only for assistant messages
      const ratingHtml = m.role === "assistant"
        ? `<div class="msg-rating"><span class="rating-label">QUALITÉ</span>${[1,2,3,4,5].map(s => `<button class="rating-star${(m.rating||0)>=s?' active':''}" onclick="rateMessage(${msgId},${s})">★</button>`).join("")}</div>`
        : "";

      // Action buttons (copy, memory, print, rate)
      const memoBtn = m.role === "assistant"
        ? `<button class="msg-action-btn" onclick="saveToMemory(${msgId})">⬡ MÉMO</button>`
        : "";

      const printBtn = m.role === "assistant"
        ? `<button class="msg-action-btn" onclick="window.print()">🖨 PDF</button>`
        : "";

      const ratingHtml2 = m.role === "assistant"
        ? `<div class="msg-rating">${[1,2,3,4,5].map(s => `<button class="rating-star${(m.rating||0)>=s?' active':''}" onclick="rateMessage(${msgId},${s})">★</button>`).join('')}</div>`
        : "";

      div.innerHTML = `
        <div class="msg-label">${label}</div>
        ${imgHtml}${audioHtml}
        <div class="message-content" id="mc-${msgId}">${m.content || ""}</div>
        <div class="msg-meta">
          <span>${new Date(m.ts).toLocaleTimeString('fr-FR', {hour:'2-digit',minute:'2-digit',second:'2-digit'})}</span>
          ${memTags}
        </div>
        ${ratingHtml2}
        <div class="msg-actions">
          <button class="msg-action-btn" onclick="copyMsg(${msgId})">⎘ COPIER</button>
          ${memoBtn}
          ${printBtn}
        </div>`;

      c.appendChild(div);
    });
    // Scroll to bottom
    c.scrollTop = c.scrollHeight;
  },

  // Affiche une notification toast
  showToast: (msg, type = "info") => {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const t = document.createElement("div");
    t.className = `toast ${type}`;
    const icons = { success: "✓", error: "⚠", info: "◈" };
    const iconColor = type === "error" ? "var(--danger)" : type === "success" ? "var(--neon)" : "var(--cyan)";
    t.innerHTML = `<span style="color:${iconColor}">${icons[type]}</span><span>${msg}</span>`;
    container.appendChild(t);
    setTimeout(() => t.remove(), 3800);
  },

  // Met à jour le compteur de contexte
  updateContextMeter: (usedChars, maxChars) => {
    const pct = Math.min(100, Math.round((usedChars / maxChars) * 100));
    const bar = document.getElementById("context-bar");
    const label = document.getElementById("context-label");
    if (bar && label) {
      bar.style.width = `${pct}%`;
      bar.className = `context-bar-fill ${pct > 80 ? "danger" : pct > 60 ? "warn" : ""}`;
      label.textContent = `${pct}%`;
    }
  }
});

// Export
window.createRenderer = createRenderer;