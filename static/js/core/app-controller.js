/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Core UI & Interface Controller (static/js/core/app-controller.js)
 * 
 * Coordinates page transitions, tab switches, dynamic list building, 
 * checkbox sequencing, and local row image uploads.
 * Also registers her dynamic campaign plugins on startup.
 * No HTML tags allowed here.
 */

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

  if (mode === "retreat") {
    btnCreative.style.backgroundColor = "var(--text-secondary)";
    btnRetreat.style.backgroundColor = "var(--accent-indigo)";
    if (cityGroup) cityGroup.classList.add("hidden");
    if (groupHeight) groupHeight.classList.add("hidden");
    if (listLabel) listLabel.textContent = "Select Wellness Retreats (Max 4)";
  } else {
    btnCreative.style.backgroundColor = "var(--accent-indigo)";
    btnRetreat.style.backgroundColor = "var(--text-secondary)";
    if (cityGroup) cityGroup.classList.remove("hidden");
    if (groupHeight) groupHeight.classList.remove("hidden");
    if (listLabel) listLabel.textContent = "Select Workshops (Max 5, In Order of Appearance)";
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
      renderChecklist(dataList, mode);
    }
  });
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

    const nameKey = (mode === "retreat") ? "type of retreat" : "workshop name";
    const title = item[nameKey] || "Untitled Event";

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
    detailCell.innerHTML = `
      <strong style="display:block; font-size:15px; margin-bottom:4px;">${title}</strong>
      <span style="font-size:12px; color:var(--text-secondary);">${item.date} | ${item.location}</span>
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
 * Tracks the exact order in which she checks the checkboxes (Selection Sequence) [1].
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
      // Find this item's new index in our selectedItems array
      const detailCell = row.querySelector(".checklist-cell:nth-child(2)");
      const title = detailCell.querySelector("strong").textContent;
      
      const nameKey = (mode === "retreat") ? "type of retreat" : "workshop name";
      const itemIndex = APP_DATA.selectedItems.findIndex(item => (item[nameKey] || "").toUpperCase() === title.toUpperCase());
      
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
}

/**
 * Toggles her on-screen settings sidebar controls panel (Collapsible Workspace).
 */
function toggleSidebarWorkspace() {
  const panel = document.getElementById("sidebarControlsPanel");
  if (panel) {
    panel.classList.toggle("collapsed");
  }
}

/**
 * Toggles her dynamic sidebar accordion panels [1].
 */
function toggleSidebarAccordion(sectionId) {
  const sections = ["secHeader", "secCards", "secShadow", "secPerforations", "secTextDate"];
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
    CONFIG.retreatCard[key] = val;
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
    "dividerPositionRatio": "labelDividerPos",
    "headingFontSize": "labelHeadingFontSize",
    "headingLetterSpacing": "labelHeadingTracking",
    "iconSize": "labelIconSize",
    "iconOpacity": "labelIconOpacity",
    "logoSize": "labelLogoSize",
    "logoOpacity": "labelLogoOpacity"
  };
  
  const labelId = labelMap[key];
  if (labelId) {
    const label = document.getElementById(labelId);
    if (label) label.textContent = val;
  }
  
  triggerCanvasRedraw();
}

/**
 * Slider controller dispatcher specifically for her custom, adjustable perforations [1]
 */
function updatePerforationParam(key, val) {
  CONFIG.creativeCard[key] = val;
  
  const labelMap = {
    "leftPerfRadius": "labelLeftPerfRadius",
    "leftPerfSpacing": "labelLeftPerfSpacing",
    "leftPerfCount": "labelLeftPerfCount",
    "rightPerfRadius": "labelRightPerfRadius",
    "rightPerfSpacing": "labelRightPerfSpacing",
    "rightPerfCount": "labelRightPerfCount"
  };
  
  const labelId = labelMap[key];
  if (labelId) {
    const label = document.getElementById(labelId);
    if (label) label.textContent = val;
  }
  
  triggerCanvasRedraw();
}

/**
 * Slider controller dispatcher specifically for her custom, adjustable header pill
 */
function updateHeaderParam(key, val) {
  CONFIG.header[key] = val;
  
  const labelMap = {
    "width": "labelHeaderWidth",
    "height": "labelHeaderHeight",
    "top": "labelHeaderTop"
  };
  
  const labelId = labelMap[key];
  if (labelId) {
    const label = document.getElementById(labelId);
    if (label) label.textContent = val;
  }
  
  triggerCanvasRedraw();
}

/**
 * Slider controller dispatcher specifically for her custom, 3D paper-lift bridge shadow [1]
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
}

// ==========================================================================
// DYNAMIC CAMPAIGN PLUGINS REGISTRATION
// ==========================================================================

CAMPAIGNS["creative"] = {
  displayName: "Workshop Creative",
  hasCarousel: true,
  getLayout: function(numCards, w, h) {
    // Defined inside static/js/layout/creative-layout.js
    return calculateCreativeStackLayout(numCards, w, h);
  },
  drawCard: function(geom, item) {
    // Defined inside static/js/renderer/draw-card.js
    drawCreativeCard(geom, item);
  }
};

CAMPAIGNS["retreat"] = {
  displayName: "Wellness Retreats",
  hasCarousel: false,
  getLayout: function(numCards, w, h) {
    // Defined inside static/js/layout/retreat-layout.js
    return calculateRetreatGridLayout(numCards, w, h);
  },
  drawCard: function(geom, item) {
    // Defined inside static/js/renderer/draw-card.js
    drawRetreatCard(geom, item);
  }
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

    const img = document.createElement("img");
    img.src = asset.url;
    img.title = asset.name;

    item.appendChild(img);
    item.onclick = () => triggerLayerPlacementPrompt(asset); 
    grid.appendChild(item);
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
  if (confirm(`Are you sure you want to remove the city '${cityName}' from your workspace?`)) {
    delete CONFIG.cityMap[cityName];
    renderAdminCityMappings();
  }
}

/**
 * Toggles the sidebar accordion panels smoothly, closing others to keep UI clean.
 */
function toggleSidebarAccordion(sectionId) {
  const sections = ["secHeader", "secCards", "secShadow", "secPerforations", "secTextDate"];
  const target = document.getElementById(sectionId);
  if (!target) return;
  
  const isExpanded = target.classList.contains("expanded");
  
  sections.forEach(secId => {
    const sec = document.getElementById(secId);
    if (sec) sec.classList.remove("expanded");
  });
  
  if (!isExpanded) {
    target.classList.add("expanded");
  }
}

/**
 * Dual Color Sync: Picker -> HEX text input.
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
}

/**
 * Dual Color Sync: HEX text input -> Picker.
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
  }
}

function setSystemColorValue(key, hexVal) {
  if (key === "headerL") CONFIG.colors.headerPillGradient.left = hexVal;
  else if (key === "headerC") CONFIG.colors.headerPillGradient.center = hexVal;
  else if (key === "headerR") CONFIG.colors.headerPillGradient.right = hexVal;
  else CONFIG.colors[key] = hexVal;
}

/**
 * Updates typography settings from the sidebar Font dropdowns.
 */
function updateTypographyParam(key, val) {
  CONFIG.typography[key] = val;
  triggerCanvasRedraw();
}

/**
 * Toggles metadata between 2x2 Grid and Vertical Stack styles.
 */
function updateMetadataLayoutOption(val) {
  CONFIG.creativeCard.metadataLayout = val;
  triggerCanvasRedraw();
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
 * OVERRIDE: Update Card Ratios to trigger cap recalculation on height change
 */
function updateCardRatio(key, val) {
  if (CONFIG.modes.active === "retreat") {
    CONFIG.retreatCard[key] = val;
  } else {
    CONFIG.creativeCard[key] = val;
  }
  
  const labelMap = {
    "heightRatio": "labelCardHeight",
    "widthRatio": "labelCardWidth",
    "cardGapRatio": "labelCardGap",
    "gapSeamRatio": "labelGapSeam",
    "xOffset": "labelXOffset",
    "yOffset": "labelYOffset",
    "bodyRadiusRatio": "labelCardRoundness",
    "dividerPositionRatio": "labelDividerPos",
    "headingFontSize": "labelHeadingFontSize",
    "headingLetterSpacing": "labelHeadingTracking",
    "iconSize": "labelIconSize",
    "iconOpacity": "labelIconOpacity",
    "logoSize": "labelLogoSize",
    "logoOpacity": "labelLogoOpacity"
  };
  
  const labelId = labelMap[key];
  if (labelId) {
    const label = document.getElementById(labelId);
    if (label) label.textContent = val;
  }
  
  if (key === "heightRatio") {
    recalculatePerforationCaps();
  }
  triggerCanvasRedraw();
}

/**
 * OVERRIDE: Update Perforation parameters and recalculate caps dynamically
 */
function updatePerforationParam(key, val) {
  CONFIG.creativeCard[key] = val;
  
  const labelMap = {
    "leftPerfRadius": "labelLeftPerfRadius",
    "leftPerfSpacing": "labelLeftPerfSpacing",
    "leftPerfCount": "labelLeftPerfCount",
    "leftPerfXOffset": "labelLeftPerfXOffset", // Integrates horizontal shift offset
    "rightPerfRadius": "labelRightPerfRadius",
    "rightPerfSpacing": "labelRightPerfSpacing",
    "rightPerfCount": "labelRightPerfCount"
  };
  
  const labelId = labelMap[key];
  if (labelId) {
    const label = document.getElementById(labelId);
    if (label) label.textContent = val;
  }
  
  // If she changes radius or spacing, recalculate the maximum dots cap!
  if (key !== "leftPerfCount" && key !== "rightPerfCount" && key !== "leftPerfXOffset") {
    recalculatePerforationCaps();
  }
  triggerCanvasRedraw();
}

/**
 * OVERRIDE: Generate Preview to run initial cap calculations on boot
 */
function generateCampaignPreview() {
  const limit = (CONFIG.modes.active === "retreat") ? 4 : 5;
  if (APP_DATA.selectedItems.length < 2 || APP_DATA.selectedItems.length > limit) {
    alert(`Please select between 2 and ${limit} items to generate a campaign.`);
    return;
  }

  document.getElementById("setupLayer").classList.add("hidden");
  document.getElementById("studioLayer").classList.remove("hidden");
  
  const toggleBtn = document.getElementById("btnToggleSidebar");
  if (toggleBtn) toggleBtn.classList.remove("hidden");

  // Sync inputs inside control panel
  const pickerBg = document.getElementById("pickerBg");
  const pickerCard = document.getElementById("pickerCard");
  if (pickerBg) pickerBg.value = CONFIG.colors.background;
  if (pickerCard) pickerCard.value = CONFIG.colors.cardBody;
  
  // Calculate caps instantly upon entering the studio workspace
  recalculatePerforationCaps();
  triggerCanvasRedraw();
}
