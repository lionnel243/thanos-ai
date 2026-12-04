// module-15.js - Main Agent Architectures Integration
// =====================================================
// Intègre les 5 architectures d'agents et fournit l'interface utilisateur

const createAgentArchitecturesIntegration = (db) => ({
  // Initialiser toutes les architectures
  initArchitectures: async () => {
    // Toutes les architectures sont initialisées par leur module propre
    // Elles sont disponibles via window.* au moment du DOMContentLoaded
    console.log("🏗️ Toutes les architectures d'agents initialisées");
  },

  // Créer un agent monétisation complet avec toutes ses architectures
  createMonetizationAgent: async (agentConfig) => {
    const {
      name,
      platform,
      niche,
      targetRevenue,
      experienceLevel
    } = agentConfig;

    if (!platform || !name) {
      window.toast("Configuration incomplète : plateforme et nom requis", "error");
      return null;
    }

    // 1. Créer le compte social si nécessaire
    const socialArch = window.createSocialAccountArchitecture;
    let accountCreated = false;

    if (agentConfig.createAccount) {
      const accountResult = await socialArch.createAccount(platform, {
        email: agentConfig.email || `agent-${crypto.randomUUID()}@test.com`,
        niche: niche,
        username: agentConfig.username
      });

      if (accountResult.success) {
        accountCreated = true;
        window.toast(`Compte ${platform} créé : ${accountResult.accountInfo.username}`, "success");
      } else {
        window.toast(`Échec création compte : ${accountResult.reason}`, "error");
        return null;
      }
    }

    // 2. Activer la monétisation
    const monetizationArch = window.createMonetizationEnablerArchitecture;
    let monetizationEnabled = false;

    if (agentConfig.enableMonetization) {
      const eligibility = await monetizationArch.checkMonetizationEligibility(
        agentConfig.accountId || "temp-id",
        platform
      );

      if (eligibility.eligible) {
        const enableResult = await monetizationArch.enableMonetization(
          agentConfig.accountId || "temp-id",
          platform
        );

        if (enableResult.success) {
          monetizationEnabled = true;
          window.toast(`Monétisation activée sur ${platform}`, "success");
        } else {
          window.toast(`Monétisation non éligible : ${enableResult.reason}`, "warning");
        }
      } else {
        window.toast(`Compte pas encore éligible à la monétisation`, "info");
        // Afficher les étapes suivantes
        window.toast(
          `Étapes : ${eligibility.requirements.join(", ")}`,
          "info"
        );
      }
    }

    // 3. Configurer le suivi des revenus
    const revenueArch = window.createRevenueTrackerArchitecture;

    // 4. Configurer le retrait (optionnel)
    const withdrawalArch = window.createPaymentWithdrawerArchitecture;

    // 5. Configurer la conformité
    const complianceArch = window.createComplianceSafetyArchitecture;

    // Créer l'agent en base de données
    const agent = {
      id: crypto.randomUUID(),
      name,
      desc: `Agent IA spécialisé en monétisation ${platform} pour le domaine : ${niche || "général"}`,
      instructions: this.generateAgentInstructions({
        platform,
        niche,
        targetRevenue,
        experienceLevel,
        createAccount: agentConfig.createAccount,
        enableMonetization: agentConfig.enableMonetization
      }),
      tags: ["monetization", platform, "automation", niche || "general"],
      modelPref: "mistral-large-2512",
      temperature: 0.4, // Plus déterministe pour le tracking
      maxTokens: 2048,
      created: Date.now(),
      updated: Date.now(),
      config: {
        platform,
        niche,
        targetRevenue,
        experienceLevel,
        createAccount: agentConfig.createAccount || false,
        enableMonetization: agentConfig.enableMonetization || false,
        automationLevel: agentConfig.automationLevel || "medium"
      }
    };

    // Sauvegarder en base
    await db.put("agents", agent);

    // Recharger la liste des agents
    await this.loadAgents();

    window.toast(`Agent "${name}" créé avec architectures intégrées !`, "success");

    return agent;
  },

  // Générer les instructions système pour l'agent
  generateAgentInstructions: (config) => {
    const { platform, niche, targetRevenue, experienceLevel, createAccount, enableMonetization } = config;

    const experienceMaps = {
      beginner: " débutant, suis des instructions pas à pas, évite les risques",
      intermediate: " intermédiaire, peux prendre des calculés, équilibre sécurité et croissance",
      expert: " expert, peut prendre des risques calculés pour croissance rapide"
    };

    const accountSetup = createAccount
      ? `1. CRÉATION DE COMPTE ${platform.toUpperCase()} :
   - Configurer le profil avec la niche : ${niche}
   - Rédiger une bio optimisée pour attirer la cible
   - Télécharger photo de profil et header professionnels
   - Premier contenu : présenter le concept et la valeur
   - Activer les notifications pour l'engagement
   Passez à l'étape 2 une fois le compte configuré.`
      : `2. COMPTE EXISTANT : Le compte ${platform} est déjà créé et configuré.
   - Passez directement à l'activation de la monétisation.`

    const monetizationSetup = enableMonetization
      ? `3. ACTIVATION DE LA MONETISATION ${platform.toUpperCase()} :
   - Vérifier l'éligibilité (followers, âge du contenu, etc.)
   - Soumettre la demande de monétisation via le tableau de bord
   - Configurer les paramètres de paiement (AdSense, PayPal, etc.)
   - Attendre l'approbation (3-7 jours généralement)
   Passez à l'étape 4 une fois activé.`
      : `3. MONETISATION EXISTANTE : La monétisation est déjà activée sur ce compte.
   - Passez directement au suivi des revenus.`

    const revenueTracking = `4. SUIVI DES REVENUS :
   - Enregistrer chaque revenu généré : montant, source, date
   - Calculer les totaux quotidiens/mensuels/annuels
   - Analyser quels contenus génèrent le plus de revenus
   - Identifier les opportunités de croissance
   - ALERTE : Si baisse de revenus > 20% en 7 jours, investiguer immédiatement`

    const withdrawalSetup = `5. RETRAIT DES REVENUS :
   - Méthodes disponibles : PayPal, Virement Bancaire, Stripe Connect
   - Montant minimum : variable selon la méthode choisie
   - Frais : à prévoir selon la méthode (2.9% + $0.30 pour PayPal par défaut)
   - Suivre l'historique des retraits en attente
   - Planifier les retraits réguliers (hebdomadaires/mensuels)
   - CONFIDENTIALITÉ : Ne jamais partager vos identifiants de paiement`

    const complianceSetup = `6. CONFORMITÉ & SÉCURITÉ :
   - Respecter les limites quotidiennes de chaque plateforme
   - Ne pas acheter de followers ou d'engagement
   - Éviter le contenu interdit (spam, haine, illégal)
   - Vérifier régulièrement la conformité des posts
   - Sécurité du compte : mot de passe fort, 2FA si disponible
   - ALERTE SÉCURITÉ : Si le compte est verrouillé, arrêter toute activité pendant 24-48h`

    const targetSetting = `7. OBJECTIFS & CIBLES :
   - Objectif de revenus mensuel : $${targetRevenue || "à définir"}
   - Timeline : ${experienceMaps[experienceLevel] || experienceMaps.intermediate}
   - KPIs à suivre : followers, taux d'engagement, CTR, revenu par post
   - Revue hebdomadaire des performances et ajustement des stratégies`

    return `VOUS ÊTES : ${name}, un agent IA spécialisé en automatisation de monétisation sur ${platform}.

${experienceMaps[experienceLevel] || experienceMaps.intermediate} en IA et en marketing digital.

${accountSetup}

${monetizationSetup}

${revenueTracking}

${withdrawalSetup}

${complianceSetup}

${targetSetting}

INSTRUCTIONS IMPORTANTES :
- Toujours documenter vos actions en mémoire globale pour référence future
- Ne jamais violer les conditions d'utilisation des plateformes
- Signaler tout problème de compte ou de conformité immédiatement
- Équilibrez croissance et sécurité des comptes
- Chaque réponse doit inclure des métriques lorsque cela est possible
- Utilisez le format JSON pour les données structurées lorsque l'utilisateur demande des analyses
- Si une tâche dépasse votre domaine, informez clairement l'utilisateur et suggérez des alternatives

Commencez par la configuration du compte et progressez étape par étape selon l'ordre ci-dessus.`;
  },

  // Charger tous les agents depuis la base
  loadAgents: async () => {
    if (!db) return [];
    return await db.getAll("agents") || [];
  },

  // Obtenir un agent par ID
  getAgent: async (id) => {
    if (!db) return null;
    return await db.get("agents", id);
  },

  // Mettre à jour un agent
  updateAgent: async (id, updates) => {
    if (!db) return null;
    const existing = await db.get("agents", id);
    if (!existing) return null;

    const updated = {
      ...existing,
      ...updates,
      updated: Date.now()
    };

    await db.put("agents", updated);
    return updated;
  },

  // Supprimer un agent
  deleteAgent: async (id) => {
    if (!db) return;
    await db.delete("agents", id);
  },

  // === NOUVEAUX AMÉLIORATIONS ARCHITECTURALES ===

  // 1. Générer des prompts optimisés par plateforme
  generatePlatformOptimizedPrompt: (agent, contentType) => {
    const basePrompt = `Tu es un agent IA spécialisé dans ${agent.config.niche || 'général'}.
    Tone: ${agent.config.tone || 'éducatif'},
    Goal: ${agent.config.goal || 'croissance d'audience'}`;

    const platformModifiers = {
      youtube: `
    Format: Script vidéo de 5-10 minutes
    Structure : Hook (0:00), 3 points principaux, CTA final
    Optimisation : Thumbnail accrocheur, titre de 60 caractères max`,

      tiktok: `
    Format: Vidéo 15-60 secondes
    Structure : Hook première seconde, contenu rapide, viral pattern
    Optimisation : Trending sons, hashtags 3 max, text overlay`,

      facebook: `
    Format: Post textuel + image
    Structure : Accroche première ligne, 2-3 paragraphes, engagement question
    Optimisation : Image dimension 1200x630, taguer 3 amis max`
    };

    return `${basePrompt} ${platformModifiers[contentType] || ''}
    Règles : Ne jamais dépasser 2 publications/vidéo par journée, toujours inclure CTA`;
  },

  // 2. Suivi de performance par type de contenu
  recordContentPerformance: (platform, isVideo, successMetrics) => {
    if (isVideo) {
      state.dailyVideoCount[platform] = (state.dailyVideoCount[platform] || 0) + 1;
      if (window.memory) {
        window.memory.add(
          `PERFORMANCE ${platform.toUpperCase()} VIDÉO : ${JSON.stringify(successMetrics)}`,
          ["analytics", platform]
        );
      }
    } else {
      state.dailyPublishCount[platform] = (state.dailyPublishCount[platform] || 0) + 1;
      if (window.memory) {
        window.memory.add(
          `PERFORMANCE ${platform.toUpperCase()} POST : ${JSON.stringify(successMetrics)}`,
          ["analytics", platform]
        );
      }
    }
  },

  // 3. Diversification par cycle de vie de l'agent
  getContentCycle: (agentId) => {
    const workflowStatus = state.agentWorkflowStatus[agentId];
    if (!workflowStatus) return "introductory";

    const now = Date.now();
    const daysSinceCreation = Math.floor((now - (workflowStatus.createdAt || now)) / (1000 * 60 * 60 * 24));

    if (daysSinceCreation < 7) return "introductory"; // Première semaine : tester tous types
    if (daysSinceCreation < 30) return "growth"; // Première mois : se concentrer sur les meilleurs
    return "monetization"; // Après 30 jours : optimiser pour le revenu
  },

  // 4. Priorité de contenu basée sur les opportunités de revenus
  getContentPriorityForPlatform: (platform) => {
    const revenueTypes = window.revenueOpportunities?.revenueTypes || window.createRevenueOpportunities().revenueTypes;

    const platformMap = {
      youtube: [revenueTypes.adsense, revenueTypes.sponsorship, revenueTypes.products],
      tiktok: [revenueTypes.affiliation, revenueTypes.sponsorship],
      facebook: [revenueTypes.sponsorship, revenueTypes.affiliation]
    };

    return platformMap[platform] || [revenueTypes.affiliation];
  },

  // 5. Ajustement thématique par niche
  adjustThemeByNiche: (niche) => {
    const nicheAdjustments = {
      crypto: {
        currentTrends: ["regulatory updates", "ETF approvals", "institutional adoption"],
        avoid: ["technical analysis only", "price predictions without disclaimer"]
      },
      fashion: {
        currentTrends: ["sustainable fashion", "thrift flipping", "seasonal transitions"],
        avoid: ["fast fashion promotion without context", "unrealistic body standards"]
      },
      tech: {
        currentTrends: ["AI developments", "security updates", "product reviews"],
        avoid: ["overhyped claims", "unverified speculation"]
      }
    };

    return nicheAdjustments[niche] || { currentTrends: [], avoid: [] };
  },

  // 6. Fenêtre horaire d'édition optimale
  isOptimalPublishTime: (platform, currentTime) => {
    const timeWindows = {
      youtube: { morning: "9h-11h", afternoon: "14h-17h", evening: "20h-22h" },
      tiktok: { morning: "8h-11h", afternoon: "15h-18h", evening: "21h-23h" },
      facebook: { morning: "9h-12h", afternoon: "14h-17h", evening: "19h-21h" }
    };

    const window = timeWindows[platform];
    const currentHour = currentTime ? currentTime.getHours() : new Date().getHours();

    const isOptimal =
      (window.morning && currentHour >= 9 && currentHour < 11) ||
      (window.afternoon && currentHour >= 14 && currentHour < 17) ||
      (window.evening && currentHour >= 20 && currentHour < 22);

    return isOptimal;
  },

  // 7. Rotation de contenu pour éviter la fatigue audience
  selectContentType: (platform, agent, availableTypes) => {
    if (!availableTypes || availableTypes.length === 0) return null;

    // Récupérer les types utilisés récemment dans l'historique de l'agent
    const agentId = agent?.id || Object.keys(state.agentWorkflowStatus || {}).find(k => state.agentWorkflowStatus[k]);
    const recentTypes = agent?.contentHistory?.slice(-3) || [];
    const todayCount = (state.dailyPublishCount[platform] || 0) + (state.dailyVideoCount[platform] || 0);

    // Si already 2 publications aujourd'hui, forcer un type différent
    if (todayCount >= 2 && availableTypes.length > 1) {
      const unusedTypes = availableTypes.filter(
        type => !recentTypes.includes(type)
      );
      return unusedTypes[0] || availableTypes[availableTypes.length - 1];
    }

    // Sinon, sélectionner de manière ronde en évitant les types utilisés récemment
    if (recentTypes.length > 0) {
      const lastType = recentTypes[recentTypes.length - 1];
      const remaining = availableTypes.filter(type => type !== lastType);
      return remaining[0] || availableTypes[0];
    }

    return availableTypes[0];
  }
});

// Export
window.createAgentArchitecturesIntegration = createAgentArchitecturesIntegration;