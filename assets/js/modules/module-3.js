// module-3.js - Mistral AI API Client
// =====================================
// Client pour l'API Mistral AI - chat completions avec gestion d'erreurs

const createAPIClient = (apiKey) => {
  if (!apiKey || apiKey.trim().length < 20) {
    console.warn("Clé API Mistral invalide ou manquante");
  }

  return {
    apiKey: apiKey || null,

    // Envoie un message au modèle Mistral
    chat: async (messages, {
      model = "mistral-large-2512",
      temperature = 0.7,
      maxTokens = 4096,
      topP = 0.95
    } = {}) => {
      if (!this.apiKey) {
        throw new Error("Clé API Mistral non configurée");
      }

      const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${this.apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model,
          messages,
          temperature,
          max_tokens: maxTokens,
          top_p: topP
        })
      });

      if (!response.ok) {
        const errorText = await response.text().slice(0, 300);
        let msg = errorText;
        try {
          const errJSON = JSON.parse(errorText);
          msg = errJSON.message || errJSON.error?.message || errorText;
        } catch (e) {}
        throw new Error(msg);
      }

      return response.json();
    },

    // Génère plusieurs agents spécialisés
    generateAgents: async (apiKey, name, goal, count = 20) => {
      const prompt = `Tu es un expert en IA et en architecture de systèmes multi-agents.

L'utilisateur veut créer une IA personnelle nommée "${name}" avec l'objectif suivant :
"${goal}"

Génère EXACTEMENT ${count} agents spécialisés parfaitement adaptés à ce contexte.
Chaque agent doit avoir une spécialité unique et complémentaire des autres.

Réponds UNIQUEMENT avec un JSON valide, sans markdown, sans texte avant ou après :
{
  "agents": [
    {
      "name": "Nom court de l'agent",
      "desc": "Description courte du rôle (max 100 chars)",
      "instructions": "Instructions détaillées pour cet agent (200-400 mots)",
      "tags": ["tag1", "tag2", "tag3"],
      "style": "concis|detaille|formel|creatif|pedagogique",
      "temperature": 0.7
    }
  ]
}`;

      const res = await this.chat([{ role: "user", content: prompt }], {
        model: "mistral-large-2512",
        temperature: 0.8,
        maxTokens: 8000
      });

      if (!res?.choices?.[0]?.message?.content) {
        throw new Error("Réponse invalide de l'API Mistral");
      }

      const text = res.choices[0].message.content;
      const clean = text.replace(/```json|```/g, "").trim();
      return JSON.parse(clean).agents;
    }
  };
};

// Export
window.createAPIClient = createAPIClient;