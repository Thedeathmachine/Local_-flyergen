/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Arched Paper Shadow Painter (static/js/renderer/draw-shadow.js)
 * 
 * Draws the aesthetic, custom arched lifted-paper bridge shadow.
 * No HTML tags allowed here.
 */

// Constants to define her signature "arched paper-lift" shadow bounds
const BRIDGE_SHADOW = {
  yOffset: 0.88,
  xOffset: 0.97,
  buffer: 0.001,
  height: 0.18,
  sideInset: 0.029,
  archDepth: 1.2,
  blur: 15,
  opacity: 0.4
};

/**
 * Draws her exact custom geometric bridge shadow underneath her card bodies.
 * Fully mapped to her dynamic, on-screen sliders.
 */
function drawBridgeShadow(x, y, imageWidth, bodyWidth, bodyHeight) {
  const ctxElement = getContext();
  if (!ctxElement) return;

  const cardConfig = CONFIG.creativeCard;

  // 1. Calculate her exact custom shadow geometry using her active slider offsets
  const activeXOffset = cardConfig.shadowXOffset !== undefined ? cardConfig.shadowXOffset : BRIDGE_SHADOW.xOffset;
  const activeYOffset = cardConfig.shadowYOffset !== undefined ? cardConfig.shadowYOffset : BRIDGE_SHADOW.yOffset;
  const activeSideInset = cardConfig.shadowSideInset !== undefined ? cardConfig.shadowSideInset : BRIDGE_SHADOW.sideInset;
  const activeArchDepth = cardConfig.shadowArchHeight !== undefined ? cardConfig.shadowArchHeight : BRIDGE_SHADOW.archDepth;

  const shadowX = x + imageWidth * activeXOffset;
  const width = bodyWidth * (1 + BRIDGE_SHADOW.buffer);
  const shadowHeight = bodyHeight * BRIDGE_SHADOW.height;
  const topY = y + bodyHeight * activeYOffset;
  const bottomY = topY + shadowHeight;
  const sideInset = width * activeSideInset;
  const archDepth = shadowHeight * activeArchDepth;

  ctxElement.save();
  
  // REUSE ORIGINAL SHADOW LOGIC:
  // Uses standard, hardware-accelerated canvas shadow properties to blur her custom path.
  ctxElement.shadowColor = `rgba(0,0,0,${BRIDGE_SHADOW.opacity})`;
  ctxElement.shadowBlur = BRIDGE_SHADOW.blur;
  ctxElement.shadowOffsetY = 4; // micro Y-offset to match the physical lift height
  
  // Paint with a near-invisible fill so only the native blurred shadow renders
  ctxElement.fillStyle = "rgba(255,255,255,0.01)";

  ctxElement.beginPath();
  // 1. Flat top boundary
  ctxElement.moveTo(shadowX, topY);
  ctxElement.lineTo(shadowX + width, topY);
  
  // 2. Angled right side
  ctxElement.lineTo(shadowX + width - sideInset, bottomY);
  
  // 3. Arched bottom curve (Quadratic Bezier)
  ctxElement.quadraticCurveTo(
    shadowX + width / 2,
    bottomY - archDepth,
    shadowX + sideInset,
    bottomY
  );
  
  // 4. Closed left boundary
  ctxElement.closePath();
  ctxElement.fill();

  // Reset filter back to default
  ctxElement.filter = "none";
  ctxElement.restore();
}

/**
 * Utility helper to convert her custom hex inputs to RGBA dynamically inside her drawing loop.
 */
function hexToRgba(hex, alpha) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16) || 0;
  const g = parseInt(clean.substring(2, 4), 16) || 0;
  const b = parseInt(clean.substring(4, 6), 16) || 0;
  return `rgba(${r},${g},${b},${alpha})`;
}
