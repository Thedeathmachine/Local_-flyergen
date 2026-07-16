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
 * Integrates the numerical selection indicators.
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

    // Generate checklist order indicators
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
 * Tracks the exact order in which she checks the checkboxes (Selection Sequence).
 */
function handleCheckSelection(e, item, index, mode) {
  const uploadBox = document.getElementById(`uploadContainer_${index}`);
  const checkbox = e.target;
  
  if (checkbox.checked) {
    if (uploadBox) uploadBox.classList.remove("hidden");
    
    // Track the order checked
    APP_DATA.selectedItems.push(item);
    
    // Set the circular box display text to its exact 1-based order index
    checkbox.setAttribute("data-order", APP_DATA.selectedItems.length);
  } else {
    if (uploadBox) uploadBox.classList.add("hidden");
    
    // Remove item and re-adjust tracked order
    const i = APP_DATA.selectedItems.indexOf(item);
    if (i !== -1) {
      APP_DATA.selectedItems.splice(i, 1);
    }
    
    checkbox.removeAttribute("data-order");
    
    // DYNAMIC RECALCULATION:
    // Go through all checked checkboxes and update their displayed order number
    recalculateChecklistIndices(mode);
  }
}

/**
 * Iterates through the active checklist table and dynamically updates 
 * the displayed circular indices (1, 2, 3...) to keep the sequence gap-free.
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

/**
 * Handles tab navigation inside Sidebar
 */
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
 * Toggles her dynamic sidebar accordion panels.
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

function updateGlobalColor(key, hexVal) {
  CONFIG.colors[key] = hexVal;
  triggerCanvasRedraw();
}

function updateCardRatio(key, val) {
  if (CONFIG.modes.active === "retreat") {
    CONFIG.retreatCard[key] = val;
  } else {
    CONFIG.creativeCard[key] = val;
  }
  
  // Standard labels update mapping object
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
