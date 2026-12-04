// module-11.js - Monetization Enabler Architecture
// ================================================
// Activation de la monétisation sur les réseaux sociaux créés

const createMonetizationEnablerArchitecture = () => ({
  // Statut de monétisation par plateforme
  monetizationStatus: {},

  // Activer la monétisation sur une plateforme
  async enableMonetization(accountId, platform) {
    const platformConfig = this.supportedPlatforms[platform];
    if (!platformConfig) {
      throw new Error(`Plateforme ${platform} non supportée`);
    }

    // Vérifier si le compte remplit les conditions
    const eligibilityCheck = await this.checkMonetizationEligibility(accountId, platform);
    if (!eligibilityCheck.eligible) {
      return {
        success: false,
        reason: eligibilityCheck.reason,
        requirements: eligibilityCheck.requirements,
        nextSteps: this.getEligibilityNextSteps(platform, eligibilityCheck)
      };
    }

    // Enregistrer le passage en mémoire
    const status = {
      accountId,
      platform,
      status: "enabled",
      enabledAt: new Date().getTime(),
      eligibilityVerified: true
    };
    this.monetizationStatus[accountId] = status;

    // Simuler l'activation (en vrai : API platform)
    await new Promise(resolve => setTimeout(resolve, 2000));

    return {
      success: true,
      platform,
      status: "enabled",
      enabledAt: status.enabledAt,
      message: `Monétisation activée avec succès sur ${platformConfig.name}`
    };
  },

  // Vérifier l'éligibilité à la monétisation
  async checkMonetizationEligibility(accountId, platform) {
    // Récupérer les infos du compte depuis mémoire
    const accountMemories = await memory.getRelevant(
      `COMPTE ${platform.toUpperCase()} CRÉÉ`
    );

    if (!accountMemories || accountMemories.length === 0) {
      return { eligible: false, reason: "Compte non trouvé en mémoire" };
    }

    const platformConfig = this.supportedPlatforms[platform];
    const memory = accountMemories[0];

    // Extraire les métriques du mémoire
    const metrics = this.extractMetricsFromMemory(memory, platform);

    // Vérifier les conditions
    const requirements = platformConfig.monetizationRequirements;
    // Récupérer la date de création de manière sécurisée (peut être undefined si non défini)
    const creationDate = memory && memory.created ? memory.created : null;

    const checks = {
      twitter: {
        followerCheck: (metrics.followers || 0) >= requirements.minFollowers,
        tweetCheck: (metrics.tweets || 0) >= requirements.minTweets,
        ageCheck: creationDate ? this.isAccountOldEnough(creationDate) : { eligible: false, daysOld: 0 }
      },
      instagram: {
        followerCheck: (metrics.followers || 0) >= requirements.minFollowers,
        postCheck: (metrics.posts || 0) >= requirements.minPosts,
        ageCheck: creationDate ? this.isAccountOldEnough(creationDate) : { eligible: false, daysOld: 0 }
      },
      youtube: {
        subscriberCheck: (metrics.subscribers || 0) >= requirements.minSubscribers,
        watchHoursCheck: (metrics.watchHours || 0) >= requirements.minWatchHours,
        ageCheck: creationDate ? this.isAccountOldEnough(creationDate) : { eligible: false, daysOld: 0 }
      },
      tiktok: {
        followerCheck: (metrics.followers || 0) >= requirements.minFollowers,
        likeCheck: (metrics.likes || 0) >= requirements.minLikes,
        ageCheck: creationDate ? this.isAccountOldEnough(creationDate) : { eligible: false, daysOld: 0 }
      },
      linkedin: {
        connectionCheck: (metrics.connections || 0) >= requirements.minConnections,
        ageCheck: creationDate ? this.isAccountOldEnough(creationDate) : { eligible: false, daysOld: 0 }
      },
      facebook: {
        followerCheck: (metrics.followers || 0) >= requirements.minFollowers,
        ageCheck: creationDate ? this.isAccountOldEnough(creationDate) : { eligible: false, daysOld: 0 }
      }
    };

    const platformChecks = checks[platform];
    if (!platformChecks) {
      return { eligible: false, reason: "Configuration de vérification manquante" };
    }

    // Tous les checks doivent passer
    const allChecksPass = Object.values(platformChecks).every(check => check.eligible);

    return {
      eligible: allChecksPass,
      reason: allChecksPass ? null : this.getFailureReason(platformChecks, Object.values(platformChecks)),
      requirements: {
        followers: requirements.minFollowers,
        content: requirements.minTweets || requirements.minPosts || requirements.minSubscribers || requirements.minLikes || requirements.minConnections,
        accountAgeDays: requirements.accountAgeDays
      }
    };
  },

  // Extraire les métriques du mémoire
  extractMetricsFromMemory: (memoryContent, platform) => {
    // Parser le contenu mémoire pour extraire les chiffres
    const lines = memoryContent.split("\n");
    const metrics = {};

    lines.forEach(line => {
      const followerMatch = line.match(/Followers? : (\d+)/i);
      if (followerMatch) metrics.followers = parseInt(followerMatch[1]);

      const tweetMatch = line.match(/Tweets? : (\d+)/i);
      if (tweetMatch) metrics.tweets = parseInt(tweetMatch[1]);

      const postMatch = line.match(/Posts? : (\d+)/i);
      if (postMatch) metrics.posts = parseInt(postMatch[1]);

      const subscriberMatch = line.match(/Abonnés? : (\d+)/i);
      if (subscriberMatch) metrics.subscribers = parseInt(subscriberMatch[1]);

      const watchHoursMatch = line.match(/Heures de visionnage : (\d+)/i);
      if (watchHoursMatch) metrics.watchHours = parseInt(watchHoursMatch[1]);

      const likeMatch = line.match(/Likes? : (\d+)/i);
      if (likeMatch) metrics.likes = parseInt(likeMatch[1]);

      const connectionMatch = line.match(/Connections? : (\d+)/i);
      if (connectionMatch) metrics.connections = parseInt(connectionMatch[1]);
    });

    return metrics;
  },

  // Vérifier si le compte est assez vieux
  isAccountOldEnough: (creationDate) => {
    if (!creationDate) return { eligible: false, daysOld: 0 };
    const created = new Date(creationDate);
    const now = new Date();
    const daysOld = Math.floor((now - created) / (1000 * 60 * 60 * 24));
    return { eligible: daysOld >= 30, daysOld };
  },

  // Message d'erreur détaillé
  getFailureReason: (checks, results) => {
    const failures = [];
    checks.forEach((check, i) => {
      if (!checks[i].eligible) {
        failures.push(`${check.label || "Condition"} non remplie`);
      }
    });
    return failures.join(" · ") || "Conditions non remplies";
  },

  // Étapes suivantes pour devenir éligible
  getEligibilityNextSteps: (platform, ineligibilityCheck) => {
    const steps = {
      twitter: [
        "Augmenter les followers à 500+",
        "Publier au moins 5 tweets originaux",
        "Attendre 30 jours depuis la création du compte",
        "Activer la vérification par email"
      ],
      instagram: [
        "Gagner 1000 followers",
        "Publier au moins 5 posts de qualité",
        "Maintenir une activité régulière",
        "Obtenir le bouton de vérification"
      ],
      youtube: [
        "Atteindre 1 000 abonnés",
        "Accumuler 4 000 heures de visionnage",
        "Valider la chaîne avec AdSense",
        "Respecter les guidelines de la communauté"
      ],
      tiktok: [
        "Gagner 1 000 abonnés",
        "Obtenir 10 000 likes sur vos vidéos",
        "Poster régulièrement (3-5 fois/semaine)",
        "Activer le compte Pro"
      ],
      linkedin: [
        "Gagner 500 connections",
        "Compléter votre profil à 100%",
        "Publier régulièrement des articles",
        "Obtenir des recommandations"
      ],
      facebook: [
        "Gagner 10 000 followers/page likes",
        "Publier du contenu engageant régulièrement",
        "Activer les outils de monétisation Facebook",
        "Respecter les policies de monétisation"
      ]
    };
    return steps[platform] || ["Continuer à créer du contenu", "Grow your audience organically"];
  }
});

// Export
window.createMonetizationEnablerArchitecture = createMonetizationEnablerArchitecture;