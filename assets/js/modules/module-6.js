// module-6.js - Agent Management
// ==============================
// Gestion complète des agents IA : création, édition, suppression, export/import

const createAgentManager = (db) => ({
  // Charge tous les agents depuis IndexedDB
  loadAgents: async () => {
    if (!db) return [];
    const agents = await db.getAll("agents") || [];
    return agents.sort((a, b) => (b.created || 0) - (a.created || 0));
  },

  // Crée un nouvel agent
  createAgent: async (agentData) => {
    if (!db) return null;

    const agent = {
      id: crypto.randomUUID(),
      created: Date.now(),
      ...agentData,
      updated: Date.now()
    };

    // Validation minimale
    if (!agent.name || !agent.desc) {
      window.toast("Nom et rôle obligatoires", "error");
      return null;
    }

    await db.put("agents", agent);

    // Mise à jour de l'interface
    const sel = document.getElementById("agent-select");
    if (sel) {
      const opt = document.createElement("option");
      opt.value = agent.id;
      opt.textContent = `◈ ${agent.name}`;
      opt.title = agent.desc;
      sel.appendChild(opt);
    }

    window.toast(`Agent "${agent.name}" créé`, "success");
    return agent;
  },

  // Charge un agent par ID
  getAgent: async (id) => {
    if (!db) return null;
    return await db.get("agents", id);
  },

  // Met à jour un agent existant
  updateAgent: async (id, updates) => {
    if (!db) return null;

    const existing = await db.get("agents", id);
    if (!existing) return null;

    const updated = {
      ...existing,
      ...updates,
      updated: Date.now()
    };

    // Validation minimale
    if (!updated.name || !updated.desc) {
      window.toast("Nom et rôle obligatoires", "error");
      return null;
    }

    await db.put("agents", updated);

    // Si c'est l'agent actif, mettre à jour le prompt système
    if (window.state && window.state.agent?.id === id) {
      const sys = (window.state.messages || []).find(m => m.role === "system");
      if (sys) {
        sys.content = buildSystemPrompt();
        await window.saveChat();
        window.renderMessages();
      }
    }

    window.toast(`Agent "${updated.name}" mis à jour`, "success");
    return updated;
  },

  // Supprime un agent
  deleteAgent: async (id) => {
    if (!db) return;

    if (window.confirm("Supprimer cet agent ?")) {
      await db.delete("agents", id);

      // Si c'est l'agent actif, le désactiver
      if (window.state && window.state.agent?.id === id) {
        window.state.agent = null;
        const sel = document.getElementById("agent-select");
        if (sel) sel.value = "";
        const sys = (window.state.messages || []).find(m => m.role === "system");
        if (sys) {
          sys.content = buildSystemPrompt();
          await window.saveChat();
          window.renderMessages();
        }
      }

      // Recharger la liste
      const sel = document.getElementById("agent-select");
      if (sel) {
        const opt = sel.querySelector(`option[value="${id}"]`);
        if (opt) opt.remove();
      }

      window.toast("Agent supprimé", "success");
    }
  },

  // Exporte un agent au format JSON
  exportAgent: async (id) => {
    if (!db) return;

    const agent = await db.get("agents", id);
    if (!agent) return;

    const blob = new Blob([JSON.stringify(agent, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agent-${agent.name.replace(/\s+/g, "-").toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    window.toast(`Agent "${agent.name}" exporté`, "success");
  },

  // Duplique un agent
  duplicateAgentById: async (id) => {
    if (!db) return;

    const agent = await db.get("agents", id);
    if (!agent) return;

    const copy = { ...agent, id: crypto.randomUUID(), name: `${agent.name} (copie)`, created: Date.now() };
    await db.put("agents", copy);

    // Recharger la liste
    const sel = document.getElementById("agent-select");
    if (sel) {
      const opt = document.createElement("option");
      opt.value = copy.id;
      opt.textContent = `◈ ${copy.name}`;
      opt.title = copy.desc;
      sel.appendChild(opt);
    }

    window.toast(`Agent "${copy.name}" dupliqué`, "success");
  },

  // Importe un agent depuis un fichier JSON
  importAgent: async (file) => {
    if (!db || !file) return;

    try {
      const text = await file.text();
      const ag = JSON.parse(text);

      if (!ag.name || !ag.desc) throw new Error("Fichier agent invalide");

      ag.id = crypto.randomUUID();
      ag.created = Date.now();
      ag.updated = Date.now();

      await db.put("agents", ag);

      // Recharger la liste
      const sel = document.getElementById("agent-select");
      if (sel) {
        const opt = document.createElement("option");
        opt.value = ag.id;
        opt.textContent = `◈ ${ag.name}`;
        opt.title = ag.desc;
        sel.appendChild(opt);
      }

      window.toast(`Agent "${ag.name}" importé`, "success");
    } catch (e) {
      window.toast(`Erreur import : ${e.message}`, "error");
    }
  }
});

// Export
window.createAgentManager = createAgentManager;

// Helper: build system prompt from agent state
const buildSystemPrompt = () => {
  const aiName = window.state?.aiConfig?.name || "DUNIA AI";
  let prompt = `You are ${aiName}, a powerful AI assistant. Be precise, professional, and helpful.`;

  if (window.state?.agent) {
    prompt = `[AGENT ${aiName} : ${window.state.agent.name}]\n`;
    prompt += `Rôle : ${window.state.agent.desc || ""}`;
    if (window.state.agent.instructions) prompt += `\n\nInstructions : ${window.state.agent.instructions}`;
    if (window.state.agent.primer) prompt += `\n\nContexte initial : ${window.state.agent.primer}`;
    if (window.state.agent.style) {
      const styleMap = {
        concis: "Réponds de manière concise et directe.",
        detaille: "Réponds de manière exhaustive et détaillée.",
        formel: "Maintiens un ton formel et professionnel.",
        créatif: "Sois créatif et innovant dans tes réponses.",
        pédagogique: "Adopte une approche pédagogique et claire."
      };
      if (styleMap[window.state.agent.style]) {
        prompt += `\n\nStyle : ${styleMap[window.state.agent.style]}`;
      }
    }
    if (window.state.agent.forbidden) prompt += `\n\nINTERDIT DE : ${window.state.agent.forbidden}`;
  }

  const memPrio = window.state?.agent?.memPrio || 3;
  const memLimit = Math.min(memPrio * 2, 8);
  const rel = window.memorySystem?.getRelevant("context", memLimit) || [];
  if (rel.length) prompt += `\n\n[MÉMOIRE GLOBALE ACTIVE]\n${rel.join("\n")}`;

  prompt += "\n\nRéponds dans la langue de l'utilisateur. Sois précis, structuré et professionnel.";
  return prompt;
};