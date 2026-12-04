// models/model-config.js
// ======================
// Configuration complète des modèles Mistral AI disponibles

const MODELS = [
  // Modèles texte puissants
  { id: "mistral-large-2512", name: "🔥 Mistral Omega — Le Plus Puissant", badge: "🔥 Puissant", desc: "Raisonnement complexe, analyse longue, meilleure qualité", tokens: 50000, ctx: "4M", temp: 0.42 },
  { id: "mistral-medium-2508", name: "⚡ Mistral Zenith — Meilleur Ratio", badge: "⚡ Rapide", desc: "Meilleur rapport qualité/vitesse pour usage quotidien", tokens: 375000, ctx: "-", temp: 0.48 },

  // Modèles code
  { id: "codestral-2508", name: "💻 CodeForge (Codestral) — Code", badge: "💻 Code", desc: "Expert génération et optimisation de code, tous langages", tokens: 50000, ctx: "4M", temp: 0.48 },
  { id: "devstral-2512", name: "💻 DevMind Ultra — Dev Full-Stack", badge: "💻 Dev", desc: "Développement full-stack, architecture, debugging avancé", tokens: 50000, ctx: "4M", temp: 0.48 },
  { id: "devstral-medium-2507", name: "💻 DevPulse Medium — Dev Quotidien", badge: "💻 Dev", desc: "Équilibre parfait pour le développement quotidien", tokens: 50000, ctx: "4M", temp: 0.42 },
  { id: "devstral-small-2507", name: "⚡ DevSpark Lite — Dev Rapide", badge: "⚡ Rapide", desc: "Rapide et léger pour tâches dev simples", tokens: 50000, ctx: "4M", temp: 0.42 },

  // Modèles compacts
  { id: "ministral-8b-2512", name: "⚡ MicroGenius 8B — Usage Quotidien", badge: "⚡ Rapide", desc: "Compact, rapide, parfait pour questions et tâches courantes", tokens: 50000, ctx: "4M", temp: 0.42 },
  { id: "ministral-3b-2512", name: "⚡ NanoMind 3B — Ultra Rapide", badge: "⚡ Ultra", desc: "Ultra-rapide, idéal pour micro-tâches et réponses rapides", tokens: 50000, ctx: "4M", temp: 0.42 },
  { id: "ministral-14b-2512", name: "🔥 MiniTitan 14B — Haute Performance", badge: "🔥 Puissant", desc: "Performance dense, efficacité maximale, meilleur 14B", tokens: 50000, ctx: "4M", temp: 0.42 },

  // Modèles raisonnement
  { id: "magistral-medium-2509", name: "🔥 MagiCore — Raisonnement", badge: "🔥 Raisonnement", desc: "Puissance maîtrisée pour raisonnement et analyse", tokens: 75000, ctx: "1B", temp: 0.48 },
  { id: "magistral-small-2509", name: "⚡ MagiSwift — Raisonnement Rapide", badge: "⚡ Rapid-Reason", desc: "Raisonnement rapide et précis, contexte 1B", tokens: 75000, ctx: "1B", temp: 0.48 },

  // Contexte long
  { id: "mistral-medium-2505", name: "🔥 Mistral Equinox — Contexte Long", badge: "🔥 Long ctx", desc: "Contexte 375k tokens, analyses de longs documents", tokens: 375000, ctx: "-", temp: 0.48 },
  { id: "mistral-small-2506", name: "⚡ Mistral Flash — Instantané", badge: "⚡ Flash", desc: "Réponses instantanées, faible latence, très économique", tokens: 50000, ctx: "4M", temp: 0.42 },
  { id: "mistral-small-2603", name: "⚡ Mistral Nova — Contexte Long", badge: "⚡ Long ctx", desc: "Contexte très large 375k, analyse de longues conversations", tokens: 375000, ctx: "-", temp: 1.44 },

  // Créatif et open source
  { id: "labs-mistral-small-creative", name: "✨ CreatiFlow — Créatif", badge: "✨ Créatif", desc: "Explosion créative pour brainstorming et idées innovantes", tokens: 50000, ctx: "4M", temp: 0.42 },
  { id: "open-mistral-nemo", name: "⚡ Nemo OpenCore — Open Source", badge: "⚡ Open", desc: "Polyvalent, open-source, fiable et gratuit", tokens: 50000, ctx: "4M", temp: 0.42 },

  // Vision et Audio
  { id: "pixtral-12b-2409", name: "👁 Pixtral Vision — Analyse Images", badge: "👁 Vision", desc: "Analyse visuelle multimodale, comprend images et texte", tokens: 50000, ctx: "4M", temp: 0.42, vision: true },
  { id: "pixtral-large-2411", name: "👁 Pixtral OmniSight — Vision Pro", badge: "👁 Vision Pro", desc: "Vision premium, compréhension profonde d'images complexes", tokens: 50000, ctx: "4M", temp: 0.42, vision: true },
  { id: "voxtral-mini-2507", name: "🎵 Voxtral Echo — Audio Léger", badge: "🎵 Audio", desc: "Traitement audio, transcription légère et précise", tokens: 50000, ctx: "4M", temp: 0.42, audio: true },
  { id: "voxtral-small-2507", name: "🎵 Voxtral Sonic — Audio Rapide", badge: "🎵 Audio", desc: "Audio rapide, transcription intelligente multi-langues", tokens: 50000, ctx: "4M", temp: 0.42, audio: true }
];

// Export pour utilisation dans index.html
window.MODELS = MODELS;

// Helper: trouver un modèle par ID
window.findModelById = (id) => MODELS.find(m => m.id === id);

// Helper: vérifier si un modèle supporte la vision
window.isModelVision = (id) => {
  const m = MODELS.find(x => x.id === id);
  return !!(m?.vision);
};

// Helper: vérifier si un modèle supporte l'audio
window.isModelAudio = (id) => {
  const m = MODELS.find(x => x.id === id);
  return !!(m?.audio);
};

// Helper: obtenir les icônes du modèle
window.getModelBadges = (id) => {
  const m = MODELS.find(x => x.id === id);
  if (!m) return "";
  const badges = [];
  if (m.vision) badges.push("👁 Vision");
  if (m.audio) badges.push("🎵 Audio");
  return badges.join(" • ");
};