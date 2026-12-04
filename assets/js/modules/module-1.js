// module-1.js - State Management
// ============================
// Gère l'état global de l'application et la persistence

const createState = () => ({
  apiKey: null,
  chatId: null,
  messages: [],
  agent: null,
  model: "codestral-2508",
  globalMemories: [],
  aiConfig: null, // {name, goal} from wizard
  attachedFile: null  // {type, data, name, mimeType}
});

// Persistence helpers - cookie + localStorage
const setPersistentValue = (key, value, days = 365) => {
  try {
    const date = new Date();
    date.setDate(date.getDate() + days);
    document.cookie = `${key}=${encodeURIComponent(value)};expires=${date.toUTCString()};path=/;SameSite=Strict`;
  } catch (e) {}
  try { localStorage.setItem(`voanh_${key}`, value); } catch (e) {}
};

const getPersistentValue = (key) => {
  try {
    const match = document.cookie.match(`(^|;)\\s*${key}\\s*=\\s*([^;]+)`);
    if (match) return decodeURIComponent(match.pop());
  } catch (e) {}
  try { return localStorage.getItem(`voanh_${key}`); } catch (e) {}
  return null;
};

const deletePersistentValue = (key) => {
  try { document.cookie = `${key}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;SameSite=Strict`; } catch (e) {}
  try { localStorage.removeItem(`voanh_${key}`); } catch (e) {}
};

// Export for use in index.html
window.createState = createState;
window.setPersistentValue = setPersistentValue;
window.getPersistentValue = getPersistentValue;
window.deletePersistentValue = deletePersistentValue;