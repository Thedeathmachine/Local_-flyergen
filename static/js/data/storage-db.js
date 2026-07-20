/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Persistent Storage & Template Database Manager (static/js/data/storage-db.js)
 * 
 * Manages reading and writing system settings and design slots.
 * Coordinates between backend APIs and local browser localStorage fallbacks.
 * No HTML tags allowed here.
 */

/**
 * Loads system configurations and dynamic city maps.
 * Prioritizes the local backend API; falls back to localStorage if offline.
 */
function loadSystemAdminSettings() {
  fetch("/api/config/load")
    .then(response => {
      if (!response.ok) throw new Error("Backend server configuration offline.");
      return response.json();
    })
    .then(config => {
      if (config.googleSheetsUrl) {
        CONFIG.assets.googleSheetsUrl = config.googleSheetsUrl;
        const el = document.getElementById("inputGoogleSheetsUrl");
        if (el) el.value = config.googleSheetsUrl;
      }
      if (config.retreatSheetsUrl) {
        CONFIG.assets.retreatSheetsUrl = config.retreatSheetsUrl;
        const el = document.getElementById("inputRetreatSheetsUrl");
        if (el) el.value = config.retreatSheetsUrl;
      }
      if (config.retreatTabName) {
        CONFIG.assets.retreatTabName = config.retreatTabName;
        const el = document.getElementById("inputRetreatTabName");
        if (el) el.value = config.retreatTabName;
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
        const el = document.getElementById("inputGoogleSheetsUrl");
        if (el) el.value = sheetsUrl;
      }
      if (retreatUrl) {
        CONFIG.assets.retreatSheetsUrl = retreatUrl;
        const el = document.getElementById("inputRetreatSheetsUrl");
        if (el) el.value = retreatUrl;
      }
      if (retreatTab) {
        CONFIG.assets.retreatTabName = retreatTab;
        const el = document.getElementById("inputRetreatTabName");
        if (el) el.value = retreatTab;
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
 * Prioritizes local backend write; falls back to localStorage if offline.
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
    if (!response.ok) throw new Error("Backend write failed.");
    return response.json();
  })
  .then(data => {
    showToastNotification(data.message || "Configurations saved successfully!", "success");
    buildCityDropdown();
    closeAdminSettingsModal();
  })
  .catch(error => {
    console.warn("StorageDB: Saving configurations locally to browser state: ", error);
    localStorage.setItem("googleSheetsUrl", sheetsUrl);
    localStorage.setItem("retreatSheetsUrl", retreatUrl);
    localStorage.setItem("retreatTabName", retreatTab);
    localStorage.setItem("cityMap", JSON.stringify(CONFIG.cityMap));
    
    showToastNotification("System configurations saved offline.", "success");
    buildCityDropdown();
    closeAdminSettingsModal();
  });
}

/**
 * Saves a serialized template preset slot.
 * Prioritizes local backend write; falls back to localStorage if offline.
 */
function saveActiveTemplateSlot() {
  const slotNameInput = document.getElementById("slotNameInput");
  const name = slotNameInput.value.trim();
  if (!name) {
    showToastNotification("Please enter a name for the template.", "error");
    return;
  }

  // Package colors, ratios, and decorative assets configurations
  const templatePayload = {
    colors: CONFIG.colors,
    creativeCard: CONFIG.creativeCard,
    retreatCard: CONFIG.retreatCard,
    header: CONFIG.header,
    typography: CONFIG.typography,
    genericShadow: CONFIG.genericShadow,
    layers: {
      bgAssets: CONFIG.layers.bgAssets.map(a => ({ id: a.id, src: a.img ? a.img.src : "", x: a.x, y: a.y, w: a.w, h: a.h, rotation: a.rotation, opacity: a.opacity !== undefined ? a.opacity : 1.0 })),
      fgAssets: CONFIG.layers.fgAssets.map(a => ({ id: a.id, src: a.img ? a.img.src : "", x: a.x, y: a.y, w: a.w, h: a.h, rotation: a.rotation, opacity: a.opacity !== undefined ? a.opacity : 1.0 }))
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
    if (!response.ok) throw new Error("Backend template save failed.");
    return response.json();
  })
  .then(data => {
    slotNameInput.value = "";
    loadSavedTemplatesList();
    showToastNotification(data.message || "Template saved successfully!", "success");
  })
  .catch(error => {
    console.warn("StorageDB: Saving template preset slot to local browser state: ", error);
    const keyName = `template_${CONFIG.modes.active}_${name}`;
    localStorage.setItem(keyName, JSON.stringify(templatePayload));
    
    slotNameInput.value = "";
    loadSavedTemplatesList();
    showToastNotification(`Template '${name}' saved offline successfully.`, "success");
  });
}

/**
 * Loads the list of saved templates for the active mode.
 * Syncs between backend templates list and local browser entries.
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

let activeTemplateName = null;
let lastTemplatesList = [];

/**
 * Helper to display non-blocking custom visual toast notifications.
 */
function showToastNotification(message, type = "success") {
  // Inject spinner/loader styles dynamically if they don't exist yet
  if (!document.getElementById("toastLoaderStyles")) {
    const style = document.createElement("style");
    style.id = "toastLoaderStyles";
    style.textContent = `
      @keyframes toast-spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      .toast-loader {
        animation: toast-spin 0.8s linear infinite;
      }
    `;
    document.head.appendChild(style);
  }

  let container = document.getElementById("customToastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "customToastContainer";
    container.style.position = "fixed";
    container.style.bottom = "24px";
    container.style.right = "24px";
    container.style.zIndex = "99999";
    container.style.display = "flex";
    container.style.flexDirection = "column";
    container.style.gap = "10px";
    container.style.pointerEvents = "none";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.style.pointerEvents = "auto";
  toast.style.minWidth = "300px";
  toast.style.maxWidth = "450px";
  toast.style.padding = "14px 18px";
  toast.style.borderRadius = "10px";
  toast.style.boxShadow = "0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)";
  toast.style.display = "flex";
  toast.style.alignItems = "center";
  toast.style.gap = "12px";
  toast.style.fontFamily = "'Inter', sans-serif";
  toast.style.fontSize = "14px";
  toast.style.fontWeight = "500";
  toast.style.transition = "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)";
  toast.style.transform = "translateX(100px)";
  toast.style.opacity = "0";

  if (type === "success") {
    toast.style.backgroundColor = "#ffffff";
    toast.style.borderLeft = "5px solid #10b981";
    toast.style.color = "#1f2937";
    toast.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:center; width:22px; height:22px; border-radius:50%; background-color:#ecfdf5; color:#10b981; flex-shrink:0;">
        <svg style="width:14px; height:14px; fill:currentColor;" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path></svg>
      </div>
      <div style="flex-grow:1;">${message}</div>
    `;
  } else if (type === "error") {
    toast.style.backgroundColor = "#ffffff";
    toast.style.borderLeft = "5px solid #ef4444";
    toast.style.color = "#1f2937";
    toast.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:center; width:22px; height:22px; border-radius:50%; background-color:#fef2f2; color:#ef4444; flex-shrink:0;">
        <svg style="width:14px; height:14px; fill:currentColor;" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg>
      </div>
      <div style="flex-grow:1;">${message}</div>
    `;
  } else {
    toast.style.backgroundColor = "#ffffff";
    toast.style.borderLeft = "5px solid #3b82f6";
    toast.style.color = "#1f2937";
    toast.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:center; width:22px; height:22px; border-radius:50%; background-color:#eff6ff; color:#3b82f6; flex-shrink:0;">
        <svg style="width:14px; height:14px; fill:currentColor;" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path></svg>
      </div>
      <div style="flex-grow:1;">${message}</div>
    `;
  }

  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.transform = "translateX(0)";
    toast.style.opacity = "1";
  });

  setTimeout(() => {
    toast.style.transform = "translateX(100px)";
    toast.style.opacity = "0";
    setTimeout(() => {
      toast.remove();
      if (container.children.length === 0) {
        container.remove();
      }
    }, 300);
  }, 4000);
}

// Attach showToastNotification globally so other components can access it as well
window.showToastNotification = showToastNotification;

/**
 * Loads the list of saved templates for the active mode.
 * Syncs between backend templates list and local browser entries.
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
      lastTemplatesList = templates;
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
      lastTemplatesList = templates;
      renderTemplatesListUI(templates);
    });
}

function renderTemplatesListUI(templates) {
  lastTemplatesList = templates;
  const listContainer = document.getElementById("savedSlotsList");
  if (!listContainer) return;
  listContainer.innerHTML = "";
  
  const filtered = templates.filter(t => t.mode === CONFIG.modes.active);

  if (filtered.length === 0) {
    listContainer.innerHTML = `<span style="color:var(--text-secondary); font-size:12px;">No saved presets found.</span>`;
    return;
  }

  filtered.forEach(template => {
    const isCurrentlyActive = activeTemplateName === template.name;
    const item = document.createElement("div");
    item.className = "checklist-row";
    item.style.display = "flex";
    item.style.justifyContent = "space-between";
    item.style.alignItems = "center";
    item.style.padding = "10px 14px";
    item.style.borderRadius = "8px";
    item.style.marginBottom = "8px";
    item.style.transition = "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)";
    item.style.cursor = "pointer";
    
    const modeColor = CONFIG.modes.active === "retreat" ? "rgba(20, 184, 166, 1)" : "var(--accent-indigo)";
    const modeBgLight = CONFIG.modes.active === "retreat" ? "rgba(20, 184, 166, 0.08)" : "rgba(99, 102, 241, 0.08)";

    if (isCurrentlyActive) {
      item.style.border = `2px solid ${modeColor}`;
      item.style.backgroundColor = modeBgLight;
    } else {
      item.style.border = "1px solid var(--border-color)";
      item.style.backgroundColor = "var(--surface-card)";
    }
    
    item.onmouseenter = () => {
      if (!isCurrentlyActive) {
        item.style.borderColor = modeColor;
        item.style.backgroundColor = "rgba(241, 245, 249, 0.5)";
      }
    };
    item.onmouseleave = () => {
      if (!isCurrentlyActive) {
        item.style.borderColor = "var(--border-color)";
        item.style.backgroundColor = "var(--surface-card)";
      }
    };

    const contentArea = document.createElement("div");
    contentArea.style.display = "flex";
    contentArea.style.alignItems = "center";
    contentArea.style.gap = "8px";
    contentArea.style.flex = "1";
    contentArea.style.height = "100%";
    contentArea.onclick = () => {
      if (item.getAttribute("data-loading") === "true") return;
      applyTemplatePreset(template, item);
    };

    const labelSpan = document.createElement("span");
    labelSpan.style.fontWeight = isCurrentlyActive ? "700" : "600";
    labelSpan.style.fontSize = "13px";
    labelSpan.style.color = isCurrentlyActive ? modeColor : "var(--text-primary)";
    labelSpan.textContent = template.name;
    contentArea.appendChild(labelSpan);

    if (isCurrentlyActive) {
      const checkSpan = document.createElement("span");
      checkSpan.style.color = modeColor;
      checkSpan.style.display = "inline-flex";
      checkSpan.style.alignItems = "center";
      checkSpan.innerHTML = `<svg style="width:14px;height:14px;fill:currentColor;" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>`;
      contentArea.appendChild(checkSpan);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.style.background = "none";
    deleteBtn.style.color = "var(--text-secondary)";
    deleteBtn.style.fontSize = "18px";
    deleteBtn.style.cursor = "pointer";
    deleteBtn.style.padding = "4px";
    deleteBtn.style.display = "flex";
    deleteBtn.style.alignItems = "center";
    deleteBtn.style.justifyContent = "center";
    deleteBtn.style.borderRadius = "4px";
    deleteBtn.style.transition = "all 0.15s";
    deleteBtn.innerHTML = `&times;`;
    
    deleteBtn.onmouseenter = () => {
      deleteBtn.style.color = "#ef4444";
      deleteBtn.style.backgroundColor = "#fef2f2";
    };
    deleteBtn.onmouseleave = () => {
      deleteBtn.style.color = "var(--text-secondary)";
      deleteBtn.style.backgroundColor = "transparent";
    };
    deleteBtn.onclick = (e) => {
      e.stopPropagation();
      deleteTemplatePreset(template);
    };

    item.appendChild(contentArea);
    item.appendChild(deleteBtn);
    listContainer.appendChild(item);
  });
}

function applyTemplatePreset(template, rowElement) {
  const preset = (typeof template.config === "string") ? JSON.parse(template.config) : template.config;
  if (!preset) return;

  let originalContent = "";
  if (rowElement) {
    rowElement.setAttribute("data-loading", "true");
    const contentArea = rowElement.querySelector("div");
    originalContent = contentArea.innerHTML;
    const modeColor = CONFIG.modes.active === "retreat" ? "rgba(20, 184, 166, 1)" : "var(--accent-indigo)";
    contentArea.innerHTML = `
      <span class="toast-loader" style="margin-right: 8px; display: inline-block; width: 14px; height: 14px; border: 2px solid ${modeColor}; border-top-color: transparent; border-radius: 50%;"></span>
      <span style="font-size:13px; color:var(--text-secondary); font-style:italic;">Applying layout...</span>
    `;
  }

  try {
    if (preset.colors) {
      Object.assign(CONFIG.colors, preset.colors);
      if (preset.colors.headerPillGradient) {
        CONFIG.colors.headerPillGradient = Object.assign(CONFIG.colors.headerPillGradient || {}, preset.colors.headerPillGradient);
      }
    }
    if (preset.creativeCard) Object.assign(CONFIG.creativeCard, preset.creativeCard);
    if (preset.retreatCard) Object.assign(CONFIG.retreatCard, preset.retreatCard);
    if (preset.header) Object.assign(CONFIG.header, preset.header);
    if (preset.typography) Object.assign(CONFIG.typography, preset.typography);
    if (preset.genericShadow) Object.assign(CONFIG.genericShadow, preset.genericShadow);
    
    CONFIG.layers.bgAssets = [];
    CONFIG.layers.fgAssets = [];
    
    const bgPromises = (preset.layers?.bgAssets || []).map(asset => {
      return new Promise(resolve => {
        if (!asset.src) return resolve(null);
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve({
          id: asset.id,
          img,
          x: parseFloat(asset.x) || 0,
          y: parseFloat(asset.y) || 0,
          w: parseFloat(asset.w) || 100,
          h: parseFloat(asset.h) || 100,
          rotation: parseFloat(asset.rotation) || 0,
          opacity: asset.opacity !== undefined ? parseFloat(asset.opacity) : 1.0
        });
        img.onerror = () => resolve(null);
        img.src = asset.src;
      });
    });

    const fgPromises = (preset.layers?.fgAssets || []).map(asset => {
      return new Promise(resolve => {
        if (!asset.src) return resolve(null);
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve({
          id: asset.id,
          img,
          x: parseFloat(asset.x) || 0,
          y: parseFloat(asset.y) || 0,
          w: parseFloat(asset.w) || 100,
          h: parseFloat(asset.h) || 100,
          rotation: parseFloat(asset.rotation) || 0,
          opacity: asset.opacity !== undefined ? parseFloat(asset.opacity) : 1.0
        });
        img.onerror = () => resolve(null);
        img.src = asset.src;
      });
    });

    Promise.all([Promise.all(bgPromises), Promise.all(fgPromises)]).then(([bgs, fgs]) => {
      CONFIG.layers.bgAssets = bgs.filter(Boolean);
      CONFIG.layers.fgAssets = fgs.filter(Boolean);
      
      if (typeof syncSlidersFromConfig === "function") {
        syncSlidersFromConfig();
      }
      triggerCanvasRedraw();
      
      activeTemplateName = template.name;
      renderTemplatesListUI(lastTemplatesList);
      showToastNotification(`Template '${template.name}' applied successfully!`, "success");
    }).catch(err => {
      console.error("Error loading template assets: ", err);
      if (rowElement) {
        rowElement.removeAttribute("data-loading");
        rowElement.querySelector("div").innerHTML = originalContent;
      }
      showToastNotification("Failed to load template layout components.", "error");
    });
  } catch(e) {
    console.error("Failed to apply preset: ", e);
    if (rowElement) {
      rowElement.removeAttribute("data-loading");
      rowElement.querySelector("div").innerHTML = originalContent;
    }
    showToastNotification("Failed to apply template.", "error");
  }
}

function deleteTemplatePreset(template) {
  showCustomConfirm(
    "Delete Template Preset",
    `Are you sure you want to delete the template preset '${template.name}'?`,
    () => {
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
        if (activeTemplateName === template.name) {
          activeTemplateName = null;
        }
        loadSavedTemplatesList();
        showToastNotification(`Template '${template.name}' deleted successfully.`, "success");
      })
      .catch(() => {
        const keyName = `template_${CONFIG.modes.active}_${template.name}`;
        localStorage.removeItem(keyName);
        if (activeTemplateName === template.name) {
          activeTemplateName = null;
        }
        loadSavedTemplatesList();
        showToastNotification(`Template '${template.name}' deleted successfully offline.`, "success");
      });
    }
  );
}
