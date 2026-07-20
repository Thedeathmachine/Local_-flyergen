/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Header Title Pill Painter (static/js/renderer/draw-header.js)
 * 
 * Paints the top rounded gradient title bar on the flyer.
 * No HTML tags allowed here.
 */

/**
 * Draws the top gradient-filled rounded rectangle pill and the centered title text.
 */
function renderHeaderPill() {
  const ctxElement = getContext();
  const canvasElement = getCanvas();
  if (!ctxElement || !canvasElement) return;
  
  const w = CONFIG.header.width;
  const h = CONFIG.header.height;
  const offsetX = CONFIG.header.offsetX !== undefined ? CONFIG.header.offsetX : 0;
  const offsetY = CONFIG.header.offsetY !== undefined ? CONFIG.header.offsetY : 0;
  const x = (canvasElement.width - w) / 2 + offsetX;
  const y = CONFIG.header.top + offsetY;
  const radius = CONFIG.header.radius;

  ctxElement.save();
  
  // 1. Create the exact 3-stop Linear Gradient (Left -> Center -> Right)
  const grad = ctxElement.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, CONFIG.colors.headerPillGradient.left);
  grad.addColorStop(0.5, CONFIG.colors.headerPillGradient.center);
  grad.addColorStop(1, CONFIG.colors.headerPillGradient.right);

  ctxElement.fillStyle = grad;
  ctxElement.beginPath();
  ctxElement.roundRect(x, y, w, h, radius);
  ctxElement.fill();

  // 2. Resolve campaign title dynamically based on active mode & selected dropdown option
  const mode = CONFIG.modes.active;
  let titleText = "WHAT NEXT WELLNESS";
  
  if (mode === "creative") {
    const select = document.getElementById("citySelect");
    const activeCityName = (select && select.options && select.selectedIndex >= 0 && select.options[select.selectedIndex]) 
      ? select.options[select.selectedIndex].text 
      : "TRICITY";
    titleText = "WHAT NEXT IN " + activeCityName.toUpperCase();
  }

  // 3. Draw the centered Header Text
  if (!isExportingTextHidden()) {
    ctxElement.fillStyle = CONFIG.colors.textLight;
    ctxElement.font = `bold ${CONFIG.header.text.size}px ${CONFIG.typography.header}`;
    ctxElement.textAlign = "center";
    ctxElement.textBaseline = "middle";
    
    // Micro Y-offset (+2px) for exact vertical typography alignment
    ctxElement.fillText(titleText, x + w / 2, y + h / 2 + 2); 
  } 

  ctxElement.restore();
}
