/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Pointer Gesture State Machine (static/js/interaction/pointer-events.js)
 * 
 * Binds coordinate-sensitive mouse/touch listeners, tracking coordinates 
 * on drag, scale, and rotate movements.
 * No HTML tags allowed here.
 */

/**
 * Initializes the rendering surface. 
 * Called dynamically by index.html on window load.
 */
function prepareCanvas() {
  canvas = document.getElementById("flyerCanvas");
  ctx = canvas.getContext("2d");
  
  canvas.width = CONFIG.canvas.width;
  canvas.height = CONFIG.canvas.height;
  
  console.log("Canvas rendering context successfully initialized.");
}

/**
 * Returns the Canvas Element.
 */
function getCanvas() {
  return canvas;
}

/**
 * Returns the 2D Drawing Context.
 */
function getContext() {
  return ctx;
}

/**
 * Converts screen/viewport client coordinates to exact canvas-pixel coordinates
 * accounting for responsive CSS scaling.
 */
function getCanvasMouseCoords(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  const clientX = event.touches ? event.touches[0].clientX : event.clientX;
  const clientY = event.touches ? event.touches[0].clientY : event.clientY;
  
  return {
    x: (clientX - rect.left) * (canvas.width / rect.width),
    y: (clientY - rect.top) * (canvas.height / rect.height)
  };
}

/* ==========================================================================
   EVENT INITIALIZATIONS & GATES
   ========================================================================= */

function initCanvasInteractivity() {
  const canvasElement = getCanvas();
  if (!canvasElement) return;
  
  canvasElement.addEventListener("mousedown", handlePointerDown);
  canvasElement.addEventListener("mousemove", handlePointerMove);
  canvasElement.addEventListener("mouseup", handlePointerUp);
  
  // Touch support for mobile devices
  canvasElement.addEventListener("touchstart", handlePointerDown, { passive: false });
  canvasElement.addEventListener("touchmove", handlePointerMove, { passive: false });
  canvasElement.addEventListener("touchend", handlePointerUp, { passive: false });
}

function handlePointerDown(e) {
  const canvasElement = getCanvas();
  const coords = getCanvasMouseCoords(e, canvasElement);
  const currentTime = new Date().getTime();
  const tapLength = currentTime - STAGE_STATE.lastTapTime;
  
  if (e.cancelable) e.preventDefault();
  
  // 1. Check for Double-Tap Safety Rule (Inline Text Editing)
  if (tapLength < 300 && tapLength > 0) {
    for (let hitBox of STAGE_STATE.textHitBoxes) {
      if (coords.x >= hitBox.x && coords.x <= hitBox.x + hitBox.w &&
          coords.y >= hitBox.y && coords.y <= hitBox.y + hitBox.h) {
        
        // Dispatch custom edit event to trigger the HTML input overlay
        const editEvent = new CustomEvent("triggerCanvasTextEdit", { detail: hitBox });
        window.dispatchEvent(editEvent);
        
        STAGE_STATE.interactionMode = "idle";
        STAGE_STATE.lastTapTime = 0; 
        return;
      }
    }
  }
  STAGE_STATE.lastTapTime = currentTime;

  // 2. Handle Selected Element Interactions (Rotate / Resize)
  if (STAGE_STATE.selectedElement) {
    const el = STAGE_STATE.selectedElement;
    
    // Check Rotation Handle (Defined in js/interaction/hit-tests.js)
    if (checkRotateHandleHit(coords.x, coords.y, el)) {
      STAGE_STATE.interactionMode = "rotating";
      STAGE_STATE.elementStartRotation = el.rotation;
      STAGE_STATE.dragStartX = coords.x;
      STAGE_STATE.dragStartY = coords.y;
      return;
    }
    
    // Check Resize Handle (Defined in js/interaction/hit-tests.js)
    const handleType = checkResizeHandleHit(coords.x, coords.y, el);
    if (handleType) {
      STAGE_STATE.interactionMode = "resizing";
      STAGE_STATE.elementStartWidth = el.w;
      STAGE_STATE.elementStartHeight = el.h;
      STAGE_STATE.dragStartX = coords.x;
      STAGE_STATE.dragStartY = coords.y;
      return;
    }
  }

  // 3. Handle Element Selection & Dragging (Layer C takes priority over Layer A)
  // checks hit-testing math defined in js/interaction/hit-tests.js
  const layersToCheck = ["fgAssets", "bgAssets"];
  for (let layerName of layersToCheck) {
    const assets = CONFIG.layers[layerName];
    for (let i = assets.length - 1; i >= 0; i--) {
      const el = assets[i];
      if (isPointInsideRotatedElement(coords.x, coords.y, el)) {
        STAGE_STATE.selectedElement = el;
        STAGE_STATE.activeLayerName = layerName;
        STAGE_STATE.interactionMode = "dragging";
        
        STAGE_STATE.elementStartX = el.x;
        STAGE_STATE.elementStartY = el.y;
        STAGE_STATE.dragStartX = coords.x;
        STAGE_STATE.dragStartY = coords.y;
        
        triggerCanvasRedraw();
        return;
      }
    }
  }

  // 4. Click fell on empty space: deselect element
  if (STAGE_STATE.selectedElement) {
    STAGE_STATE.selectedElement = null;
    STAGE_STATE.activeLayerName = null;
    STAGE_STATE.interactionMode = "idle";
    triggerCanvasRedraw();
  }
}

function handlePointerMove(e) {
  if (STAGE_STATE.interactionMode === "idle" || !STAGE_STATE.selectedElement) return;
  if (e.cancelable) e.preventDefault();
  
  const canvasElement = getCanvas();
  const coords = getCanvasMouseCoords(e, canvasElement);
  const el = STAGE_STATE.selectedElement;
  
  const dx = coords.x - STAGE_STATE.dragStartX;
  const dy = coords.y - STAGE_STATE.dragStartY;
  
  switch (STAGE_STATE.interactionMode) {
    case "dragging":
      el.x = STAGE_STATE.elementStartX + dx;
      el.y = STAGE_STATE.elementStartY + dy;
      break;
      
    case "resizing":
      const distanceScale = 1 + (dx / STAGE_STATE.elementStartWidth);
      el.w = Math.max(30, STAGE_STATE.elementStartWidth * distanceScale);
      el.h = Math.max(30, STAGE_STATE.elementStartHeight * distanceScale);
      break;
      
    case "rotating":
      const angleNow = Math.atan2(coords.y - el.y, coords.x - el.x);
      const angleStart = Math.atan2(STAGE_STATE.dragStartY - el.y, STAGE_STATE.dragStartX - el.x);
      el.rotation = STAGE_STATE.elementStartRotation + (angleNow - angleStart);
      break;
  }
  
  triggerCanvasRedraw();
}

function handlePointerUp(e) {
  if (STAGE_STATE.interactionMode !== "idle") {
    STAGE_STATE.interactionMode = "idle";
    if (window.onCanvasAssetTransformed) {
      window.onCanvasAssetTransformed();
    }
  }
}

/**
 * Triggers a redraw of the rendering loop. Defined in renderer.js.
 */
function triggerCanvasRedraw() {
  if (window.redrawActiveCampaign) {
    window.redrawActiveCampaign();
  }
}
