// module-12.js - Revenue Tracker Architecture
// ============================================
// Suivi de tous les revenus générés par les comptes de réseaux sociaux

const createRevenueTrackerArchitecture = () => ({
  // Structure de suivi des revenus
  revenueStreams: {},

  // Enregistrer un revenu généré
  async recordRevenue(accountId, platform, amount, currency = "USD", source = "organic") {
    const revenueEntry = {
      id: crypto.randomUUID(),
      accountId,
      platform,
      amount,
      currency,
      source, // organic, paid_promotion, affiliate, ad_revenue, etc.
      date: new Date().getTime(),
      convertedToUSD: currency === "USD" ? amount : await this.convertCurrency(amount, currency, "USD"),
      status: "recorded",
      description: this.generateRevenueDescription(platform, amount, source)
    };

    // Enregistrer en mémoire
    await memory.add(
      `REVENUS ${platform.toUpperCase()} : $${amount} ${currency} - ${source}`,
      ["revenue", platform, accountId, source]
    );

    // Mettre à jour les streams
    if (!this.revenueStreams[accountId]) {
      this.revenueStreams[accountId] = [];
    }
    this.revenueStreams[accountId].push(revenueEntry);

    return revenueEntry;
  },

  // Convertir devises (simulé)
  convertCurrency: (amount, fromCurrency, toCurrency) => {
    // Taux de change simulés (en vrai : API)
    const rates = {
      "EUR": 1.08,
      "GBP": 1.27,
      "CAD": 0.73,
      "JPY": 0.0065,
      "CHF": 1.11
    };
    const rate = rates[fromCurrency] || 1;
    return Math.round((amount / rate) * 100) / 100;
  },

  // Calculer les revenus totaux
  calculateTotalRevenue: (accountId = null, platform = null, period = "all") => {
    const streams = Object.values(this.revenueStreams);

    // Filtrer par accountId si spécifié
    let filtered = streams;
    if (accountId) {
      filtered = filtered.filter(s => s.accountId === accountId);
    }

    // Filtrer par platform si spécifié
    if (platform) {
      filtered = filtered.filter(s => s.platform === platform);
    }

    // Filtrer par période si nécessaire (ici on garde tout)
    const total = filtered.reduce((sum, entry) => sum + entry.convertedToUSD, 0);

    // Regrouper par plateforme
    const byPlatform = {};
    filtered.forEach(entry => {
      if (!byPlatform[entry.platform]) byPlatform[entry.platform] = 0;
      byPlatform[entry.platform] += entry.convertedToUSD;
    });

    // Regrouper par source
    const bySource = {};
    filtered.forEach(entry => {
      if (!bySource[entry.source]) bySource[entry.source] = 0;
      bySource[entry.source] += entry.convertedToUSD;
    });

    return {
      total: Math.round(total * 100) / 100,
      byPlatform: Object.fromEntries(
        Object.entries(byPlatform).map(([k, v]) => [k, Math.round(v * 100) / 100])
      ),
      bySource: Object.fromEntries(
        Object.entries(bySource).map(([k, v]) => [k, Math.round(v * 100) / 100])
      ),
      entryCount: filtered.length,
      period: period,
      generatedAt: new Date().toISOString()
    };
  },

  // Générer une description du revenu
  generateRevenueDescription: (platform, amount, source) => {
    const date = new Date().toLocaleDateString('fr-FR');
    const sources = {
      twitter: "Revenue Twitter (affiliation/ads)",
      instagram: "Revenue Instagram (sponsored posts)",
      youtube: "Revenue YouTube (adSense)",
      tiktok: "Revenue TikTok (creator fund)",
      linkedin: "Revenue LinkedIn (content)",
      facebook: "Revenue Facebook (in-stream ads)"
    };
    return `${sources[platform] || "Revenue"} du ${date} : $${amount} (${source})`;
  },

  // Générer un rapport de revenus
  async generateRevenueReport: (accountId = null, period = "monthly") => {
    const totalData = this.calculateTotalRevenue(accountId, null, period);
    const accountInfo = accountId ? await memory.getRelevant(
      `COMPTE ${this.getPlatformFromAccountId(accountId).toUpperCase()} CRÉÉ`
    ) : null;

    return {
      summary: {
        totalRevenue: totalData.total,
        currency: "USD",
        totalEntries: totalData.entryCount,
        period: period,
        generated: new Date().toLocaleString('fr-FR')
      },
      breakdownByPlatform: totalData.byPlatform,
      breakdownBySource: totalData.bySource,
      accountDetails: accountInfo ? {
        platform: this.getPlatformFromAccountId(accountId),
        accountCreated: accountInfo[0]?.created || "inconnu",
        accountStatus: "active"
      } : null,
      topEarningStreams: this.getTopEarningStreams(filtered),
      recommendations: this.generateRevenueRecommendations(totalData)
    };
  },

  // Obtenir la plateforme depuis l'accountId
  getPlatformFromAccountId: (accountId) => {
    const platforms = ["twitter", "instagram", "youtube", "tiktok", "linkedin", "facebook"];
    return platforms.find(p => accountId.includes(p)) || "inconnu";
  },

  // Obtenir les meilleurs streams de revenus
  getTopEarningStreams: (streams) => {
    const sorted = streams
      .sort((a, b) => b.convertedToUSD - a.convertedToUSD)
      .slice(0, 5);
    return sorted.map((s, i) => ({
      rank: i + 1,
      platform: s.platform,
      amount: Math.round(s.convertedToUSD * 100) / 100,
      source: s.source,
      date: new Date(s.date).toLocaleDateString('fr-FR')
    }));
  },

  // Générer des recommandations basées sur les revenus
  generateRevenueRecommendations: (totalData) => {
    const recommendations = [];

    if (totalData.total < 100) {
      recommendations.push({
        type: "growth",
        title: "Augmenter l'audience",
        description: "Focus sur la croissance des followers avant de monétiser davantage",
        priority: "high"
      });
    }

    if (totalData.byPlatform.twitter && totalData.byPlatform.twitter > 50) {
      recommendations.push({
        type: "optimization",
        title: "Optimiser Twitter",
        description: "Twitter génère des revenus significatifs, envisagez des partenariats supplémentaires",
        priority: "medium"
      });
    }

    if (totalData.bySource.affiliation && totalData.bySource.affiliation > totalData.total * 0.6) {
      recommendations.push({
        type: "diversification",
        title: "Diversifier les sources",
        description: "60% vient de l'affiliation, envisagez la publicité ou produits propres",
        priority: "high"
      });
    }

    return recommendations;
  }
});

// Export
window.createRevenueTrackerArchitecture = createRevenueTrackerArchitecture;