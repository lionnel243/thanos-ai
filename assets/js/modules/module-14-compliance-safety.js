// module-14.js - Compliance & Safety Architecture
// =================================================
// Veille au respect des conditions d'utilisation et sécurité des comptes

const createComplianceSafetyArchitecture = () => ({
  // Conditions d'utilisation par plateforme
  platformPolicies: {
    twitter: {
      minAge: 13,
      prohibitedContent: ["spam", "hate speech", "illegal content"],
      automationLimits: {
        dailyPosts: 50,
        dailyFollows: 100,
        dailyUnfollows: 50,
        dailyMentions: 20
      },
      monetizationPolicies: "twitter-partner-program-policies",
      verificationRequirements: ["email", "phone"]
    },
    instagram: {
      minAge: 13,
      prohibitedContent: ["spam", "hate speech", "illegal content"],
      automationLimits: {
        dailyPosts: 30,
        dailyFollows: 100,
        dailyUnfollows: 50,
        dailyComments: 30
      },
      monetizationPolicies: "instagram-partner-policies",
      verificationRequirements: ["email", "phone"]
    },
    youtube: {
      minAge: 13,
      prohibitedContent: ["spam", "hate speech", "illegal content", "dangerous content"],
      automationLimits: {
        dailyUploads: 5,
        dailyComments: 100,
        dailyLikes: 500
      },
      monetizationPolicies: "youtube-partner-policies",
      verificationRequirements: ["phone", "adsense"]
    },
    tiktok: {
      minAge: 13,
      prohibitedContent: ["spam", "hate speech", "illegal content", "dangerous challenges"],
      automationLimits: {
        dailyPosts: 3,
        dailyLikes: 500,
        dailyComments: 30
      },
      monetizationPolicies: "tiktok-community-guidelines",
      verificationRequirements: ["phone"]
    },
    linkedin: {
      minAge: 16,
      prohibitedContent: ["spam", "hate speech", "illegal content"],
      automationLimits: {
        dailyPosts: 5,
        dailyConnects: 100,
        dailyEndorsements: 50
      },
      monetizationPolicies: "linkedin-community-policies",
      verificationRequirements: ["email"]
    },
    facebook: {
      minAge: 13,
      prohibitedContent: ["spam", "hate speech", "illegal content"],
      automationLimits: {
        dailyPosts: 50,
        dailyInvites: 100,
        dailyComments: 500
      },
      monetizationPolicies: "facebook-monetization-policies",
      verificationRequirements: ["email"]
    }
  },

  // Vérifier la conformité d'une action
  async checkActionCompliance(platform, actionType, currentState) {
    const policy = this.platformPolicies[platform];
    if (!policy) {
      return { compliant: false, reason: "Politique plateforme inconnue" };
    }

    // Garde de sécurité : s'assurer que currentState est un objet valide
    const state = currentState || {};

    const checks = {};

    switch (actionType) {
      case "post":
        checks.contentViolation = this.checkContentViolation(
          state.content || "",
          policy.prohibitedContent
        );
        checks.automationLimit = this.checkAutomationLimit(
          platform,
          "posts",
          policy.automationLimits.dailyPosts,
          state.todayPosts || 0
        );
        break;

      case "follow":
        checks.automationLimit = this.checkAutomationLimit(
          platform,
          "follows",
          policy.automationLimits.dailyFollows,
          state.todayFollows || 0
        );
        break;

      case "unfollow":
        checks.automationLimit = this.checkAutomationLimit(
          platform,
          "unfollows",
          policy.automationLimits.dailyUnfollows,
          state.todayUnfollows || 0
        );
        break;

      case "comment":
        checks.contentViolation = this.checkContentViolation(
          state.content || "",
          policy.prohibitedContent
        );
        checks.automationLimit = this.checkAutomationLimit(
          platform,
          "comments",
          policy.automationLimits.dailyComments,
          state.todayComments || 0
        );
        break;

      case "monetization_activation":
        checks.policyCompliance = this.checkMonetizationPolicyCompliance(
          platform,
          state.policyStatus
        );
        break;

      default:
        checks.unknownAction = true;
    }

    const allPassed = Object.values(checks).every(check => check.passed === true);
    const totalFailures = Object.values(checks).filter(
      check => check.passed !== true
    ).length;

    return {
      compliant: allPassed,
      violations: this.collectViolations(checks),
      totalViolations: totalFailures,
      details: checks,
      recommendedAction: allPassed ? "proceed" : "review_or_adjust"
    };
  },

  // Vérifier le contenu contre les politiques
  checkContentViolation: (content, prohibitedContent) => {
    if (!content) return { passed: true, violation: null };

    const violations = [];
    prohibitedContent.forEach((forbidden) => {
      const regex = new RegExp(forbidden, "i");
      if (regex.test(content)) {
        violations.push(forbidden);
      }
    });

    return {
      passed: violations.length === 0,
      violation: violations.length > 0 ? violations[0] : null,
      violationCount: violations.length
    };
  },

  // Vérifier les limites d'automatisation
  checkAutomationLimit: (platform, actionType, dailyLimit, currentCount) => {
    const exceeded = currentCount >= dailyLimit;
    return {
      passed: !exceeded,
      violation: exceeded ? `Limite quotidienne dépassée : ${currentCount}/${dailyLimit}` : null,
      remaining: Math.max(0, dailyLimit - currentCount),
      percentage: Math.round((currentCount / dailyLimit) * 100)
    };
  },

  // Vérifier la conformité de la monétisation
  checkMonetizationPolicyCompliance: (platform, policyStatus) => {
    const platformPolicy = this.platformPolicies[platform];
    if (!policyStatus || !platformPolicy) return { passed: false, reason: "Status de politique non disponible" };

    // Vérifications simples : âge du compte, contenu vérifié, etc.
    const checks = {
      accountAge: policyStatus.accountAgeVerified || false,
      contentReviewed: policyStatus.contentReviewed || false,
      requirementsMet: policyStatus.requirementsMet || false
    };

    checks.allPassed = Object.values(checks).every(c => c);
    return checks;
  },

  // Collecter toutes les violations
  collectViolations: (checks) => {
    const violations = [];
    Object.values(checks).forEach(check => {
      if (check.violation && check.violation !== null) {
        violations.push(check.violation);
      }
      if (!check.passed && !check.violation) {
        violations.push(`Limite ou condition non respectée`);
      }
    });
    return violations;
  },

  // Générer un rapport de conformité
  generateComplianceReport: (accountId, platform) => {
    const policy = this.platformPolicies[platform];
    if (!policy) return null;

    return {
      platform,
      reportGenerated: new Date().toISOString(),
      policyVersion: "1.0",
      checks: {
        contentPolicy: "review_required", // ou "compliant"
        automationLimits: "within_limits", // ou "exceeded"
        monetizationPolicy: "pending_review",
        verificationStatus: "pending"
      },
      recommendations: this.getComplianceRecommendations(policy),
      lastUpdated: new Date().toLocaleString('fr-FR')
    };
  },

  // Recommandations de conformité
  getComplianceRecommendations: (policy) => {
    const recs = [];
    if (policy.automationLimits) {
      recs.push({
        title: "Respecter les limites d'automatisation",
        description: `Éviter de dépasser les limites quotidiennes définies par ${policy.name}`,
        priority: "high"
      });
    }
    recs.push({
      title: "Vérifier régulièrement le contenu",
      description: "S'assurer que tout le contenu respecte les guidelines de la plateforme",
      priority: "medium"
    });
    return recs;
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

    // Récupérer les types utilisés récemment
    const recentTypes = agent?.contentHistory?.slice(-3) || [];
    const todayCount = (state.dailyPublishCount[platform] || 0) + (state.dailyVideoCount[platform] || 0);

    // Si already 2 publications aujourd'hui, forcer un type différent
    if (todayCount >= 2 && availableTypes.length > 1) {
      const unusedTypes = availableTypes.filter(
        type => !recentTypes.includes(type)
      );
      return unusedTypes[0] || availableTypes[availableTypes.length - 1];
    }

    // Sinon, sélectionner en évitant les types utilisés récemment
    if (recentTypes.length > 0) {
      const lastType = recentTypes[recentTypes.length - 1];
      const remaining = availableTypes.filter(type => type !== lastType);
      return remaining[0] || availableTypes[0];
    }

    return availableTypes[0];
  }
});

// Export
window.createComplianceSafetyArchitecture = createComplianceSafetyArchitecture;