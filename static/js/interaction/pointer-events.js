/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Pointer Gesture State Machine (static/js/interaction/pointer-events.js)
 */

function prepareCanvas() {
  canvas = document.getElementById("flyerCanvas");
  ctx = canvas.getContext("2d");
  canvas.width = CONFIG.canvas.width;
  canvas.height = CONFIG.canvas.height;
  applyWorkspaceTransform(); 
}

function getCanvas() { return canvas; }
function getContext() { return ctx; }

let workspaceScale = 0.5;
let workspacePanX = 0;
let workspacePanY = 0;

let isPanningWorkspace = false;
let isPinchingWorkspace = false;
let pinchStartDist = 0;
let pinchStartScale = 1;
let panStartX = 0, panStartY = 0, initialPanX = 0, initialPanY = 0;

function applyWorkspaceTransform() {
  const wrapper = document.getElementById("canvasTransformWrapper");
  if (wrapper) wrapper.style.transform = `translate(${workspacePanX}px, ${workspacePanY}px) scale(${workspaceScale})`;
}

function getCanvasMouseCoords(event, c) {
  const rect = c.getBoundingClientRect();
  const clientX = event.touches && event.touches.length > 0 ? event.touches[0].clientX : event.clientX;
  const clientY = event.touches && event.touches.length > 0 ? event.touches[0].clientY : event.clientY;
  return {
    x: (clientX - rect.left) * (c.width / rect.width),
    y: (clientY - rect.top) * (c.height / rect.height)
  };
}

function initCanvasInteractivity() {
  const viewport = document.querySelector(".canvas-viewport");
  if (!viewport) return;
  viewport.addEventListener("mousedown", handlePointerDown);
  viewport.addEventListener("mousemove", handlePointerMove);
  viewport.addEventListener("mouseup", handlePointerUp);
  viewport.addEventListener("mouseleave", handlePointerUp);
  viewport.addEventListener("touchstart", handlePointerDown, { passive: false });
  viewport.addEventListener("touchmove", handlePointerMove, { passive: false });
  viewport.addEventListener("touchend", handlePointerUp, { passive: false });
  viewport.addEventListener("touchcancel", handlePointerUp, { passive: false });
  viewport.addEventListener("dblclick", handleViewportDoubleClick);
}

function handleViewportDoubleClick(e) {
  const c = getCanvas();
  if (!c) return;
  const coords = getCanvasMouseCoords(e, c);
  if (STAGE_STATE.textHitBoxes) {
    for (let hitBox of STAGE_STATE.textHitBoxes) {
      if (coords.x >= hitBox.x && coords.x <= hitBox.x + hitBox.w && coords.y >= hitBox.y && coords.y <= hitBox.y + hitBox.h) {
        window.dispatchEvent(new CustomEvent("triggerCanvasTextEdit", { detail: hitBox }));
        return;
      }
    }
  }
}

function handlePointerDown(e) {
  if (e.target.closest('.sidebar-controls') || e.target.closest('button')) return; 
  if (e.cancelable) e.preventDefault(); 
  
  const c = getCanvas();
  if (!c) return;

  if (e.touches && e.touches.length === 2) {
    isPinchingWorkspace = true;
    isPanningWorkspace = false;
    STAGE_STATE.interactionMode = "idle";
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    pinchStartDist = Math.hypot(dx, dy);
    pinchStartScale = workspaceScale;
    return;
  }

  const coords = getCanvasMouseCoords(e, c);
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  const currentTime = new Date().getTime();
  const tapLength = currentTime - STAGE_STATE.lastTapTime;
  
  if (tapLength < 300 && tapLength > 0 && STAGE_STATE.textHitBoxes) {
    for (let hitBox of STAGE_STATE.textHitBoxes) {
      if (coords.x >= hitBox.x && coords.x <= hitBox.x + hitBox.w && coords.y >= hitBox.y && coords.y <= hitBox.y + hitBox.h) {
        window.dispatchEvent(new CustomEvent("triggerCanvasTextEdit", { detail: hitBox }));
        STAGE_STATE.interactionMode = "idle";
        STAGE_STATE.lastTapTime = 0; 
        return;
      }
    }
  }
  STAGE_STATE.lastTapTime = currentTime;

  let hitSomething = false;

  if (STAGE_STATE.selectedElement) {
    const el = STAGE_STATE.selectedElement;
    if (checkRotateHandleHit(coords.x, coords.y, el)) {
      STAGE_STATE.interactionMode = "rotating";
      STAGE_STATE.elementStartRotation = el.rotation;
      hitSomething = true;
    } else if (checkResizeHandleHit(coords.x, coords.y, el)) {
      STAGE_STATE.interactionMode = "resizing";
      STAGE_STATE.elementStartWidth = el.w;
      STAGE_STATE.elementStartHeight = el.h;
      hitSomething = true;
    } else if (isPointInsideRotatedElement(coords.x, coords.y, el)) {
      STAGE_STATE.interactionMode = "dragging";
      STAGE_STATE.elementStartX = el.x;
      STAGE_STATE.elementStartY = el.y;
      hitSomething = true;
    }
  }

  if (!hitSomething) {
    let foundNew = false;
    const layersToCheck = ["fgAssets", "bgAssets"];
    for (let layerName of layersToCheck) {
      const assets = CONFIG.layers[layerName] || [];
      for (let i = assets.length - 1; i >= 0; i--) {
        if (isPointInsideRotatedElement(coords.x, coords.y, assets[i])) {
          STAGE_STATE.selectedElement = assets[i];
          STAGE_STATE.activeLayerName = layerName;
          STAGE_STATE.interactionMode = "idle"; 
          foundNew = true;
          hitSomething = true;
          break;
        }
      }
      if (foundNew) break;
    }
    if (!foundNew) {
      STAGE_STATE.selectedElement = null;
      STAGE_STATE.activeLayerName = null;
      STAGE_STATE.interactionMode = "idle";
    }
  }

  if (hitSomething) {
    isPanningWorkspace = false;
    STAGE_STATE.dragStartX = coords.x;
    STAGE_STATE.dragStartY = coords.y;
  } else {
    isPanningWorkspace = true;
    panStartX = clientX;
    panStartY = clientY;
    initialPanX = workspacePanX;
    initialPanY = workspacePanY;
  }
  
  triggerCanvasRedraw();
  updateDeleteAssetButton();
}

function handlePointerMove(e) {
  if (e.cancelable && (isPanningWorkspace || isPinchingWorkspace || STAGE_STATE.interactionMode !== "idle")) {
    e.preventDefault();
  }

  if (isPinchingWorkspace && e.touches && e.touches.length === 2) {
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    const dist = Math.hypot(dx, dy);
    workspaceScale = pinchStartScale * (dist / pinchStartDist);
    workspaceScale = Math.max(0.1, Math.min(workspaceScale, 5.0)); 
    applyWorkspaceTransform();
    return;
  }

  if (isPanningWorkspace) {
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    workspacePanX = initialPanX + (clientX - panStartX);
    workspacePanY = initialPanY + (clientY - panStartY);
    applyWorkspaceTransform();
    return;
  }
  
  if (STAGE_STATE.interactionMode === "idle" || !STAGE_STATE.selectedElement) return;
  
  const coords = getCanvasMouseCoords(e, getCanvas());
  const el = STAGE_STATE.selectedElement;
  const dx = coords.x - STAGE_STATE.dragStartX;
  const dy = coords.y - STAGE_STATE.dragStartY;
  
  if (STAGE_STATE.interactionMode === "dragging") {
    el.x = STAGE_STATE.elementStartX + dx;
    el.y = STAGE_STATE.elementStartY + dy;
  } else if (STAGE_STATE.interactionMode === "resizing") {
    const distanceScale = 1 + (dx / STAGE_STATE.elementStartWidth);
    el.w = Math.max(30, STAGE_STATE.elementStartWidth * distanceScale);
    el.h = Math.max(30, STAGE_STATE.elementStartHeight * distanceScale);
  } else if (STAGE_STATE.interactionMode === "rotating") {
    const angleNow = Math.atan2(coords.y - el.y, coords.x - el.x);
    const angleStart = Math.atan2(STAGE_STATE.dragStartY - el.y, STAGE_STATE.dragStartX - el.x);
    el.rotation = STAGE_STATE.elementStartRotation + (angleNow - angleStart);
  }
  triggerCanvasRedraw();
}

function handlePointerUp(e) {
  const wasInteracting = STAGE_STATE.interactionMode !== "idle" && STAGE_STATE.interactionMode !== "";
  isPanningWorkspace = false;
  isPinchingWorkspace = false;
  STAGE_STATE.interactionMode = "idle";
  if (wasInteracting && typeof autoSaveConfig === "function") {
    autoSaveConfig();
  }
}

function triggerCanvasRedraw() {
  if (window.redrawActiveCampaign) window.redrawActiveCampaign();
}

function updateDeleteAssetButton() {
  const btn = document.getElementById("btnDeleteAsset");
  if (btn) {
    if (STAGE_STATE.selectedElement) btn.classList.remove("hidden");
    else btn.classList.add("hidden");
  }
  updateSelectedElementControls();
}

function updateSelectedElementControls() {
  const container = document.getElementById("selectedDecorationControls");
  const slider = document.getElementById("sliderSelectedElementOpacity");
  const label = document.getElementById("labelSelectedElementOpacity");
  
  if (container) {
    if (STAGE_STATE.selectedElement) {
      container.classList.remove("hidden");
      if (slider) {
        const op = STAGE_STATE.selectedElement.opacity !== undefined ? STAGE_STATE.selectedElement.opacity : 1.0;
        slider.value = op;
        if (label) label.textContent = Number(op).toFixed(2);
      }
    } else {
      container.classList.add("hidden");
    }
  }
}

function changeSelectedElementOpacity(val) {
  if (STAGE_STATE.selectedElement) {
    STAGE_STATE.selectedElement.opacity = parseFloat(val);
    const label = document.getElementById("labelSelectedElementOpacity");
    if (label) label.textContent = Number(val).toFixed(2);
    triggerCanvasRedraw();
    if (typeof autoSaveConfig === "function") autoSaveConfig();
  }
}
