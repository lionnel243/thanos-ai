// module-8.js - File Upload & Multi-modal Handling
// ==================================================
// Gère le téléchargement de fichiers (images, audio) et leur intégration dans les messages

const createFileHandler = () => ({
  // Initialise les écouteurs d'événements pour le upload de fichiers
  init: () => {
    const btn = document.getElementById("file-upload-btn");
    const inp = document.getElementById("file-input");
    if (!btn || !inp) return;

    btn.onclick = () => inp.click();
    inp.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const model = window.MODELS?.find(m => m.id === window.state.model);
      const isVision = model?.vision || window.state.model.includes("pixtral");
      const isAudio = model?.audio || window.state.model.includes("voxtral");
      const isImage = file.type.startsWith("image/");
      const isAudioFile = file.type.startsWith("audio/");

      if (isImage && isVision) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          window.attachedFile = { type: "image", data: ev.target.result, name: file.name, mimeType: file.type };
          window.renderer?.updateFilePreview();
        };
        reader.readAsDataURL(file);
      } else if (isAudioFile && isAudio) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          window.attachedFile = { type: "audio", data: ev.target.result, name: file.name, mimeType: file.type };
          window.renderer?.updateFilePreview();
        };
        reader.readAsDataURL(file);
      } else {
        window.toast("Format non supporté. Utilisez Pixtral (images) ou Voxtral (audio)", "error");
      }
      inp.value = "";
    };
  },

  // Efface le fichier attaché
  clearAttachedFile: () => {
    window.attachedFile = null;
    const preview = document.getElementById("file-preview-bar");
    if (preview) preview.remove();
  },

  // Aperçu du fichier sélectionné
  updateFilePreview: () => {
    const area = document.getElementById("input-area");
    if (!window.attachedFile) return;

    let preview = document.getElementById("file-preview-bar");
    if (!preview) {
      preview = document.createElement("div");
      preview.id = "file-preview-bar";
      preview.className = "file-preview";
      area.parentNode.insertBefore(preview, area);
    }

    const icon = window.attachedFile.type === "image" ? "🖼" : "🎵";
    preview.innerHTML = `
      ${icon} <strong style="color:var(--cyan)">${window.attachedFile.name}</strong>
      <button class="file-preview-remove" onclick="window.fileHandler.clearAttachedFile()">✕ Retirer</button>
    `;
  }
});

// Export
window.createFileHandler = createFileHandler;