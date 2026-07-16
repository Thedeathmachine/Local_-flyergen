/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Persistent Storage & Template Database Manager (static/js/data/storage-db.js)
 * 
 * Manages reading and writing system settings and design slots.
 * Coordinates between Flask backend APIs and local browser localStorage fallbacks.
 * No HTML tags allowed here.
 */

/**
 * Loads system configurations and dynamic city maps.
 * Prioritizes the local Flask API; falls back to localStorage if offline.
 */
function loadLocalSystemSettings() {
  fetch("/api/config/load")
    .then(response => {
      if (!response.ok) throw new Error("Flask server configuration offline.");
      return response.json();
    })
    .then(config => {
      if (config.googleSheetsUrl) {
        CONFIG.assets.googleSheetsUrl = config.googleSheetsUrl;
        document.getElementById("inputGoogleSheetsUrl").value = config.googleSheetsUrl;
      }
      if (config.retreatSheetsUrl) {
        CONFIG.assets.retreatSheetsUrl = config.retreatSheetsUrl;
        document.getElementById("inputRetreatSheetsUrl").value = config.retreatSheetsUrl;
      }
      if (config.retreatTabName) {
        CONFIG.assets.retreatTabName = config.retreatTabName;
        document.getElementById("inputRetreatTabName").value = config.retreatTabName;
      }
      
      // Load cityMap or fall back to defaults if uninitialized
      if (config.cityMap && Object.keys(config.cityMap).length > 0) {
        CONFIG.cityMap = config.cityMap;
      } else {
        CONFIG.cityMap = { "Bangalore": "tabular_bangalore", "Tricity": "tabular_chandigarh", "Delhi": "tabular_delhi" };
      }
      
      buildCityDropdown();
      loadSavedTemplatesList();
    })
    .catch(error => {
      console.warn("StorageDB: Loading configurations from native localStorage: ", error);
      const sheetsUrl = localStorage.getItem("googleSheetsUrl");
      const retreatUrl = localStorage.getItem("retreatSheetsUrl");
      const retreatTab = localStorage.getItem("retreatTabName");
      const savedCityMap = localStorage.getItem("cityMap");
      
      if (sheetsUrl) {
        CONFIG.assets.googleSheetsUrl = sheetsUrl;
        document.getElementById("inputGoogleSheetsUrl").value = sheetsUrl;
      }
      if (retreatUrl) {
        CONFIG.assets.retreatSheetsUrl = retreatUrl;
        document.getElementById("inputRetreatSheetsUrl").value = retreatUrl;
      }
      if (retreatTab) {
        CONFIG.assets.retreatTabName = retreatTab;
        document.getElementById("inputRetreatTabName").value = retreatTab;
      }
      
      if (savedCityMap && savedCityMap !== "{}") {
        CONFIG.cityMap = JSON.parse(savedCityMap);
      } else {
        CONFIG.cityMap = { "Bangalore": "tabular_bangalore", "Tricity": "tabular_chandigarh", "Delhi": "tabular_delhi" };
      }
      
      buildCityDropdown();
      loadSavedTemplatesList();
    });
}

/**
 * Saves Admin configurations permanently.
 * Prioritizes local Flask write; falls back to localStorage if offline.
 */
function saveAdminSettings() {
  const sheetsUrl = document.getElementById("inputGoogleSheetsUrl").value.trim();
  const retreatUrl = document.getElementById("inputRetreatSheetsUrl").value.trim();
  const retreatTab = document.getElementById("inputRetreatTabName").value.trim();
  
  CONFIG.assets.googleSheetsUrl = sheetsUrl;
  CONFIG.assets.retreatSheetsUrl = retreatUrl;
  CONFIG.assets.retreatTabName = retreatTab;

  fetch("/api/config/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      googleSheetsUrl: sheetsUrl,
      retreatSheetsUrl: retreatUrl,
      retreatTabName: retreatTab,
      cityMap: CONFIG.cityMap
    })
  })
  .then(response => {
    if (!response.ok) throw new Error("Flask write failed.");
    return response.json();
  })
  .then(data => {
    alert(data.message);
    buildCityDropdown();
    closeAdminSettingsModal();
  })
  .catch(error => {
    console.warn("StorageDB: Saving configurations locally to browser state: ", error);
    localStorage.setItem("googleSheetsUrl", sheetsUrl);
    localStorage.setItem("retreatSheetsUrl", retreatUrl);
    localStorage.setItem("retreatTabName", retreatTab);
    localStorage.setItem("cityMap", JSON.stringify(CONFIG.cityMap));
    
    alert("System configurations saved offline.");
    buildCityDropdown();
    closeAdminSettingsModal();
  });
}

/**
 * Saves a serialized template preset slot.
 * Prioritizes local Flask write; falls back to localStorage if offline.
 */
function saveActiveTemplateSlot() {
  const slotNameInput = document.getElementById("slotNameInput");
  const name = slotNameInput.value.trim();
  if (!name) {
    alert("Please enter a name for your template.");
    return;
  }

  // Package colors, ratios, and decorative assets configurations
  const templatePayload = {
    colors: CONFIG.colors,
    creativeCard: CONFIG.creativeCard,
    retreatCard: CONFIG.retreatCard,
    layers: {
      bgAssets: CONFIG.layers.bgAssets.map(a => ({ id: a.id, x: a.x, y: a.y, w: a.w, h: a.h, rotation: a.rotation })),
      fgAssets: CONFIG.layers.fgAssets.map(a => ({ id: a.id, x: a.x, y: a.y, w: a.w, h: a.h, rotation: a.rotation }))
    }
  };

  fetch("/api/templates/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: name,
      mode: CONFIG.modes.active,
      config: templatePayload
    })
  })
  .then(response => {
    if (!response.ok) throw new Error("Flask template save failed.");
    return response.json();
  })
  .then(data => {
    slotNameInput.value = "";
    loadSavedTemplatesList();
    alert(data.message);
  })
  .catch(error => {
    console.warn("StorageDB: Saving template preset slot to local browser state: ", error);
    const keyName = `template_${CONFIG.modes.active}_${name}`;
    localStorage.setItem(keyName, JSON.stringify(templatePayload));
    
    slotNameInput.value = "";
    loadSavedTemplatesList();
    alert(`Template '${name}' saved offline to your device!`);
  });
}

/**
 * Loads the list of saved templates for the active mode.
 * Syncs between Flask templates list and local browser entries.
 */
function loadSavedTemplatesList() {
  const listContainer = document.getElementById("savedSlotsList");
  if (!listContainer) return;
  listContainer.innerHTML = "Loading presets...";

  fetch("/api/templates/load")
    .then(response => {
      if (!response.ok) throw new Error();
      return response.json();
    })
    .then(templates => {
      renderTemplatesListUI(templates);
    })
    .catch(() => {
      // Fallback: Read purely from local browser localStorage
      const templates = [];
      const prefix = `template_${CONFIG.modes.active}_`;
      
      for (let i = 0; i < localStorage.length; i++) {
        const keyName = localStorage.key(i);
        if (keyName.startsWith(prefix)) {
          const name = keyName.replace(prefix, "");
          try {
            templates.push({
              name: name,
              mode: CONFIG.modes.active,
              config: JSON.parse(localStorage.getItem(keyName))
            });
          } catch(e) {}
        }
      }
      renderTemplatesListUI(templates);
    });
}

function renderTemplatesListUI(templates) {
  const listContainer = document.getElementById("savedSlotsList");
  if (!listContainer) return;
  listContainer.innerHTML = "";
  
  const filtered = templates.filter(t => t.mode === CONFIG.modes.active);

  if (filtered.length === 0) {
    listContainer.innerHTML = `<span style="color:var(--text-secondary); font-size:12px;">No saved presets found.</span>`;
    return;
  }

  filtered.forEach(template => {
    const item = document.createElement("div");
    item.className = "checklist-row";
    item.style.display = "flex";
    item.style.justifyContent = "space-between";
    item.style.alignItems = "center";
    item.style.padding = "8px 12px";
    item.style.border = "1px solid var(--border-color)";
    item.style.borderRadius = "6px";
    item.style.marginBottom = "8px";
    
    item.innerHTML = `
      <span style="font-weight:600; font-size:13px; cursor:pointer;" id="tpl_load_${template.name}">${template.name}</span>
      <button style="background:none; color:red; font-size:16px;" id="tpl_del_${template.name}">&times;</button>
    `;
    
    item.querySelector(`#tpl_load_${template.name}`).onclick = () => applyTemplatePreset(template);
    item.querySelector(`#tpl_del_${template.name}`).onclick = () => deleteTemplatePreset(template);
    
    listContainer.appendChild(item);
  });
}

function applyTemplatePreset(template) {
  const preset = (typeof template.config === "string") ? JSON.parse(template.config) : template.config;
  if (!preset) return;

  try {
    CONFIG.colors = preset.colors;
    CONFIG.creativeCard = preset.creativeCard;
    CONFIG.retreatCard = preset.retreatCard;
    
    // Reset layers (We will reconstruct image references from IndexedDB later)
    CONFIG.layers.bgAssets = [];
    CONFIG.layers.fgAssets = [];
    
    triggerCanvasRedraw();
    alert(`Template '${template.name}' applied successfully!`);
  } catch(e) {
    console.error("Failed to apply preset: ", e);
  }
}

function deleteTemplatePreset(template) {
  if (!confirm(`Are you sure you want to delete the template preset '${template.name}'?`)) return;

  fetch("/api/templates/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: template.name,
      mode: CONFIG.modes.active
    })
  })
  .then(response => {
    if (!response.ok) throw new Error();
    loadSavedTemplatesList();
  })
  .catch(() => {
    const keyName = `template_${CONFIG.modes.active}_${template.name}`;
    localStorage.removeItem(keyName);
    loadSavedTemplatesList();
  });
}
