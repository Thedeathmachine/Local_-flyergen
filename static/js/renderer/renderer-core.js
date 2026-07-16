/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Master Graphics Loop Orchestrator (static/js/renderer/renderer-core.js)
 * 
 * Clears and redraws all layers on the stage in their precise stack order.
 * No HTML tags allowed here.
 */

/**
 * Primary rendering loop. Clears and draws the entire canvas.
 */
function redrawActiveCampaign() {
  const canvasElement = getCanvas();
  const ctxElement = getContext();
  if (!canvasElement || !ctxElement) return;

  // Clear stage
  ctxElement.clearRect(0, 0, canvasElement.width, canvasElement.height);
  STAGE_STATE.textHitBoxes = []; // Reset active text hitboxes on redraw

  // 1. Draw Base Background Color (Defined in js/renderer/draw-background.js)
  drawBackgroundColor();

  // 2. Draw Layer A (Background Decorative Assets - Defined in js/renderer/draw-background.js)
  renderDecorativeLayer("bgAssets");

  // 3. Draw Header Title Pill (Wellness vs Creative - Defined in js/renderer/draw-header.js)
  renderHeaderPill();

  // 4. Retrieve Bounding Coordinates from Layout Engine
  const numCards = APP_DATA.selectedItems.length;
  const layout = getLayoutGeometry(numCards);

  // 5. Draw Content Cards (Layer B) Dynamically using the active Campaign Plugin
  const campaign = CAMPAIGNS[CONFIG.modes.active];
  if (campaign && campaign.drawCard) {
    APP_DATA.selectedItems.forEach((item, index) => {
      const cardGeometry = layout.cards[index];
      campaign.drawCard(cardGeometry, item);
    });
  }

  // 6. Draw Layer C (Foreground Decorative Assets - Defined in js/renderer/draw-background.js)
  renderDecorativeLayer("fgAssets");

  // 7. Draw Visual Footer (Disclaimers & Brand Logo - Defined in js/renderer/draw-footer.js)
  renderFooterElements(layout.canvas.height);

  // 8. Draw Bounding Boxes and Transformation Handles if an Asset is Selected
  if (STAGE_STATE.selectedElement) {
    drawAssetTransformationHandles(STAGE_STATE.selectedElement);
  }
}

// Map the redraw routine globally so CanvasSetup can access it
window.redrawActiveCampaign = redrawActiveCampaign;
