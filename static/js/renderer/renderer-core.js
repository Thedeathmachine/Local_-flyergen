/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Master Graphics Loop Orchestrator
 */

function redrawActiveCampaign() {
  const canvasElement = getCanvas();
  const ctxElement = getContext();
  if (!canvasElement || !ctxElement) return;

  ctxElement.clearRect(0, 0, canvasElement.width, canvasElement.height);
  STAGE_STATE.textHitBoxes = []; 

  drawBackgroundColor();
  renderDecorativeLayer("bgAssets");
  renderHeaderPill();

  const numCards = APP_DATA.selectedItems.length;
  const campaign = CAMPAIGNS[CONFIG.modes.active];
  
  // Decoupled architecture: Resolve structure (layout) and visual style independently
  const layoutType = campaign ? campaign.defaultLayout : "stack";
  const styleType = campaign ? campaign.defaultStyle : "creative";

  const layout = getLayoutGeometry(numCards, layoutType);
  const style = STYLES[styleType];

  if (style && style.drawCard && layout && layout.cards) {
    APP_DATA.selectedItems.forEach((item, index) => {
      style.drawCard(layout.cards[index], item);
    });
  }

  renderDecorativeLayer("fgAssets");
  renderFooterElements(layout.canvas.height);

  // If an element is tapped, draw its manipulation points!
  if (STAGE_STATE.selectedElement) {
    drawAssetTransformationHandles(STAGE_STATE.selectedElement);
  }
}

window.redrawActiveCampaign = redrawActiveCampaign;

/**
 * Draws the dashed bounding box, corner resize handle, and top rotation stem.
 */
function drawAssetTransformationHandles(el) {
  const ctxElement = getContext();
  ctxElement.save();

  ctxElement.translate(el.x, el.y);
  ctxElement.rotate(el.rotation);

  // 1. Dashed bounding box
  ctxElement.strokeStyle = "#4f46e5";
  ctxElement.lineWidth = 2;
  ctxElement.setLineDash([6, 4]);
  ctxElement.strokeRect(-el.w / 2, -el.h / 2, el.w, el.h);

  // 2. Bottom-Right Resize Handle
  ctxElement.fillStyle = "#FFFFFF";
  ctxElement.setLineDash([]);
  const rx = el.w / 2;
  const ry = el.h / 2;
  ctxElement.fillRect(rx - 6, ry - 6, 12, 12);
  ctxElement.strokeRect(rx - 6, ry - 6, 12, 12);

  // 3. Top Rotation Handle
  const rotY = -(el.h / 2 + 30);
  ctxElement.beginPath();
  ctxElement.moveTo(0, -el.h / 2);
  ctxElement.lineTo(0, rotY);
  ctxElement.stroke();

  ctxElement.beginPath();
  ctxElement.arc(0, rotY, 6, 0, Math.PI * 2);
  ctxElement.fill();
  ctxElement.stroke();

  ctxElement.restore();
}
