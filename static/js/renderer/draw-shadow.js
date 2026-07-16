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
 * Draws her exact custom geometric bridge shadow underneath the card bodies.
 */
function drawBridgeShadow(x, y, imageWidth, bodyWidth, bodyHeight) {
  const ctxElement = getContext();
  if (!ctxElement) return;

  // 1. Calculate her exact custom shadow geometry offsets (Omitted previously)
  const shadowX = x + imageWidth * BRIDGE_SHADOW.xOffset;
  const width = bodyWidth * (1 + BRIDGE_SHADOW.buffer);
  const shadowHeight = bodyHeight * BRIDGE_SHADOW.height;
  const topY = y + bodyHeight * BRIDGE_SHADOW.yOffset;
  const bottomY = topY + shadowHeight;
  const sideInset = width * BRIDGE_SHADOW.sideInset;
  const archDepth = shadowHeight * BRIDGE_SHADOW.archDepth;

  ctxElement.save();
  
  // REUSE ORIGINAL SHADOW LOGIC:
  // Uses standard, hardware-accelerated canvas shadow properties to blur her custom path.
  // This achieves her signature visual paper-lift depth with 100% WebView compatibility.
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
  
  ctxElement.restore();
}
