// module-9.js - Event Binding & Initialization
// ==============================================
// Initialise tous les écouteurs d'événements et la coordination UI

const createEventBinder = () => ({
  // Initialise tous les binders au DOMContentLoaded
  bind: async () => {
    this.setupThemeSwitcher();
    this.setupMobileMenu();
    this.setupFileUpload();
    this.setupModals();
    this.setupArchives();
    this.setupMemory();
    this.setupDataExport();
    this.setupSendButton();
    this.setupModelSelect();
    this.setupAgentSelect();
    this.setupVoiceDictation();
    this.setupBurgerMenu();
    this.setupContextMeter();
  },

  // Sélecteur de thème
  setupThemeSwitcher: () => {
    const themeSelect = document.getElementById("theme-select");
    if (!themeSelect) return;

    themeSelect.onchange = (e) => {
      document.documentElement.dataset.theme = e.target.value;
      if (window.db) {
        await window.db.put("settings", { id: "theme", value: e.target.value });
      }
    };

    // Appliquer le thème sauvegardé
    const savedTheme = window.getPersistentValue("theme");
    if (savedTheme) {
      document.documentElement.dataset.theme = savedTheme;
      themeSelect.value = savedTheme;
    }
  },

  // Menu mobile (burger)
  setupMobileMenu: () => {
    const burgerBtn = document.getElementById("burger-btn");
    const mobileMenu = document.getElementById("mobile-menu");

    if (!burgerBtn || !mobileMenu) return;

    burgerBtn.onclick = (e) => {
      e.stopPropagation();
      mobileMenu.classList.toggle("open");
    };

    // Fermer au clic outside
    document.addEventListener("click", (e) => {
      if (mobileMenu.classList.contains("open") && !mobileMenu.contains(e.target) && e.target !== burgerBtn) {
        mobileMenu.classList.remove("open");
      }
    });

    // Synchronisation des selects mobiles avec desktop
    const syncMobileSelects = () => {
      const mMod = document.getElementById("model-select-mob");
      const mAgent = document.getElementById("agent-select-mob");
      const mTheme = document.getElementById("theme-select-mob");

      if (mMod) {
        mMod.innerHTML = document.getElementById("model-select").innerHTML;
        mMod.value = window.state?.model || "";
      }
      if (mAgent) {
        mAgent.innerHTML = document.getElementById("agent-select").innerHTML;
        mAgent.value = window.state?.agent?.id || "";
      }
      if (mTheme) mTheme.value = document.documentElement.dataset.theme;
    };

    // Sync au ouverture du menu
    burgerBtn.addEventListener("click", syncMobileSelects);
  },

  // Modals (API, Agent, Data, Wizard)
  setupModals: () => {
    // API Key modal
    const openApiModal = () => {
      document.getElementById("api-modal").classList.add("active");
    };
    const closeApiModal = () => {
      document.getElementById("api-modal").classList.remove("active");
    };

    document.getElementById("open-api-modal")?.onclick = openApiModal;
    document.getElementById("close-api-modal")?.onclick = closeApiModal;
    document.getElementById("close-api-modal-2")?.onclick = closeApiModal;
    document.getElementById("api-modal")?.onclick = (e) => {
      if (e.target === e.currentTarget) closeApiModal();
    };

    // Agent modal
    const openAgentModal = async () => {
      if (window.loadAgents) await window.loadAgents();
      document.getElementById("agent-modal").classList.add("active");
    };
    const closeAgentModal = () => {
      document.getElementById("agent-modal").classList.remove("active");
    };

    document.getElementById("open-agent-modal")?.onclick = openAgentModal;
    document.getElementById("close-agent-modal")?.onclick = closeAgentModal;
    document.getElementById("close-agent-modal-2")?.onclick = closeAgentModal;
    document.getElementById("agent-modal")?.onclick = (e) => {
      if (e.target === e.currentTarget) closeAgentModal();
    };

    // Data modal
    const openDataModal = async () => {
      if (window.computeStats) await window.computeStats();
      document.getElementById("data-modal").classList.add("active");
    };
    const closeDataModal = () => {
      document.getElementById("data-modal").classList.remove("active");
    };

    document.getElementById("open-data-modal")?.onclick = openDataModal;
    document.getElementById("close-data-modal")?.onclick = closeDataModal;
    document.getElementById("close-data-modal-2")?.onclick = closeDataModal;
    document.getElementById("data-modal")?.onclick = (e) => {
      if (e.target === e.currentTarget) closeDataModal();
    };

    // Wizard
    const showWizard = () => {
      document.getElementById("setup-wizard-overlay").classList.add("active");
    };
    const hideWizard = () => {
      document.getElementById("setup-wizard-overlay").classList.remove("active");
    };

    document.getElementById("open-api-modal-mob")?.onclick = () => {
      closeBurger(); document.getElementById("api-modal").classList.add("active");
    };
    document.getElementById("open-agent-modal-mob")?.onclick = async () => {
      closeBurger(); await window.loadAgents(); document.getElementById("agent-modal").classList.add("active");
    };
    document.getElementById("open-data-modal-mob")?.onclick = async () => {
      closeBurger(); if (window.computeStats) await window.computeStats(); document.getElementById("data-modal").classList.add("active");
    };
  },

  // Panels d'archives
  setupArchives: () => {
    const archivesBtn = document.getElementById("archives-btn");
    const archivesPanel = document.getElementById("archives-panel");
    const openArchivesDesktop = document.getElementById("open-archives-desktop");
    const archivesMob = document.getElementById("archives-mob");

    if (!archivesBtn || !archivesPanel) return;

    const openArchivesPanel = () => {
      archivesPanel.classList.add("active");
      if (window.renderArchives) window.renderArchives();
    };

    const closeArchivesPanel = () => {
      archivesPanel.classList.remove("active");
    };

    archivesBtn.onclick = (e) => {
      e.stopPropagation();
      openArchivesPanel();
    };

    openArchivesDesktop?.onclick = openArchivesPanel;
    archivesMob?.onclick = () => {
      closeBurger();
      openArchivesPanel();
    };

    // Fermer au clic outside
    document.addEventListener("click", (e) => {
      if (archivesPanel.classList.contains("active") && !archivesPanel.contains(e.target) &&
        e.target !== archivesBtn && e.target !== openArchivesDesktop && e.target !== archivesMob) {
        closeArchivesPanel();
      }
    });

    // Nouvel archivage
    const archivesNewBtn = document.getElementById("archives-new-btn");
    if (archivesNewBtn) {
      archivesNewBtn.onclick = (e) => {
        e.stopPropagation();
        window.newChat();
        closeArchivesPanel();
      };
    }

    // Recherche archives
    const archivesSearch = document.getElementById("archives-search-input");
    if (archivesSearch) {
      archivesSearch.oninput = (e) => {
        window.archivesSearchQuery = e.target.value;
        if (window.renderArchives) window.renderArchives();
      };
      archivesSearch.onclick = (e) => e.stopPropagation();
    }
  },

  // Mémoire globale
  setupMemory: () => {
    const memoryToggle = document.getElementById("memory-toggle");
    if (!memoryToggle) return;

    memoryToggle.onclick = () => {
      const panel = document.getElementById("memory-panel");
      if (panel) panel.classList.toggle("active");
    };

    // Ajouter mémoire
    const memoryAdd = document.getElementById("memory-add");
    if (memoryAdd && window.memorySystem?.add) {
      memoryAdd.onclick = async () => {
        const txt = document.getElementById("memory-input")?.value.trim();
        if (!txt) return;
        await window.memorySystem.add(txt);
        document.getElementById("memory-input").value = "";
        window.toast("Mémoire ajoutée", "success");

        // Mise à jour du prompt système
        const sys = (window.state?.messages || []).find(m => m.role === "system");
        if (sys && window.buildSystemPrompt) {
          sys.content = window.buildSystemPrompt();
          await window.saveChat();
        }
      };
    }

    // Input Enter pour ajouter mémoire
    const memoryInput = document.getElementById("memory-input");
    if (memoryInput && window.memorySystem) {
      memoryInput.onkeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          if (memoryAdd) memoryAdd.click();
        }
      };
    }

    // Effacer mémoire globale
    const memoryClear = document.getElementById("memory-clear");
    if (memoryClear) {
      memoryClear.onclick = async () => {
        if (window.confirm("Effacer toute la mémoire globale ?")) {
          await window.memorySystem.clear();
        }
      };
    }
  },

  // Exportation/importation de données
  setupDataExport: () => {
    // Export
    const btnExport = document.getElementById("btn-export");
    if (btnExport && window.exportData) {
      btnExport.onclick = () => window.exportData();
    }

    // Suppression totale des données
    const btnClearAll = document.getElementById("btn-clear-all");
    if (btnClearAll) {
      btnClearAll.onclick = async () => {
        if (!window.confirm("⚠ Supprimer TOUTES les données locales DUNIA AI ?")) return;
        const stores = ["chats", "agents", "settings", "global_memory"];
        for (const s of stores) {
          const all = await window.db?.getAll(s) || [];
          for (const r of all) await window.db?.delete(s, r.id);
        }
        window.state = window.createState();
        await window.newChat();
        await window.loadAgents();
        window.renderMemoryList();
        closeDataModal();
        window.toast("Toutes les données supprimées", "success");
      };
    }

    // Import zone
    const dropZone = document.getElementById("import-drop-zone");
    const fileInput = document.getElementById("import-file-input");
    const importPreview = document.getElementById("import-preview");

    if (!dropZone || !fileInput) return;

    let pendingImportFile = null;

    const showImportPreview = async (file) => {
      pendingImportFile = file;
      const filename = document.getElementById("import-filename");
      const fileinfo = document.getElementById("import-fileinfo");
      const summary = document.getElementById("import-summary");

      if (filename) {
        filename.textContent = file.name;
        fileinfo.textContent = `${(file.size / 1024).toFixed(1)} KB — ${new Date(file.lastModified).toLocaleDateString('fr-FR')}`;
      }

      if (summary) {
        summary.textContent = "Analyse en cours…";
      }
      if (importPreview) importPreview.style.display = "block";
      if (dropZone) dropZone.style.opacity = "0.4";

      try {
        const text = await file.text();
        const payload = JSON.parse(text);
        const data = payload.data || payload;

        const nbChats = data.chats?.length || 0;
        const nbAgents = data.agents?.length || 0;
        const nbMems = data.global_memory?.length || 0;
        const exported = payload.exported ? `Sauvegarde du ${new Date(payload.exported).toLocaleString('fr-FR')}` : "Date inconnue";

        if (summary) {
          summary.innerHTML = `
            <strong style="color:var(--neon)">✓ Fichier valide</strong><br>
            ${exported}<br>
            ▸ ${nbChats} conversation(s) &nbsp;|&nbsp; ${nbAgents} agent(s) &nbsp;|&nbsp; ${nbMems} souvenir(s)
          `;
        }
      } catch (e) {
        if (summary) {
          summary.innerHTML = `<span style="color:var(--danger)">⚠ Fichier invalide ou corrompu : ${e.message}</span>`;
        }
        pendingImportFile = null;
      }
    };

    const resetImportUI = () => {
      pendingImportFile = null;
      if (importPreview) importPreview.style.display = "none";
      if (dropZone) dropZone.style.opacity = "1";
      if (fileInput) fileInput.value = "";
    };

    dropZone.onclick = () => fileInput.click();
    dropZone.ondragover = (e) => { e.preventDefault(); dropZone.classList.add("dragover"); };
    dropZone.ondragleave = () => dropZone.classList.remove("dragover");
    dropZone.ondrop = (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragover");
      const file = e.dataTransfer.files[0];
      if (file) showImportPreview(file);
    };
    fileInput.onchange = (e) => {
      const file = e.target.files[0];
      if (file) showImportPreview(file);
    };

    // Confirm import
    const btnImportConfirm = document.getElementById("btn-import-confirm");
    const btnImportCancel = document.getElementById("btn-import-cancel");
    if (btnImportConfirm) {
      btnImportConfirm.onclick = async () => {
        if (!pendingImportFile) return;
        const btn = btnImportConfirm;
        btn.disabled = true;
        btn.innerHTML = '<span class="spin-ring"></span> RESTAURATION…';
        try {
          if (window.importData) await window.importData(pendingImportFile);
          resetImportUI();
          if (window.computeStats) await window.computeStats();
        } finally {
          btn.disabled = false;
          btn.innerHTML = '✓ VALIDER ET RESTAURER';
        }
      };
    }
    if (btnImportCancel) {
      btnImportCancel.onclick = resetImportUI;
    }
  },

  // Bouton d'envoi
  setupSendButton: () => {
    const sendBtn = document.getElementById("send-btn");
    const userInput = document.getElementById("user-input");

    if (!sendBtn || !userInput) return;

    sendBtn.onclick = () => {
      if (window.sendMessage) window.sendMessage();
    };

    userInput.onkeydown = (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (window.sendMessage) window.sendMessage();
      }
    };

    userInput.oninput = () => {
      if (window.autoResizeTextarea) window.autoResizeTextarea();
    };
  },

  // Sélecteur de modèle
  setupModelSelect: () => {
    const modelSelect = document.getElementById("model-select");
    if (!modelSelect) return;

    modelSelect.onchange = (e) => {
      window.state.model = e.target.value;
      if (window.db) {
        await window.db.put("settings", { id: "model", value: e.target.value });
      }

      // Mettre à jour le prompt système
      const sys = (window.state.messages || []).find(m => m.role === "system");
      if (sys && window.buildSystemPrompt) {
        sys.content = window.buildSystemPrompt();
        window.saveChat();
      }

      // Mise à jour du bouton upload selon les capacités du modèle
      const m = window.MODELS?.find(x => x.id === e.target.value);
      const fileBtn = document.getElementById("file-upload-btn");
      if (fileBtn) {
        const canUpload = m?.vision || m?.audio;
        fileBtn.style.opacity = canUpload ? "1" : "0.35";
        fileBtn.title = canUpload
          ? `Joindre un fichier (${m.vision ? "image" : "audio"} supporté)`
          : "Upload disponible avec Pixtral (images) ou Voxtral (audio)";
      }
    };
  },

  // Sélecteur d'agent
  setupAgentSelect: () => {
    const agentSelect = document.getElementById("agent-select");
    if (!agentSelect) return;

    agentSelect.onchange = async (e) => {
      if (!e.target.value) {
        window.state.agent = null;
      } else if (window.db) {
        try {
          window.state.agent = await window.db.get("agents", e.target.value);
        } catch (err) {
          console.error("Erreur chargement agent:", err);
          window.state.agent = null;
        }
      }

      // Mise à jour du prompt système
      const sys = (window.state.messages || []).find(m => m.role === "system");
      if (sys && window.buildSystemPrompt) {
        sys.content = window.buildSystemPrompt();
        await window.saveChat();
        window.renderMessages();
      }
    };
  },

  // Dictée vocale
  setupVoiceDictation: () => {
    const voiceBtn = document.getElementById("voice-btn");
    if (!voiceBtn) return;

    const hasRecognition = "webkitSpeechRecognition" in window || "SpeechRecognition" in window;
    if (hasRecognition) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SR();
      recognition.lang = "fr-FR";
      recognition.continuous = false;
      recognition.interimResults = false;

      let isRecording = false;
      voiceBtn.onclick = () => {
        if (isRecording) {
          recognition.stop();
          return;
        }
        recognition.start();
        isRecording = true;
        voiceBtn.classList.add("recording");
        voiceBtn.title = "Arrêter la dictée";
      };

      recognition.onresult = (e) => {
        const transcript = Array.from(e.results).map(r => r[0].transcript).join("");
        const inp = document.getElementById("user-input");
        if (inp) {
          inp.value += (inp.value ? " " : "") + transcript;
          if (window.autoResizeTextarea) window.autoResizeTextarea();
        }
      };

      recognition.onend = () => {
        isRecording = false;
        voiceBtn.classList.remove("recording");
        voiceBtn.title = "Dictée vocale";
      };

      recognition.onerror = () => {
        isRecording = false;
        voiceBtn.classList.remove("recording");
        window.toast("Dictée vocale indisponible", "error");
      };
    } else if (voiceBtn) {
      voiceBtn.style.display = "none";
    }
  },

  // Menu burger mobile
  setupBurgerMenu: () => {
    const burgerBtn = document.getElementById("burger-btn");
    const mobileMenu = document.getElementById("mobile-menu");

    if (!burgerBtn || !mobileMenu) return;

    burgerBtn.onclick = (e) => {
      e.stopPropagation();
      mobileMenu.classList.toggle("open");
    };

    // Fermer au clic outside
    document.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
    });

    // Synchronisation des selects mobiles
    const syncMobile = () => {
      const mMod = document.getElementById("model-select-mob");
      const mAgent = document.getElementById("agent-select-mob");
      const mTheme = document.getElementById("theme-select-mob");

      if (mMod) {
        mMod.innerHTML = document.getElementById("model-select").innerHTML;
        mMod.value = window.state?.model || "";
      }
      if (mAgent) {
        mAgent.innerHTML = document.getElementById("agent-select").innerHTML;
        mAgent.value = window.state?.agent?.id || "";
      }
      if (mTheme) mTheme.value = document.documentElement.dataset.theme;
    };

    burgerBtn.addEventListener("click", syncMobile);

    // Écouteur pour fermer au clic outside sur le mobile menu
    mobileMenu.addEventListener("click", (e) => e.stopPropagation());
    document.addEventListener("click", () => closeBurger());
  },

  // Compteur de contexte
  setupContextMeter: () => {
    const updateContextMeter = () => {
      try {
        const msgs = (window.state.messages || []).slice(-22);
        const totalChars = msgs.reduce((s, m) => s + (m.content || "").length, 0);
        const model = window.MODELS?.find(m => m.id === window.state.model);
        const maxCtx = (model?.tokens || 50000) * 4;
        const pct = Math.min(100, Math.round((totalChars / maxCtx) * 100));
        const bar = document.getElementById("context-bar");
        const label = document.getElementById("context-label");
        if (bar && label) {
          bar.style.width = `${pct}%`;
          bar.className = `context-bar-fill ${pct > 80 ? "danger" : pct > 60 ? "warn" : ""}`;
          label.textContent = `${pct}%`;
        }
      } catch (e) {}
    };

    // Mise à jour au chargement
    updateContextMeter();

    // Mise à jour après chaque envoi
    const origSend = window.sendMessage;
    if (origSend) {
      window.sendMessage = async () => {
        await origSend();
        updateContextMeter();
      };
    }
  }
});

// Export
window.createEventBinder = createEventBinder;