/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Core UI & Interface Controller (static/js/core/app-controller.js)
 * 
 * Coordinates page transitions, tab switches, dynamic list building, 
 * checkbox sequencing, and local row image uploads.
 * Also registers dynamic campaign plugins on startup.
 * No HTML tags allowed here.
 */


let customConfirmCallback = null;

window.showCustomConfirm = function(title, message, onConfirm, okButtonText = "Delete") {
  const modal = document.getElementById("customConfirmModal");
  const titleEl = document.getElementById("customConfirmTitle");
  const msgEl = document.getElementById("customConfirmMessage");
  const okBtn = document.getElementById("customConfirmOkBtn");
  
  if (!modal) {
    if (confirm(message)) {
      onConfirm();
    }
    return;
  }
  
  titleEl.textContent = title || "Confirm Action";
  msgEl.textContent = message || "Are you sure you want to proceed?";
  if (okBtn) {
    okBtn.textContent = okButtonText;
    if (okButtonText === "Delete") {
      okBtn.style.backgroundColor = "#ef4444";
      okBtn.style.borderColor = "#ef4444";
    } else {
      okBtn.style.backgroundColor = "var(--accent-indigo)";
      okBtn.style.borderColor = "var(--accent-indigo)";
    }
  }
  
  customConfirmCallback = onConfirm;
  modal.classList.remove("hidden");
};

window.closeCustomConfirm = function(confirmed) {
  const modal = document.getElementById("customConfirmModal");
  if (modal) modal.classList.add("hidden");
  
  if (confirmed && typeof customConfirmCallback === "function") {
    customConfirmCallback();
  }
  customConfirmCallback = null;
};

/* ==========================================================================
   AUTO-SAVE & TEMPLATE MANAGEMENT STATE ENG (DURABLE PERSISTENCE)
   ========================================================================== */

let autoSaveTimeout = null;

function autoSaveConfig() {
  if (autoSaveTimeout) clearTimeout(autoSaveTimeout);
  autoSaveTimeout = setTimeout(() => {
    const serializedConfig = {
      colors: CONFIG.colors,
      modes: CONFIG.modes,
      header: CONFIG.header,
      creativeCard: CONFIG.creativeCard,
      retreatCard: CONFIG.retreatCard,
      typography: CONFIG.typography,
      genericShadow: CONFIG.genericShadow,
      assets: {
        googleSheetsUrl: CONFIG.assets.googleSheetsUrl,
        retreatSheetsUrl: CONFIG.assets.retreatSheetsUrl,
        retreatTabName: CONFIG.assets.retreatTabName,
        brandLogoUrl: CONFIG.assets.brandLogoUrl,
        icons: CONFIG.assets.icons
      },
      layers: {
        bgAssets: (CONFIG.layers.bgAssets || []).map(a => ({
          id: a.id,
          src: a.img ? a.img.src : "",
          x: a.x,
          y: a.y,
          w: a.w,
          h: a.h,
          rotation: a.rotation,
          opacity: a.opacity !== undefined ? a.opacity : 1.0
        })),
        fgAssets: (CONFIG.layers.fgAssets || []).map(a => ({
          id: a.id,
          src: a.img ? a.img.src : "",
          x: a.x,
          y: a.y,
          w: a.w,
          h: a.h,
          rotation: a.rotation,
          opacity: a.opacity !== undefined ? a.opacity : 1.0
        }))
      }
    };

    localStorage.setItem("what_next_last_config", JSON.stringify(serializedConfig));

    fetch("/api/config/autosave", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ config: serializedConfig })
    }).catch(e => console.error("Autosave to server failed: ", e));
  }, 1000);
}

function autoLoadConfig(callback) {
  const localVal = localStorage.getItem("what_next_last_config");
  if (localVal) {
    try {
      const parsed = JSON.parse(localVal);
      applySavedConfig(parsed, callback);
      return;
    } catch(e) {
      console.error("Failed parsing local cached config:", e);
    }
  }

  fetch("/api/config/autoload")
    .then(r => r.json())
    .then(data => {
      if (data && data.config) {
        applySavedConfig(data.config, callback);
      } else {
        if (callback) callback();
      }
    })
    .catch(err => {
      console.error("Autoload from server failed: ", err);
      if (callback) callback();
    });
}

function loadLocalSystemSettings() {
  autoLoadConfig(() => {
    loadSavedTemplatesList();
  });
}

function applySavedConfig(saved, callback) {
  if (!saved) {
    if (callback) callback();
    return;
  }

  if (saved.colors) Object.assign(CONFIG.colors, saved.colors);
  if (saved.modes) Object.assign(CONFIG.modes, saved.modes);
  if (saved.header) Object.assign(CONFIG.header, saved.header);
  if (saved.creativeCard) Object.assign(CONFIG.creativeCard, saved.creativeCard);
  if (saved.retreatCard) Object.assign(CONFIG.retreatCard, saved.retreatCard);
  if (saved.typography) Object.assign(CONFIG.typography, saved.typography);
  if (saved.genericShadow) Object.assign(CONFIG.genericShadow, saved.genericShadow);
  
  if (saved.assets) {
    CONFIG.assets.googleSheetsUrl = saved.assets.googleSheetsUrl || "";
    CONFIG.assets.retreatSheetsUrl = saved.assets.retreatSheetsUrl || "";
    CONFIG.assets.retreatTabName = saved.assets.retreatTabName || "tabular_retreats";
    CONFIG.assets.brandLogoUrl = saved.assets.brandLogoUrl || "";
    if (saved.assets.icons) {
      Object.assign(CONFIG.assets.icons, saved.assets.icons);
    }
  }

  // Load layers as images asynchronously
  const bgPromises = (saved.layers?.bgAssets || []).map(asset => {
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

  const fgPromises = (saved.layers?.fgAssets || []).map(asset => {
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

  Promise.all([Promise.all(bgPromises), Promise.all(fgPromises)]).then(([bgResults, fgResults]) => {
    CONFIG.layers.bgAssets = bgResults.filter(Boolean);
    CONFIG.layers.fgAssets = fgResults.filter(Boolean);

    if (typeof syncSlidersFromConfig === "function") syncSlidersFromConfig();
    if (typeof updateBrandAssetPreviews === "function") updateBrandAssetPreviews();
    
    if (CONFIG.modes.active) {
      const activeMode = CONFIG.modes.active;
      const btnCreative = document.getElementById("btnModeCreative");
      const btnRetreat = document.getElementById("btnModeRetreat");
      if (btnCreative && btnRetreat) {
        if (activeMode === "retreat") {
          btnCreative.style.backgroundColor = "var(--text-secondary)";
          btnRetreat.style.backgroundColor = "var(--accent-indigo)";
        } else {
          btnCreative.style.backgroundColor = "var(--accent-indigo)";
          btnRetreat.style.backgroundColor = "var(--text-secondary)";
        }
      }
    }

    triggerCanvasRedraw();
    if (callback) callback();
  });
}

function saveActiveTemplateSlot() {
  const nameInput = document.getElementById("slotNameInput");
  if (!nameInput) return;
  const name = nameInput.value.trim();
  if (!name) {
    alert("Please enter a name for the template.");
    return;
  }

  const serializedConfig = {
    colors: CONFIG.colors,
    modes: CONFIG.modes,
    header: CONFIG.header,
    creativeCard: CONFIG.creativeCard,
    retreatCard: CONFIG.retreatCard,
    assets: {
      googleSheetsUrl: CONFIG.assets.googleSheetsUrl,
      retreatSheetsUrl: CONFIG.assets.retreatSheetsUrl,
      retreatTabName: CONFIG.assets.retreatTabName,
      brandLogoUrl: CONFIG.assets.brandLogoUrl,
      icons: CONFIG.assets.icons
    },
    layers: {
      bgAssets: (CONFIG.layers.bgAssets || []).map(a => ({
        id: a.id,
        src: a.img ? a.img.src : "",
        x: a.x,
        y: a.y,
        w: a.w,
        h: a.h,
        rotation: a.rotation,
        opacity: a.opacity !== undefined ? a.opacity : 1.0
      })),
      fgAssets: (CONFIG.layers.fgAssets || []).map(a => ({
        id: a.id,
        src: a.img ? a.img.src : "",
        x: a.x,
        y: a.y,
        w: a.w,
        h: a.h,
        rotation: a.rotation,
        opacity: a.opacity !== undefined ? a.opacity : 1.0
      }))
    }
  };

  fetch("/api/templates/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: name,
      mode: CONFIG.modes.active,
      config: serializedConfig
    })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      nameInput.value = "";
      alert(data.message);
      loadSavedTemplatesList();
    } else {
      alert("Error saving template: " + data.error);
    }
  })
  .catch(err => {
    console.error("Template save error:", err);
    alert("Communication error saving template.");
  });
}

function loadSavedTemplatesList() {
  const container = document.getElementById("savedSlotsList");
  if (!container) return;
  container.innerHTML = "Loading templates...";

  fetch("/api/templates/load")
    .then(res => res.json())
    .then(templates => {
      container.innerHTML = "";
      if (!templates || templates.length === 0) {
        container.innerHTML = '<span style="color:var(--text-secondary); font-size:12px;">No templates saved yet.</span>';
        return;
      }

      templates.forEach(tpl => {
        const row = document.createElement("div");
        row.style.display = "flex";
        row.style.alignItems = "center";
        row.style.justifyContent = "space-between";
        row.style.padding = "8px 12px";
        row.style.marginBottom = "8px";
        row.style.border = "1px solid var(--border-color)";
        row.style.borderRadius = "6px";
        row.style.backgroundColor = "white";

        const left = document.createElement("div");
        left.style.display = "flex";
        left.style.flexDirection = "column";

        const title = document.createElement("strong");
        title.textContent = tpl.name;
        title.style.fontSize = "13px";

        const subtitle = document.createElement("span");
        subtitle.textContent = `Mode: ${tpl.mode}`;
        subtitle.style.fontSize = "11px";
        subtitle.style.color = "var(--text-secondary)";

        left.appendChild(title);
        left.appendChild(subtitle);

        const actions = document.createElement("div");
        actions.style.display = "flex";
        actions.style.gap = "6px";

        const applyBtn = document.createElement("button");
        applyBtn.textContent = "Apply";
        applyBtn.className = "btn-primary";
        applyBtn.style.padding = "4px 8px";
        applyBtn.style.fontSize = "11px";
        applyBtn.style.borderRadius = "4px";
        applyBtn.onclick = () => {
          applySavedConfig(tpl.config);
          alert(`Template '${tpl.name}' applied successfully!`);
        };

        const delBtn = document.createElement("button");
        delBtn.innerHTML = "&times;";
        delBtn.style.background = "#ef4444";
        delBtn.style.color = "white";
        delBtn.style.border = "none";
        delBtn.style.borderRadius = "4px";
        delBtn.style.width = "22px";
        delBtn.style.height = "22px";
        delBtn.style.cursor = "pointer";
        delBtn.style.fontSize = "14px";
        delBtn.style.lineHeight = "18px";
        delBtn.onclick = () => {
          showCustomConfirm(
            "Delete Template",
            `Are you sure you want to delete template '${tpl.name}'?`,
            () => {
              fetch("/api/templates/delete", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: tpl.name, mode: tpl.mode })
              })
              .then(res => res.json())
              .then(data => {
                if (data.success) {
                  loadSavedTemplatesList();
                } else {
                  alert("Error deleting template: " + data.error);
                }
              })
              .catch(err => {
                console.error("Template delete error:", err);
              });
            }
          );
        };

        actions.appendChild(applyBtn);
        actions.appendChild(delBtn);

        row.appendChild(left);
        row.appendChild(actions);
        container.appendChild(row);
      });
    })
    .catch(err => {
      console.error("Error loading templates list:", err);
      container.innerHTML = '<span style="color:red; font-size:12px;">Failed to load saved templates.</span>';
    });
}

/**
 * Toggles the main Campaign Mode (Option B).
 */
function switchCampaignMode(mode) {
  CONFIG.modes.active = mode;
  
  const btnCreative = document.getElementById("btnModeCreative");
  const btnRetreat = document.getElementById("btnModeRetreat");
  const cityGroup = document.getElementById("cityControlGroup");
  const listLabel = document.getElementById("listLabel");
  const groupHeight = document.getElementById("groupCardHeight");
  
  const secTextDate = document.getElementById("secTextDate");
  const groupRightPerf = document.getElementById("groupRightPerf");
  const titleLeftPerf = document.getElementById("titleLeftPerf");
  const ctrlLeftPerfXOffset = document.getElementById("ctrlLeftPerfXOffset");
  const ctrlLeftPerfCount = document.getElementById("ctrlLeftPerfCount");

  if (mode === "retreat") {
    btnCreative.style.backgroundColor = "var(--text-secondary)";
    btnRetreat.style.backgroundColor = "var(--accent-indigo)";
    if (cityGroup) cityGroup.classList.add("hidden");
    if (groupHeight) groupHeight.classList.add("hidden");
    if (listLabel) listLabel.textContent = "Select Wellness Retreats (Max 4)";
    
    // Hide panels/sliders that do not apply to Retreat mode
    if (secTextDate) secTextDate.style.display = "none";
    if (groupRightPerf) groupRightPerf.style.display = "none";
    if (titleLeftPerf) titleLeftPerf.textContent = "Horizontal Perforation Divider";
    if (ctrlLeftPerfXOffset) ctrlLeftPerfXOffset.classList.add("hidden");
    if (ctrlLeftPerfCount) ctrlLeftPerfCount.classList.add("hidden");
  } else {
    btnCreative.style.backgroundColor = "var(--accent-indigo)";
    btnRetreat.style.backgroundColor = "var(--text-secondary)";
    if (cityGroup) cityGroup.classList.remove("hidden");
    if (groupHeight) groupHeight.classList.remove("hidden");
    if (listLabel) listLabel.textContent = "Select Workshops (Max 5, In Order of Appearance)";
    
    // Show panels/sliders for Creative mode
    if (secTextDate) secTextDate.style.display = "";
    if (groupRightPerf) groupRightPerf.style.display = "";
    if (titleLeftPerf) titleLeftPerf.textContent = "Left Image Seam";
    if (ctrlLeftPerfXOffset) ctrlLeftPerfXOffset.classList.remove("hidden");
    if (ctrlLeftPerfCount) ctrlLeftPerfCount.classList.remove("hidden");
  }
  
  if (typeof syncSlidersFromConfig === "function") {
    syncSlidersFromConfig();
  }
  
  loadActiveDataList();
}

/**
 * Fetches the appropriate sorted checklist data based on selected mode.
 */
function loadActiveDataList() {
  const mode = CONFIG.modes.active;
  const select = document.getElementById("citySelect");
  const tabName = (mode === "retreat") ? "tabular_retreats" : (select ? select.value : "");

  fetchCampaignData(mode, tabName, (dataList) => {
    // Fallback: If dataList is null (tab missing), Data.js triggers the mock fallback
    if (dataList === null) {
      console.warn(`Tab '${tabName}' not found in Google Sheet. Loading mock data.`);
      const rawMock = (mode === "retreat") ? MOCK_DATA.retreats : MOCK_DATA.workshops;
      APP_DATA.activeList = sortDataChronologically(rawMock);
      renderChecklist(APP_DATA.activeList, mode);
    } else {
      // Filter out empty rows or rows that have NO title/name to prevent untitled entries
      const filtered = dataList.filter(item => {
        const title = (mode === "retreat") ? getRetreatTitle(item) : getWorkshopName(item);
        return title && title.trim() !== "";
      });
      APP_DATA.activeList = sortDataChronologically(filtered);
      renderChecklist(APP_DATA.activeList, mode);
    }
  });
}

function syncAndRefetchSheets() {
  const syncBtn = document.getElementById("btnSyncSheets");
  const originalText = syncBtn ? syncBtn.innerHTML : "🔄 Sync Sheets";
  if (syncBtn) {
    syncBtn.innerHTML = "🔄 Syncing...";
    syncBtn.disabled = true;
  }

  const mode = CONFIG.modes.active;
  const select = document.getElementById("citySelect");
  const tabName = (mode === "retreat") ? "tabular_retreats" : (select ? select.value : "");

  fetchCampaignData(mode, tabName, (dataList) => {
    if (syncBtn) {
      syncBtn.innerHTML = originalText;
      syncBtn.disabled = false;
    }
    if (dataList === null) {
      alert("Failed to sync sheet. Loading mock fallback data.");
      const rawMock = (mode === "retreat") ? MOCK_DATA.retreats : MOCK_DATA.workshops;
      APP_DATA.activeList = sortDataChronologically(rawMock);
      renderChecklist(APP_DATA.activeList, mode);
    } else {
      // Filter out empty rows or rows that have NO title/name to prevent untitled entries
      const filtered = dataList.filter(item => {
        const title = (mode === "retreat") ? getRetreatTitle(item) : getWorkshopName(item);
        return title && title.trim() !== "";
      });
      APP_DATA.activeList = sortDataChronologically(filtered);
      renderChecklist(APP_DATA.activeList, mode);
      alert("Sheets synced and active list updated successfully!");
    }
  }, true);
}

/**
 * Renders the chronological checklist rows dynamically.
 * Integrates the numerical selection indicators [1].
 */
function renderChecklist(dataList, mode) {
  const tbody = document.getElementById("checklistBody");
  if (!tbody) return;
  tbody.innerHTML = "";
  APP_DATA.selectedItems = []; // Reset selection

  dataList.forEach((item, index) => {
    const row = document.createElement("tr");
    row.className = "checklist-row";

    const title = (mode === "retreat") ? (getRetreatTitle(item) || "Untitled Retreat") : (getWorkshopName(item) || "Untitled Workshop");

    // Generate checklist order indicators [1]
    const checkCell = document.createElement("td");
    checkCell.className = "checklist-cell";
    checkCell.style.paddingLeft = "16px";
    checkCell.style.textAlign = "center";
    
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "order-checkbox";
    checkbox.onchange = (e) => handleCheckSelection(e, item, index, mode);
    checkCell.appendChild(checkbox);

    // Generate details cell
    const detailCell = document.createElement("td");
    detailCell.className = "checklist-cell";
    
    const displayLocation = getEventLocation(item) || "N/A";
    const displayDate = item.date || "N/A";
    detailCell.innerHTML = `
      <strong style="display:block; font-size:15px; margin-bottom:4px;">${title}</strong>
      <span style="font-size:12px; color:var(--text-secondary);">${displayDate} | ${displayLocation}</span>
    `;

    // Generate local file upload cell
    const uploadCell = document.createElement("td");
    uploadCell.className = "checklist-cell";
    
    const uploadContainer = document.createElement("div");
    uploadContainer.className = "row-upload-container hidden";
    uploadContainer.id = `uploadContainer_${index}`;

    const previewImg = document.createElement("img");
    previewImg.className = "row-upload-preview";
    previewImg.id = `previewImg_${index}`;
    previewImg.src = "";

    const uploadLabel = document.createElement("label");
    uploadLabel.className = "file-input-label";
    uploadLabel.textContent = "Upload Image";

    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.className = "file-input-hidden";
    fileInput.onchange = (e) => handleRowImageUpload(e, index, item);

    uploadLabel.appendChild(fileInput);
    uploadContainer.appendChild(previewImg);
    uploadContainer.appendChild(uploadLabel);
    uploadCell.appendChild(uploadContainer);

    row.appendChild(checkCell);
    row.appendChild(detailCell);
    row.appendChild(uploadCell);
    tbody.appendChild(row);
  });
}

/**
 * Tracks the exact order in which the checkboxes are checked (Selection Sequence).
 */
function handleCheckSelection(e, item, index, mode) {
  const uploadBox = document.getElementById(`uploadContainer_${index}`);
  const checkbox = e.target;
  
  if (checkbox.checked) {
    if (uploadBox) uploadBox.classList.remove("hidden");
    
    // Track the order checked
    APP_DATA.selectedItems.push(item);
    
    // Set the circular box display text to its exact 1-based order index [1]
    checkbox.setAttribute("data-order", APP_DATA.selectedItems.length);
  } else {
    if (uploadBox) uploadBox.classList.add("hidden");
    
    // Remove item and re-adjust tracked order
    const i = APP_DATA.selectedItems.indexOf(item);
    if (i !== -1) {
      APP_DATA.selectedItems.splice(i, 1);
    }
    
    checkbox.removeAttribute("data-order");
    
    // DYNAMIC RECALCULATION [1]:
    // Go through all checked checkboxes and update their displayed order number
    recalculateChecklistIndices(mode);
  }
}

/**
 * Iterates through the active checklist table and dynamically updates 
 * the displayed circular indices (1, 2, 3...) to keep the sequence gap-free [1].
 */
function recalculateChecklistIndices(mode) {
  const tbody = document.getElementById("checklistBody");
  if (!tbody) return;
  
  const rows = tbody.querySelectorAll(".checklist-row");
  rows.forEach(row => {
    const checkbox = row.querySelector("input[type='checkbox']");
    if (checkbox && checkbox.checked) {
      // Find this item's new index in the selectedItems array
      const detailCell = row.querySelector(".checklist-cell:nth-child(2)");
      const title = detailCell.querySelector("strong").textContent;
      
      const itemIndex = APP_DATA.selectedItems.findIndex(item => {
        const itemTitle = (mode === "retreat") ? getRetreatTitle(item) : getWorkshopName(item);
        return (itemTitle || "").toUpperCase() === title.toUpperCase();
      });
      
      if (itemIndex !== -1) {
        checkbox.setAttribute("data-order", itemIndex + 1);
      }
    }
  });
}

/**
 * Handles reading local images and saving them temporarily as base64 on-the-go.
 */
function handleRowImageUpload(e, index, item) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(evt) {
    const preview = document.getElementById(`previewImg_${index}`);
    if (preview) preview.src = evt.target.result;
    item.customImageBase64 = evt.target.result;
  };
  reader.readAsDataURL(file);
}

/* ==========================================================================
   LAYER TRANSITIONS & STUDIO RENDERS
   ========================================================================== */

function generateCampaignPreview() {
  const limit = (CONFIG.modes.active === "retreat") ? 4 : 5;
  if (APP_DATA.selectedItems.length < 2 || APP_DATA.selectedItems.length > limit) {
    alert(`Please select between 2 and ${limit} items to generate a campaign.`);
    return;
  }

  // Transition Views from Setup (Layer 1) to Studio Workspace (Layer 2)
  document.getElementById("setupLayer").classList.add("hidden");
  document.getElementById("studioLayer").classList.remove("hidden");
  
  // Reveal the floating workspace toggle button
  const toggleBtn = document.getElementById("btnToggleSidebar");
  if (toggleBtn) toggleBtn.classList.remove("hidden");

  // Sync inputs inside control panel
  const pickerBg = document.getElementById("pickerBg");
  const pickerCard = document.getElementById("pickerCard");
  const sliderCardGap = document.getElementById("sliderCardGap");
  const labelCardGap = document.getElementById("labelCardGap");
  const sliderCardHeight = document.getElementById("sliderCardHeight");
  const labelCardHeight = document.getElementById("labelCardHeight");

  if (pickerBg) pickerBg.value = CONFIG.colors.background;
  if (pickerCard) pickerCard.value = CONFIG.colors.cardBody;
  
  if (sliderCardGap) {
    sliderCardGap.value = CONFIG.creativeCard.cardGapRatio;
    if (labelCardGap) labelCardGap.textContent = CONFIG.creativeCard.cardGapRatio;
  }
  if (sliderCardHeight) {
    sliderCardHeight.value = CONFIG.creativeCard.heightRatio;
    if (labelCardHeight) labelCardHeight.textContent = CONFIG.creativeCard.heightRatio;
  }

  // Calculate caps instantly upon entering the studio workspace
  if (typeof recalculatePerforationCaps === 'function') {
    recalculatePerforationCaps();
  }
  if (typeof syncSlidersFromConfig === 'function') {
    syncSlidersFromConfig();
  }
  // Synchronize Brand Asset previews
  if (typeof updateBrandAssetPreviews === 'function') {
    updateBrandAssetPreviews();
  }
  // Trigger draw loop
  triggerCanvasRedraw();
}

function returnToSetup() {
  document.getElementById("studioLayer").classList.add("hidden");
  document.getElementById("setupLayer").classList.remove("hidden");
  
  // Hide and restore sidebar panel states
  const toggleBtn = document.getElementById("btnToggleSidebar");
  const controlsPanel = document.getElementById("sidebarControlsPanel");
  if (toggleBtn) toggleBtn.classList.add("hidden");
  if (controlsPanel) controlsPanel.classList.remove("collapsed");
}

function switchSidebarTab(tabName) {
  const tabs = ["Global", "Local", "Assets", "Templates"];
  tabs.forEach(t => {
    const tabEl = document.getElementById(`tab${t}`);
    const panelEl = document.getElementById(`panel${t}`);
    if (tabEl) tabEl.classList.remove("active");
    if (panelEl) panelEl.classList.add("hidden");
  });
  
  const activeTab = document.getElementById(`tab${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`);
  const activePanel = document.getElementById(`panel${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`);
  if (activeTab) activeTab.classList.add("active");
  if (activePanel) activePanel.classList.remove("hidden");

  if (tabName === "assets" && typeof updateBrandAssetPreviews === 'function') {
    updateBrandAssetPreviews();
  }
}

/**
 * Toggles the on-screen settings sidebar controls panel (Collapsible Workspace).
 */
function toggleSidebarWorkspace() {
  const panel = document.getElementById("sidebarControlsPanel");
  if (panel) {
    panel.classList.toggle("collapsed");
  }
}

/**
 * Toggles the dynamic sidebar accordion panels.
 */
function toggleSidebarAccordion(sectionId) {
  const sections = ["secHeader", "secCards", "secShadow", "secGenericShadow", "secPerforations", "secTextDate"];
  const target = document.getElementById(sectionId);
  if (!target) return;
  
  const isExpanded = target.classList.contains("expanded");
  
  // Collapse all other sections to keep the view clean (exclusive accordion mode)
  sections.forEach(secId => {
    const sec = document.getElementById(secId);
    if (sec) sec.classList.remove("expanded");
  });
  
  if (!isExpanded) {
    target.classList.add("expanded");
  }
}

/* ==========================================================================
   UI PARAMETER MODIFICATION DISPATCHERS
   ========================================================================== */

/**
 * Dual Color Sync: Picker $\to$ HEX text input.
 */
function syncColorPicker(key, hexVal) {
  setSystemColorValue(key, hexVal);
  
  const textMap = {
    "background": "textHexBg",
    "cardBody": "textHexCard",
    "leftPerfColor": "textHexLeftPerf",
    "rightPerfColor": "textHexRightPerf",
    "shadowColor": "textHexShadow",
    "headerL": "textHexHeaderL",
    "headerC": "textHexHeaderC",
    "headerR": "textHexHeaderR",
    "textDark": "textHexTextDark"
  };
  
  const textInput = document.getElementById(textMap[key]);
  if (textInput) textInput.value = hexVal;
  
  triggerCanvasRedraw();
  autoSaveConfig();
}

/**
 * Dual Color Sync: HEX text input $\to$ Picker.
 */
function syncColorInput(key, hexVal) {
  if (!hexVal.startsWith("#")) hexVal = "#" + hexVal;
  if (/^#[0-9A-F]{6}$/i.test(hexVal)) {
    setSystemColorValue(key, hexVal);
    
    const pickerMap = {
      "background": "pickerBg",
      "cardBody": "pickerCard",
      "leftPerfColor": "pickerLeftPerf",
      "rightPerfColor": "pickerRightPerf",
      "shadowColor": "pickerShadow",
      "headerL": "pickerHeaderL",
      "headerC": "pickerHeaderC",
      "headerR": "pickerHeaderR",
      "textDark": "pickerTextDark"
    };
    
    const picker = document.getElementById(pickerMap[key]);
    if (picker) picker.value = hexVal;
    
    triggerCanvasRedraw();
    autoSaveConfig();
  }
}

function setSystemColorValue(key, hexVal) {
  if (key === "headerL") CONFIG.colors.headerPillGradient.left = hexVal;
  else if (key === "headerC") CONFIG.colors.headerPillGradient.center = hexVal;
  else if (key === "headerR") CONFIG.colors.headerPillGradient.right = hexVal;
  else CONFIG.colors[key] = hexVal;
}

function updateCardRatio(key, val) {
  if (CONFIG.modes.active === "retreat") {
    if (key === "imageWidthRatio") {
      CONFIG.retreatCard.imageHeightRatio = val;
    } else {
      CONFIG.retreatCard[key] = val;
    }
  } else {
    CONFIG.creativeCard[key] = val;
  }
  
  // Standard labels update mapping object [1]
  const labelMap = {
    "heightRatio": "labelCardHeight",
    "widthRatio": "labelCardWidth",
    "cardGapRatio": "labelCardGap",
    "gapSeamRatio": "labelGapSeam",
    "xOffset": "labelXOffset",
    "yOffset": "labelYOffset",
    "bodyRadiusRatio": "labelCardRoundness",
    "imageWidthRatio": "labelImageWidthRatio",
    "imageHeightRatio": "labelImageWidthRatio",
    "dividerPositionRatio": "labelDividerPos",
    "headingFontSize": "labelHeadingFontSize",
    "headingLetterSpacing": "labelHeadingTracking",
    "dataFontSize": "labelDataFontSize",
    "iconWidth": "labelIconWidth",
    "iconHeight": "labelIconHeight",
    "iconOpacity": "labelIconOpacity",
    "logoWidth": "labelLogoWidth",
    "logoHeight": "labelLogoHeight",
    "logoOpacity": "labelLogoOpacity",
    "footerFontSize": "labelFooterFontSize",
    "metaRowGap": "labelMetaRowGap",
    "metaColGap": "labelMetaColGap",
    "datePaddingX": "labelDatePadding",
    "dateMonthFontSize": "labelDateMonthFontSize",
    "dateDayFontSize": "labelDateDayFontSize",
    "dateWeekdayFontSize": "labelDateWeekdayFontSize",
    "dateMonthY": "labelDateMonthY",
    "dateDayY": "labelDateDayY",
    "dateWeekdayY": "labelDateWeekdayY"
  };
  
  const labelId = labelMap[key];
  if (labelId) {
    const label = document.getElementById(labelId);
    if (label) label.textContent = val;
  }
  
  if (key === "heightRatio" && typeof recalculatePerforationCaps === 'function') {
    recalculatePerforationCaps();
  }
  triggerCanvasRedraw();
  autoSaveConfig();
}

/**
 * Slider controller dispatcher specifically for adjustable perforations.
 */
function updatePerforationParam(key, val) {
  if (CONFIG.modes.active === "retreat") {
    if (key === "leftPerfRadius") {
      CONFIG.retreatCard.perfRadius = val;
    } else if (key === "leftPerfSpacing") {
      CONFIG.retreatCard.perfSpacing = val;
    } else {
      CONFIG.retreatCard[key] = val;
    }
  } else {
    CONFIG.creativeCard[key] = val;
  }
  
  const labelMap = {
    "leftPerfRadius": "labelLeftPerfRadius",
    "leftPerfSpacing": "labelLeftPerfSpacing",
    "leftPerfCount": "labelLeftPerfCount",
    "leftPerfXOffset": "labelLeftPerfXOffset", // Integrates horizontal shift offset
    "rightPerfRadius": "labelRightPerfRadius",
    "rightPerfSpacing": "labelRightPerfSpacing",
    "rightPerfCount": "labelRightPerfCount",
    "perfRadius": "labelLeftPerfRadius",
    "perfSpacing": "labelLeftPerfSpacing"
  };
  
  const labelId = labelMap[key];
  if (labelId) {
    const label = document.getElementById(labelId);
    if (label) label.textContent = val;
  }
  
  // Recalculate the maximum dots cap if radius or spacing changes.
  if (key !== "leftPerfCount" && key !== "rightPerfCount" && key !== "leftPerfXOffset" && typeof recalculatePerforationCaps === 'function') {
    recalculatePerforationCaps();
  }
  triggerCanvasRedraw();
  autoSaveConfig();
}

/**
 * Slider controller dispatcher specifically for the adjustable header pill.
 */
function updateHeaderParam(key, val) {
  if (key === 'textSize') {
    if (!CONFIG.header.text) CONFIG.header.text = {};
    CONFIG.header.text.size = val;
  } else {
    CONFIG.header[key] = val;
  }
  
  const labelMap = {
    "width": "labelHeaderWidth",
    "height": "labelHeaderHeight",
    "top": "labelHeaderTop",
    "offsetX": "labelHeaderOffsetX",
    "offsetY": "labelHeaderOffsetY",
    "textSize": "labelHeaderFontSize"
  };
  
  const labelId = labelMap[key];
  if (labelId) {
    const label = document.getElementById(labelId);
    if (label) label.textContent = val;
  }
  
  triggerCanvasRedraw();
  autoSaveConfig();
}

/**
 * Slider controller dispatcher specifically for the custom, 3D paper-lift bridge shadow.
 */
function updateShadowParam(key, val) {
  const cardConfig = CONFIG.creativeCard;
  
  if (key === "xOffset") {
    cardConfig.shadowXOffset = val;
    const label = document.getElementById("labelShadowXOffset");
    if (label) label.textContent = val;
  } else if (key === "yOffset") {
    cardConfig.shadowYOffset = val;
    const label = document.getElementById("labelShadowYOffset");
    if (label) label.textContent = val;
  } else if (key === "blur") {
    cardConfig.shadowBlur = val;
    const label = document.getElementById("labelShadowBlur");
    if (label) label.textContent = val;
  } else if (key === "opacity") {
    cardConfig.shadowOpacity = val;
    const label = document.getElementById("labelShadowOpacity");
    if (label) label.textContent = val;
  } else if (key === "sideInset") {
    cardConfig.shadowSideInset = val;
    const label = document.getElementById("labelShadowSideInset");
    if (label) label.textContent = val;
  } else if (key === "archDepth") {
    cardConfig.shadowArchHeight = val;
    const label = document.getElementById("labelShadowArchDepth");
    if (label) label.textContent = val;
  }
  
  triggerCanvasRedraw();
  autoSaveConfig();
}

/**
 * Slider controller dispatcher specifically for the generic card shadow.
 */
function updateGenericShadowParam(key, val) {
  const shadowConf = CONFIG.genericShadow || {
    widthRatio: 1.0,
    heightRatio: 1.0,
    xOffset: 0,
    yOffset: 8,
    blur: 15,
    opacity: 0.15
  };
  
  shadowConf[key] = val;
  
  const labelMap = {
    "widthRatio": "labelGenShadowWidth",
    "heightRatio": "labelGenShadowHeight",
    "xOffset": "labelGenShadowXOffset",
    "yOffset": "labelGenShadowYOffset",
    "blur": "labelGenShadowBlur",
    "opacity": "labelGenShadowOpacity"
  };
  
  const labelId = labelMap[key];
  if (labelId) {
    const label = document.getElementById(labelId);
    if (label) label.textContent = val;
  }
  
  triggerCanvasRedraw();
  autoSaveConfig();
}

// ==========================================================================
// DYNAMIC CAMPAIGN PLUGINS REGISTRATION (Pure Campaign Configuration Layer)
// ==========================================================================

CAMPAIGNS["creative"] = {
  id: "creative",
  displayName: "Workshop Creative",
  defaultLayout: "stack",
  defaultStyle: "creative"
};

CAMPAIGNS["retreat"] = {
  id: "retreat",
  displayName: "Wellness Retreats",
  defaultLayout: "grid",
  defaultStyle: "retreat"
};

/* ==========================================================================
   RESTORED: MODAL & ASSET UI MANAGERS
   ========================================================================== */

function openAdminSettingsModal() {
  const modal = document.getElementById("adminSettingsModal");
  if (modal) modal.classList.remove("hidden");
  if (typeof renderAdminCityMappings === "function") renderAdminCityMappings(); 
}

function closeAdminSettingsModal() {
  const modal = document.getElementById("adminSettingsModal");
  if (modal) modal.classList.add("hidden");
}

let activeAssetLayerName = null;

function openAssetLibraryModal(layerName) {
  activeAssetLayerName = layerName;
  const modal = document.getElementById("assetLibraryModal");
  if (modal) modal.classList.remove("hidden");
  
  const titleEl = modal ? modal.querySelector(".modal-title") : null;
  if (titleEl) {
    if (layerName === 'logo') titleEl.textContent = "Choose Brand Logo";
    else if (layerName === 'clock') titleEl.textContent = "Choose Clock Icon";
    else if (layerName === 'price') titleEl.textContent = "Choose Price Tag Icon";
    else if (layerName === 'pin') titleEl.textContent = "Choose Location Pin Icon";
    else if (layerName === 'user') titleEl.textContent = "Choose User Icon (Host)";
    else titleEl.textContent = "Decoration Library";
  }

  if (typeof loadAssetLibraryGrid === "function") loadAssetLibraryGrid();
}

function closeAssetLibraryModal() {
  const modal = document.getElementById("assetLibraryModal");
  if (modal) modal.classList.add("hidden");
  activeAssetLayerName = null;
}

function loadAssetLibraryGrid() {
  const grid = document.getElementById("assetLibraryGrid");
  if (!grid) return;
  grid.innerHTML = "Loading assets from tablet...";

  fetch("/api/assets/load")
    .then(response => response.json())
    .then(data => {
      renderAssetGridItems(data.decorations);
    })
    .catch(error => {
      console.error("Local asset library fetch failed: ", error);
      grid.innerHTML = '<span style="color:red; font-size:12px;">Local server offline.</span>';
    });
}

function renderAssetGridItems(decorations) {
  const grid = document.getElementById("assetLibraryGrid");
  if (!grid) return;
  grid.innerHTML = "";

  if (!decorations || decorations.length === 0) {
    grid.innerHTML = '<span style="color:var(--text-secondary); font-size:12px;">No PNGs found in local decorations folder.</span>';
    return;
  }

  decorations.forEach((asset, idx) => {
    const item = document.createElement("div");
    item.className = "asset-grid-item";
    item.id = `asset_item_${idx}`;
    item.style.position = "relative";

    const img = document.createElement("img");
    img.src = asset.url;
    img.title = asset.name;

    item.appendChild(img);

    const delBtn = document.createElement("button");
    delBtn.innerHTML = "&times;";
    delBtn.style.position = "absolute";
    delBtn.style.top = "4px";
    delBtn.style.right = "4px";
    delBtn.style.background = "#ef4444";
    delBtn.style.color = "white";
    delBtn.style.border = "none";
    delBtn.style.borderRadius = "50%";
    delBtn.style.width = "18px";
    delBtn.style.height = "18px";
    delBtn.style.cursor = "pointer";
    delBtn.style.fontSize = "12px";
    delBtn.style.lineHeight = "14px";
    delBtn.style.textAlign = "center";
    delBtn.onclick = (e) => {
      e.stopPropagation();
      showCustomConfirm(
        "Delete Decoration",
        `Are you sure you want to delete decoration ${asset.name}?`,
        () => {
          deleteDecorationFromServer(asset.name);
        }
      );
    };
    item.appendChild(delBtn);

    item.onclick = () => {
      if (['logo', 'clock', 'price', 'pin', 'user'].includes(activeAssetLayerName)) {
        assignBrandAsset(activeAssetLayerName, asset.url);
        closeAssetLibraryModal();
      } else {
        triggerLayerPlacementPrompt(asset);
      }
    };
    grid.appendChild(item);
  });
}

function deleteDecorationFromServer(filename) {
  fetch("/api/decorations/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      loadAssetLibraryGrid();
    } else {
      alert("Failed to delete decoration: " + data.error);
    }
  })
  .catch(err => {
    console.error("Error deleting decoration:", err);
  });
}

let activeSelectedAsset = null;

function triggerLayerPlacementPrompt(asset) {
  activeSelectedAsset = asset;
  const modal = document.getElementById("layerPlacementModal");
  if (modal) modal.classList.remove("hidden");
}

function cancelLayerPlacement() {
  const modal = document.getElementById("layerPlacementModal");
  if (modal) modal.classList.add("hidden");
  activeSelectedAsset = null;
}

function confirmLayerPlacement(layerName) {
  if (!activeSelectedAsset) return;
  
  const asset = activeSelectedAsset;
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = function() {
    CONFIG.layers[layerName].push({
      id: asset.name,
      img: img,
      x: CONFIG.canvas.width / 2,
      y: CONFIG.canvas.height / 2,
      w: img.width / 2 || 150, 
      h: img.height / 2 || 150,
      rotation: 0
    });
    
    triggerCanvasRedraw();
    cancelLayerPlacement();
    closeAssetLibraryModal();
  };
  img.src = asset.url;
}

function uploadNewAssetToLibrary(input) {
  const file = input.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  fetch("/api/assets/upload", {
    method: "POST",
    body: formData
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      loadAssetLibraryGrid(); 
    } else {
      alert("Upload failed: " + data.error);
    }
  })
  .catch(error => {
    console.error("Local upload error: ", error);
    alert("Local server communication error. File was not written.");
  });
}

/* ==========================================================================
   RESTORED: MISSING UI GLUE FUNCTIONS (Dropdowns, Accordions, Color Sync)
   ========================================================================== */

/**
 * Rebuilds the city dropdown dynamically based on CONFIG.cityMap.
 */
function buildCityDropdown() {
  const select = document.getElementById("citySelect");
  if (!select) return;
  select.innerHTML = "";
  for (let cityName in CONFIG.cityMap) {
    const opt = document.createElement("option");
    opt.value = CONFIG.cityMap[cityName];
    opt.textContent = cityName;
    select.appendChild(opt);
  }
  loadActiveDataList();
}

/**
 * Renders the Admin settings city mapping table.
 */
function renderAdminCityMappings() {
  const tbody = document.getElementById("adminCityMappingBody");
  if (!tbody) return;
  tbody.innerHTML = "";

  for (let cityName in CONFIG.cityMap) {
    const tabName = CONFIG.cityMap[cityName];
    const row = document.createElement("tr");
    row.className = "checklist-row";

    row.innerHTML = `
      <td class="checklist-cell" style="padding-left:12px; font-weight:600; font-size:14px;">${cityName}</td>
      <td class="checklist-cell" style="font-family:monospace; font-size:13px; color:var(--text-secondary);">${tabName}</td>
      <td class="checklist-cell" style="text-align:center;">
        <button style="background:none; color:red; font-size:18px; padding:4px;" id="btn_del_map_${cityName}">&times;</button>
      </td>
    `;
    
    row.querySelector(`#btn_del_map_${cityName}`).onclick = () => removeAdminCityMapping(cityName);
    tbody.appendChild(row);
  }
}

function addAdminCityMapping() {
  const displayInput = document.getElementById("newCityDisplay");
  const tabInput = document.getElementById("newCityTab");
  const displayName = displayInput.value.trim();
  const tabName = tabInput.value.trim();

  if (!displayName || !tabName) {
    alert("Please enter both a City Display Name and its corresponding Google Sheet Tab Name.");
    return;
  }

  CONFIG.cityMap[displayName] = tabName;
  displayInput.value = "";
  tabInput.value = "";
  renderAdminCityMappings();
}

function removeAdminCityMapping(cityName) {
  showCustomConfirm(
    "Remove City",
    `Are you sure you want to remove the city '${cityName}'?`,
    () => {
      delete CONFIG.cityMap[cityName];
      renderAdminCityMappings();
    }
  );
}

/**
 * Updates typography settings from the sidebar Font dropdowns.
 */
function updateTypographyParam(key, val) {
  CONFIG.typography[key] = val;
  triggerCanvasRedraw();
  autoSaveConfig();
}

/**
 * Toggles metadata between 2x2 Grid and Vertical Stack styles.
 */
function updateMetadataLayoutOption(val) {
  CONFIG.creativeCard.metadataLayout = val;
  triggerCanvasRedraw();
  autoSaveConfig();
}

/* ==========================================================================
   HOTFIX: DYNAMIC PERFORATION CAPS & OFFSETS
   ========================================================================== */

/**
 * Dynamically recalculates the maximum allowed perforation dots 
 * so they never overflow the active card height.
 */
function recalculatePerforationCaps() {
  const cardHeight = CONFIG.canvas.height * CONFIG.creativeCard.heightRatio;
  
  // 1. Left Image Seam Math
  const leftRadius = CONFIG.creativeCard.leftPerfRadius || 6;
  const leftSpacing = CONFIG.creativeCard.leftPerfSpacing || 20;
  let leftMax = Math.floor((cardHeight - (2 * leftRadius)) / leftSpacing) + 1;
  leftMax = Math.max(2, leftMax); // Ensure at least 2 dots
  
  const sliderLeftCount = document.getElementById("sliderLeftPerfCount");
  if (sliderLeftCount) {
    sliderLeftCount.max = leftMax;
    // If current value exceeds the new max, clamp it down dynamically
    if (CONFIG.creativeCard.leftPerfCount > leftMax) {
      CONFIG.creativeCard.leftPerfCount = leftMax;
      sliderLeftCount.value = leftMax;
      const label = document.getElementById("labelLeftPerfCount");
      if (label) label.textContent = leftMax;
    }
  }
  
  // 2. Right Date Seam Math
  const rightRadius = CONFIG.creativeCard.rightPerfRadius || 3;
  const rightSpacing = CONFIG.creativeCard.rightPerfSpacing || 12;
  let rightMax = Math.floor((cardHeight - (2 * rightRadius)) / rightSpacing) + 1;
  rightMax = Math.max(2, rightMax);
  
  const sliderRightCount = document.getElementById("sliderRightPerfCount");
  if (sliderRightCount) {
    sliderRightCount.max = rightMax;
    if (CONFIG.creativeCard.rightPerfCount > rightMax) {
      CONFIG.creativeCard.rightPerfCount = rightMax;
      sliderRightCount.value = rightMax;
      const label = document.getElementById("labelRightPerfCount");
      if (label) label.textContent = rightMax;
    }
  }
}

/**
 * Synchronizes all HTML control values (sliders, selects, labels) with current CONFIG settings.
 */
function syncSlidersFromConfig() {
  const isRetreat = CONFIG.modes.active === "retreat";
  const cardConf = isRetreat ? CONFIG.retreatCard : CONFIG.creativeCard;

  const mappings = [
    { id: "sliderCardWidth", labelId: "labelCardWidth", value: cardConf.widthRatio },
    { id: "sliderCardHeight", labelId: "labelCardHeight", value: cardConf.heightRatio },
    { id: "sliderCardGap", labelId: "labelCardGap", value: cardConf.cardGapRatio },
    { id: "sliderGapSeam", labelId: "labelGapSeam", value: cardConf.gapSeamRatio },
    { id: "sliderCardRoundness", labelId: "labelCardRoundness", value: cardConf.bodyRadiusRatio },
    { id: "sliderImageWidthRatio", labelId: "labelImageWidthRatio", value: isRetreat ? CONFIG.retreatCard.imageHeightRatio : CONFIG.creativeCard.imageWidthRatio },
    { id: "sliderHeadingFontSize", labelId: "labelHeadingFontSize", value: cardConf.headingFontSize },
    { id: "sliderHeadingTracking", labelId: "labelHeadingTracking", value: cardConf.headingLetterSpacing },
    { id: "sliderDataFontSize", labelId: "labelDataFontSize", value: cardConf.dataFontSize },
    { id: "sliderIconWidth", labelId: "labelIconWidth", value: cardConf.iconWidth },
    { id: "sliderIconOpacity", labelId: "labelIconOpacity", value: cardConf.iconOpacity },
    { id: "sliderLogoWidth", labelId: "labelLogoWidth", value: cardConf.logoWidth },
    { id: "sliderLogoOpacity", labelId: "labelLogoOpacity", value: cardConf.logoOpacity },
    { id: "sliderFooterFontSize", labelId: "labelFooterFontSize", value: cardConf.footerFontSize },
    { id: "sliderMetaRowGap", labelId: "labelMetaRowGap", value: cardConf.metaRowGap },
    { id: "sliderMetaColGap", labelId: "labelMetaColGap", value: cardConf.metaColGap },
    { id: "sliderDatePadding", labelId: "labelDatePadding", value: cardConf.datePaddingX },
    { id: "sliderDateMonthFontSize", labelId: "labelDateMonthFontSize", value: cardConf.dateMonthFontSize },
    { id: "sliderDateMonthY", labelId: "labelDateMonthY", value: cardConf.dateMonthY },
    { id: "sliderDateDayFontSize", labelId: "labelDateDayFontSize", value: cardConf.dateDayFontSize },
    { id: "sliderDateDayY", labelId: "labelDateDayY", value: cardConf.dateDayY },
    { id: "sliderDateWeekdayFontSize", labelId: "labelDateWeekdayFontSize", value: cardConf.dateWeekdayFontSize },
    { id: "sliderDateWeekdayY", labelId: "labelDateWeekdayY", value: cardConf.dateWeekdayY },
    
    // Perforations
    { id: "sliderLeftPerfRadius", labelId: "labelLeftPerfRadius", value: isRetreat ? CONFIG.retreatCard.perfRadius : CONFIG.creativeCard.leftPerfRadius },
    { id: "sliderLeftPerfSpacing", labelId: "labelLeftPerfSpacing", value: isRetreat ? CONFIG.retreatCard.perfSpacing : CONFIG.creativeCard.leftPerfSpacing },
    { id: "sliderLeftPerfCount", labelId: "labelLeftPerfCount", value: isRetreat ? 0 : CONFIG.creativeCard.leftPerfCount },
    { id: "sliderLeftPerfXOffset", labelId: "labelLeftPerfXOffset", value: isRetreat ? 0 : CONFIG.creativeCard.leftPerfXOffset },
    { id: "sliderRightPerfRadius", labelId: "labelRightPerfRadius", value: CONFIG.creativeCard.rightPerfRadius },
    { id: "sliderRightPerfSpacing", labelId: "labelRightPerfSpacing", value: CONFIG.creativeCard.rightPerfSpacing },
    { id: "sliderRightPerfCount", labelId: "labelRightPerfCount", value: CONFIG.creativeCard.rightPerfCount },
    { id: "sliderDividerPos", labelId: "labelDividerPos", value: CONFIG.creativeCard.dividerPositionRatio },

    // Header Pill
    { id: "sliderHeaderWidth", labelId: "labelHeaderWidth", value: CONFIG.header.width },
    { id: "sliderHeaderHeight", labelId: "labelHeaderHeight", value: CONFIG.header.height },
    { id: "sliderHeaderTop", labelId: "labelHeaderTop", value: CONFIG.header.top },
    { id: "sliderHeaderOffsetX", labelId: "labelHeaderOffsetX", value: CONFIG.header.offsetX || 0 },
    { id: "sliderHeaderOffsetY", labelId: "labelHeaderOffsetY", value: CONFIG.header.offsetY || 0 },
    { id: "sliderHeaderFontSize", labelId: "labelHeaderFontSize", value: CONFIG.header.text ? CONFIG.header.text.size : 28 },

    // Footer & Logo Offsets
    { id: "sliderFooterOffsetX", labelId: "labelFooterOffsetX", value: cardConf.footerOffsetX || 0 },
    { id: "sliderFooterOffsetY", labelId: "labelFooterOffsetY", value: cardConf.footerOffsetY || 0 },
    { id: "sliderLogoOffsetX", labelId: "labelLogoOffsetX", value: cardConf.logoOffsetX || 0 },
    { id: "sliderLogoOffsetY", labelId: "labelLogoOffsetY", value: cardConf.logoOffsetY || 0 }
  ];

  // Update image width/height percentage label dynamically
  const imageLabelEl = document.getElementById("sliderImageWidthRatio")?.closest(".slider-control-group")?.querySelector(".slider-label-row span:not([id])");
  if (imageLabelEl) {
    imageLabelEl.textContent = isRetreat ? "Image Box Height (%)" : "Image Box Width (%)";
  }

  mappings.forEach(m => {
    const el = document.getElementById(m.id);
    if (el && m.value !== undefined) {
      el.value = m.value;
    }
    const lbl = document.getElementById(m.labelId);
    if (lbl && m.value !== undefined) {
      lbl.textContent = m.value;
    }
  });

  // Fonts dropdowns
  const fonts = [
    { id: "selectFontHeader", value: CONFIG.typography.header },
    { id: "selectFontTitle", value: CONFIG.typography.workshopTitle },
    { id: "selectFontDateMeta", value: CONFIG.typography.dateMeta },
    { id: "selectFontDateDay", value: CONFIG.typography.dateDay },
    { id: "selectFontFooter", value: CONFIG.typography.footer }
  ];

  fonts.forEach(f => {
    const el = document.getElementById(f.id);
    if (el && f.value !== undefined) {
      el.value = f.value;
    }
  });

  // Sync colors pickers and hex inputs
  const colorKeys = ["background", "cardBody", "leftPerfColor", "rightPerfColor", "shadowColor", "headerL", "headerC", "headerR", "textDark"];
  colorKeys.forEach(key => {
    let hexVal = "";
    if (key === "headerL") hexVal = CONFIG.colors.headerPillGradient?.left;
    else if (key === "headerC") hexVal = CONFIG.colors.headerPillGradient?.center;
    else if (key === "headerR") hexVal = CONFIG.colors.headerPillGradient?.right;
    else hexVal = CONFIG.colors[key];

    if (hexVal) {
      const textMap = {
        "background": "textHexBg",
        "cardBody": "textHexCard",
        "leftPerfColor": "textHexLeftPerf",
        "rightPerfColor": "textHexRightPerf",
        "shadowColor": "textHexShadow",
        "headerL": "textHexHeaderL",
        "headerC": "textHexHeaderC",
        "headerR": "textHexHeaderR",
        "textDark": "textHexTextDark"
      };
      const pickerMap = {
        "background": "pickerBg",
        "cardBody": "pickerCard",
        "leftPerfColor": "pickerLeftPerf",
        "rightPerfColor": "pickerRightPerf",
        "shadowColor": "pickerShadow",
        "headerL": "pickerHeaderL",
        "headerC": "pickerHeaderC",
        "headerR": "pickerHeaderR",
        "textDark": "pickerTextDark"
      };
      const textEl = document.getElementById(textMap[key]);
      if (textEl) textEl.value = hexVal;
      const pickerEl = document.getElementById(pickerMap[key]);
      if (pickerEl) pickerEl.value = hexVal;
    }
  });
}

/**
 * Brand Asset Manager: Assigns chosen URL to target slot
 */
function assignBrandAsset(slot, url) {
  if (slot === 'logo') {
    CONFIG.assets.brandLogoUrl = url;
  } else if (['clock', 'price', 'pin', 'user', 'calendar'].includes(slot)) {
    if (!CONFIG.assets.icons) CONFIG.assets.icons = {};
    CONFIG.assets.icons[slot] = url;
  }
  updateBrandAssetPreviews();
  triggerCanvasRedraw();
  if (typeof autoSaveConfig === "function") {
    autoSaveConfig();
  }
}

/**
 * Brand Asset Manager: Deletes the assigned asset/icon in a specific slot
 */
function deleteBrandAsset(slot) {
  if (slot === 'logo') {
    CONFIG.assets.brandLogoUrl = "";
  } else if (['clock', 'price', 'pin', 'user', 'calendar'].includes(slot)) {
    if (!CONFIG.assets.icons) CONFIG.assets.icons = {};
    CONFIG.assets.icons[slot] = "";
  }
  updateBrandAssetPreviews();
  triggerCanvasRedraw();
  if (typeof autoSaveConfig === "function") {
    autoSaveConfig();
  }
}

/**
 * Brand Asset Manager: Direct upload file to slot
 */
function uploadBrandAssetDirect(input, slot) {
  const file = input.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  fetch("/api/brand-assets/upload", {
    method: "POST",
    body: formData
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      if (slot === 'logo') {
        CONFIG.assets.brandLogoUrl = data.url;
      } else {
        CONFIG.assets.icons[slot] = data.url;
      }
      updateBrandAssetPreviews();
      triggerCanvasRedraw();
    } else {
      readBrandAssetAsBase64Fallback(file, slot);
    }
  })
  .catch(error => {
    console.error("Brand asset server upload failed, falling back to base64:", error);
    readBrandAssetAsBase64Fallback(file, slot);
  });
}

function readBrandAssetAsBase64Fallback(file, slot) {
  const reader = new FileReader();
  reader.onload = function(evt) {
    const base64 = evt.target.result;
    if (slot === 'logo') {
      CONFIG.assets.brandLogoUrl = base64;
    } else if (['clock', 'price', 'pin', 'user', 'calendar'].includes(slot)) {
      CONFIG.assets.icons[slot] = base64;
    }
    updateBrandAssetPreviews();
    triggerCanvasRedraw();
  };
  reader.readAsDataURL(file);
}

// Dynamic Brand Assets Loader & Managers
let activeBrandAssetSlot = null;

function openBrandAssetLibraryModal(slotName) {
  activeBrandAssetSlot = slotName;
  const modal = document.getElementById("brandAssetLibraryModal");
  if (!modal) return;
  modal.classList.remove("hidden");

  const titleEl = document.getElementById("brandModalTitle");
  if (titleEl) {
    const caps = slotName.charAt(0).toUpperCase() + slotName.slice(1);
    titleEl.textContent = `Choose ${caps} Asset`;
  }

  loadBrandAssetLibraryGrid();
}

function closeBrandAssetLibraryModal() {
  const modal = document.getElementById("brandAssetLibraryModal");
  if (modal) modal.classList.add("hidden");
  activeBrandAssetSlot = null;
}

function loadBrandAssetLibraryGrid() {
  const grid = document.getElementById("brandAssetLibraryGrid");
  if (!grid) return;
  grid.innerHTML = "Loading brand assets...";

  fetch("/api/brand-assets/list")
    .then(response => response.json())
    .then(data => {
      const assetsList = Array.isArray(data) ? data : (data.assets || []);
      renderBrandAssetGridItems(assetsList);
    })
    .catch(error => {
      console.error("Brand asset list fetch failed:", error);
      grid.innerHTML = '<span style="color:red; font-size:12px;">Failed to load brand assets.</span>';
    });
}

function renderBrandAssetGridItems(assets) {
  const grid = document.getElementById("brandAssetLibraryGrid");
  if (!grid) return;
  grid.innerHTML = "";

  if (!assets || assets.length === 0) {
    grid.innerHTML = '<span style="color:var(--text-secondary); font-size:12px;">No brand assets found. Upload one above!</span>';
    return;
  }

  assets.forEach((asset, idx) => {
    const item = document.createElement("div");
    item.className = "asset-grid-item has-label";
    item.style.position = "relative";
    item.style.padding = "10px";
    item.style.display = "flex";
    item.style.flexDirection = "column";
    item.style.alignItems = "center";
    item.style.gap = "4px";

    const img = document.createElement("img");
    img.src = asset.url;
    img.style.width = "48px";
    img.style.height = "48px";
    img.style.objectFit = "contain";

    const label = document.createElement("span");
    label.textContent = asset.name;
    label.style.fontSize = "10px";
    label.style.color = "var(--text-secondary)";
    label.style.wordBreak = "break-all";
    label.style.textAlign = "center";

    item.appendChild(img);
    item.appendChild(label);

    const delBtn = document.createElement("button");
    delBtn.innerHTML = "&times;";
    delBtn.style.position = "absolute";
    delBtn.style.top = "4px";
    delBtn.style.right = "4px";
    delBtn.style.background = "#ef4444";
    delBtn.style.color = "white";
    delBtn.style.border = "none";
    delBtn.style.borderRadius = "50%";
    delBtn.style.width = "18px";
    delBtn.style.height = "18px";
    delBtn.style.cursor = "pointer";
    delBtn.style.fontSize = "12px";
    delBtn.style.lineHeight = "14px";
    delBtn.style.textAlign = "center";
    delBtn.onclick = (e) => {
      e.stopPropagation();
      showCustomConfirm(
        "Delete Brand Asset",
        `Are you sure you want to delete brand asset ${asset.name}?`,
        () => {
          deleteBrandAssetFromServer(asset.name);
        }
      );
    };
    item.appendChild(delBtn);

    item.onclick = () => {
      assignBrandAsset(activeBrandAssetSlot, asset.url);
      closeBrandAssetLibraryModal();
    };

    grid.appendChild(item);
  });
}

function uploadNewBrandAssetToLibrary(input) {
  const file = input.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  fetch("/api/brand-assets/upload", {
    method: "POST",
    body: formData
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      loadBrandAssetLibraryGrid();
    } else {
      alert("Upload failed: " + data.error);
    }
  })
  .catch(err => {
    console.error("Brand asset upload error:", err);
    alert("Upload failed due to connection error.");
  });
}

function deleteBrandAssetFromServer(filename) {
  fetch("/api/brand-assets/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      loadBrandAssetLibraryGrid();
    } else {
      alert("Failed to delete brand asset: " + data.error);
    }
  })
  .catch(err => {
    console.error("Error deleting brand asset:", err);
  });
}

/**
 * Brand Asset Manager: Sync previews of logo and metadata icons in sidebar Asset tab
 */
function updateBrandAssetPreviews() {
  const logoImg = document.getElementById("imgPreviewLogo");
  const logoPlac = document.getElementById("placeholderLogo");
  if (logoImg && logoPlac) {
    if (CONFIG.assets.brandLogoUrl) {
      logoImg.src = CONFIG.assets.brandLogoUrl;
      logoImg.style.display = "block";
      logoPlac.style.display = "none";
    } else {
      logoImg.src = "";
      logoImg.style.display = "none";
      logoPlac.style.display = "block";
    }
  }
  
  const iconSlots = ['clock', 'price', 'pin', 'user', 'calendar'];
  iconSlots.forEach(slot => {
    const capitalized = slot.charAt(0).toUpperCase() + slot.slice(1);
    const imgEl = document.getElementById(`imgPreview${capitalized}`);
    const placEl = document.getElementById(`placeholder${capitalized}`);
    if (imgEl && placEl) {
      const iconUrl = CONFIG.assets.icons[slot];
      if (iconUrl) {
        imgEl.src = iconUrl;
        imgEl.style.display = "block";
        placEl.style.display = "none";
      } else {
        imgEl.src = "";
        imgEl.style.display = "none";
        placEl.style.display = "block";
      }
    }
  });
}
