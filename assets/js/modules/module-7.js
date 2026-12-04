// module-7.js - Setup Wizard
// ==========================
// Gestion du setup wizard pour la configuration initiale de l'IA

const createWizard = () => ({
  steps: 3,
  currentStep: 1,

  // Affiche une étape spécifique du wizard
  showStep: (step) => {
    const container = document.getElementById("wizard-step-container");
    if (!container) return;

    // Cacher toutes les étapes
    document.querySelectorAll(".wizard-step").forEach(s => s.classList.remove("active"));
    
    // Afficher l'étape demandée
    const stepEl = document.getElementById(`wizard-step-${step}`);
    if (stepEl) stepEl.classList.add("active");
  },

  // Passe à l'étape suivante
  nextStep: async (step, data = {}) => {
    if (step > this.steps) {
      // Wizard terminé - cacher et initialiser
      window.hideWizard();
      if (data.name && data.goal) {
        window.state.aiConfig = { name: data.name, goal: data.goal };
        await window.setPersistentValue("aiConfig", JSON.stringify(window.state.aiConfig));
        window.updateBrandName();
        window.toast(`Bienvenue sur ${data.name}!`, "success");
      }
      return;
    }

    this.currentStep = step;
    this.showStep(step);
  },

  // Retour en arrière
  backStep: () => {
    if (this.currentStep > 1) {
      this.currentStep--;
      this.showStep(this.currentStep);
    }
  },

  // Étape 1 : Clé API
  step1: async () => {
    const key = document.getElementById("wizard-api-key")?.value.trim();
    if (!key) {
      window.toast("Clé API requise", "error");
      return false;
    }

    if (!/^[A-Za-z0-9\-_]{20,}$/.test(key)) {
      window.toast("Clé invalide - min. 20 caractères alphanumériques", "error");
      return false;
    }

    // Sauvegarder la clé
    window.setPersistentValue("mistral_api_key", key);
    window.state.apiKey = key;

    // Mise à jour de l'interface
    const apiStatus = document.getElementById("api-status");
    if (apiStatus) {
      apiStatus.innerHTML = '<span class="status-dot"></span>ONLINE';
      apiStatus.className = "status-pill active";
    }

    // Passer à l'étape 2
    this.nextStep(2);
    return true;
  },

  // Étape 2 : Nom et objectif de l'IA
  step2: () => {
    const name = document.getElementById("wizard-ai-name")?.value.trim();
    const goal = document.getElementById("wizard-ai-goal")?.value.trim();

    if (!name || !goal) {
      window.toast("Nom et objectif obligatoires", "error");
      return false;
    }

    // Sauvegarder la configuration IA
    window.state.aiConfig = { name, goal };
    if (window.db) {
      await window.db.put("settings", { id: "aiConfig", value: window.state.aiConfig });
    }

    // Mettre à jour la marque
    window.updateBrandName();

    // Passer à l'étape 3 (génération)
    this.nextStep(3, { name, goal });
    return true;
  },

  // Étape 3 : Génération des agents
  step3: async () => {
    if (!window.state?.aiConfig) {
      window.toast("Configuration IA manquante", "error");
      return;
    }
    if (!window.state?.apiKey) {
      window.toast("Clé API requise", "error");
      return;
    }

    const { name, goal } = window.state.aiConfig;
    window.toast(`Génération de ${name}...`, "info");

    try {
      const agents = await window.apiClient.generateAgents(window.state.apiKey, name, goal, 20);

      // Sauvegarder les agents en IndexedDB
      if (window.db && agents.length > 0) {
        for (const agData of agents) {
          const agent = { id: crypto.randomUUID(), ...agData, primer: "", created: Date.now() };
          await window.db.put("agents", agent);
        }
        window.loadAgents();
      }

      window.toast(`${agents.length} agents générés avec succès!`, "success");
    } catch (err) {
      window.toast(`Erreur génération: ${err.message.slice(0, 100)}`, "error");
    }
  },

  // Ouvre le wizard
  show: () => {
    const overlay = document.getElementById("setup-wizard-overlay");
    if (overlay) overlay.classList.add("active");
  },

  // Ferme le wizard
  hide: () => {
    const overlay = document.getElementById("setup-wizard-overlay");
    if (overlay) overlay.classList.remove("active");
  }
});

// Export
window.createWizard = createWizard;