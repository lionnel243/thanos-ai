// module-13.js - Payment Withdrawer Architecture
// ==============================================
// Gestion du retrait des revenus des réseaux sociaux vers comptes réels

const createPaymentWithdrawerArchitecture = () => ({
  // Méthodes de retrait supportées
  withdrawalMethods: {
    paypal: {
      name: "PayPal",
      minAmount: 100,
      fees: "2.9% + $0.30",
      processingTime: "1-2 business days",
      supportedCurrencies: ["USD", "EUR", "GBP"],
      requirements: ["paypal_email", "verified_account"]
    },
    bank_transfer: {
      name: "Virement Bancaire",
      minAmount: 500,
      fees: "varies by bank (typically $5-15)",
      processingTime: "3-5 business days",
      supportedCurrencies: ["USD", "EUR"],
      requirements: ["bank_name", "account_number", "routing_number", "country"]
    },
    stripe_connect: {
      name: "Stripe Connect",
      minAmount: 10,
      fees: "standard stripe fees (2.9% + $0.30)",
      processingTime: "2-3 business days",
      supportedCurrencies: ["USD", "EUR", "GBP", "CAD"],
      requirements: ["stripe_account_id", "connected_account"]
    },
    banktransfer: {
      name: "Bank Transfer (International)",
      minAmount: 200,
      fees: "3-5% for international",
      processingTime: "5-7 business days",
      supportedCurrencies: ["USD", "EUR", "GBP"],
      requirements: ["iban", "swift/bic", "bank_name", "account_holder_name"]
    }
  },

  // Initier un retrait
  async initiateWithdrawal(accountId, platform, amount, method = "paypal") {
    const methodConfig = this.withdrawalMethods[method];
    if (!methodConfig) {
      throw new Error(`Méthode de retrait ${method} non supportée`);
    }

    // Vérifier le montant minimum
    if (amount < methodConfig.minAmount) {
      return {
        success: false,
        error: `Montant minimum requis : $${methodConfig.minAmount} (vous demandez $${amount})`
      };
    }

    // Vérifier que le compte a suffisamment de revenus
    const revenueData = await this.getAccountRevenueData(accountId);
    const totalRevenue = revenueData.reduce((sum, r) => sum + r.convertedToUSD, 0);

    if (totalRevenue < amount) {
      return {
        success: false,
        error: `Revenus insuffisants : $${totalRevenue.toFixed(2)} disponibles, demande de $${amount}`
      };
    }

    // Enregistrer la demande de retrait en mémoire
    const withdrawalEntry = {
      id: crypto.randomUUID(),
      accountId,
      platform,
      amount,
      currency: "USD",
      method,
      status: "pending",
      requestedAt: new Date().getTime(),
      fees: Math.round(amount * methodConfig.fees.replace("varies by bank", "0.03").replace("3-5%", "0.04") * 100) / 100,
      netAmount: Math.round((amount - (amount * parseFloat(methodConfig.fees.replace("varies by bank", "0.03").replace("3-5%", "0.04")))) * 100) / 100,
      description: `Retrait de $${amount} vers ${methodConfig.name} depuis ${platform}`
    };

    await memory.add(
      `DEMANDRETRAIT : $${amount} vers ${method} le ${new Date().toLocaleDateString('fr-FR')}`,
      ["withdrawal", platform, accountId, method]
    );

    // Simuler le traitement (en vrai : API payment gateway)
    await new Promise(resolve => setTimeout(resolve, 1000));

    return {
      success: true,
      withdrawalId: withdrawalEntry.id,
      amount,
      method,
      fees: withdrawalEntry.fees,
      netAmount: withdrawalEntry.netAmount,
      status: "pending",
      processingTime: methodConfig.processingTime,
      message: `Demande de retrait de $${amount} vers ${methodConfig.name} soumise avec succès`
    };
  },

  // Obtenir les données de revenus d'un compte
  getAccountRevenueData: (accountId) => {
    // Récupérer les entrées de revenue liées à ce compte
    const allRevenue = Object.values(window.createRevenueTrackerArchitecture().revenueStreams || {}).flat() || [];
    return allRevenue.filter(r => r.accountId === accountId);
  },

  // Obtenir l'historique des retraits
  getWithdrawalHistory: (accountId = null) => {
    const allWithdrawals = window.paymentWithdrawer?.withdrawalHistory || [];
    if (accountId) {
      return allWithdrawals.filter(w => w.accountId === accountId);
    }
    return allWithdrawals
      .sort((a, b) => b.requestedAt - a.requestedAt)
      .slice(0, 20);
  },

  // Calculer les gains totaux retirables
  calculateAvailableForWithdrawal: (accountId, platform) => {
    const revenueData = this.getAccountRevenueData(accountId);
    const total = revenueData.reduce((sum, r) => sum + r.convertedToUSD, 0);

    // Soustraire les retraits en cours
    const pendingWithdrawals = this.getWithdrawalHistory(accountId)
      .filter(w => w.status === "pending")
      .reduce((sum, w) => sum + w.amount, 0);

    return {
      totalRevenue: Math.round(total * 100) / 100,
      pendingWithdrawals: Math.round(pendingWithdrawals * 100) / 100,
      available: Math.round((total - pendingWithdrawals) * 100) / 100,
      currency: "USD"
    };
  }
});

// Export
window.createPaymentWithdrawerArchitecture = createPaymentWithdrawerArchitecture;