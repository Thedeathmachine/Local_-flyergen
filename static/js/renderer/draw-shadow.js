/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Arched Paper Shadow Painter (static/js/renderer/draw-shadow.js)
 * 
 * Draws the aesthetic, custom arched lifted-paper bridge shadow.
 * No HTML tags allowed here.
 */

// Constants to define the signature "arched paper-lift" shadow bounds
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
 * Draws the custom geometric bridge shadow underneath the card bodies.
 * Fully mapped to the dynamic, on-screen sliders.
 */
function drawBridgeShadow(x, y, imageWidth, bodyWidth, bodyHeight) {
  const ctxElement = getContext();
  if (!ctxElement) return;

  const cardConfig = CONFIG.creativeCard;

  // 1. Calculate the custom shadow geometry using the active slider offsets
  const activeXOffset = cardConfig.shadowXOffset !== undefined ? cardConfig.shadowXOffset : BRIDGE_SHADOW.xOffset;
  const activeYOffset = cardConfig.shadowYOffset !== undefined ? cardConfig.shadowYOffset : BRIDGE_SHADOW.yOffset;
  const activeSideInset = cardConfig.shadowSideInset !== undefined ? cardConfig.shadowSideInset : BRIDGE_SHADOW.sideInset;
  const activeArchDepth = cardConfig.shadowArchHeight !== undefined ? cardConfig.shadowArchHeight : BRIDGE_SHADOW.archDepth;
  const activeBlur = cardConfig.shadowBlur !== undefined ? cardConfig.shadowBlur : BRIDGE_SHADOW.blur;
  const activeOpacity = cardConfig.shadowOpacity !== undefined ? cardConfig.shadowOpacity : BRIDGE_SHADOW.opacity;

  const shadowX = x + imageWidth * activeXOffset;
  const width = bodyWidth * (1 + BRIDGE_SHADOW.buffer);
  const shadowHeight = bodyHeight * BRIDGE_SHADOW.height;
  const topY = y + bodyHeight * activeYOffset;
  const bottomY = topY + shadowHeight;
  const sideInset = width * activeSideInset;
  const archDepth = shadowHeight * activeArchDepth;

  ctxElement.save();
  
  // Use the offscreen rendering technique to ensure high-fidelity, high-density shadow casting
  const offscreenOffset = 10000;
  
  ctxElement.shadowColor = `rgba(0,0,0,${activeOpacity})`;
  ctxElement.shadowBlur = activeBlur;
  ctxElement.shadowOffsetX = offscreenOffset;
  ctxElement.shadowOffsetY = 4; // micro Y-offset to match the physical lift height
  
  // Draw a fully solid color shape offscreen so the shadow gets full density modulated ONLY by shadowColor
  ctxElement.fillStyle = "rgba(0,0,0,1.0)";

  ctxElement.beginPath();
  // 1. Flat top boundary (shifted left by offscreenOffset)
  ctxElement.moveTo(shadowX - offscreenOffset, topY);
  ctxElement.lineTo(shadowX + width - offscreenOffset, topY);
  
  // 2. Angled right side
  ctxElement.lineTo(shadowX + width - sideInset - offscreenOffset, bottomY);
  
  // 3. Arched bottom curve (Quadratic Bezier)
  ctxElement.quadraticCurveTo(
    shadowX + width / 2 - offscreenOffset,
    bottomY - archDepth,
    shadowX + sideInset - offscreenOffset,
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
 * Draws a generic card shadow with parameters like width/height ratios, offsets, and transparency/opacity.
 */
function drawGenericCardShadow(cardX, cardY, cardW, cardH, radiusRatio) {
  const ctxElement = getContext();
  if (!ctxElement) return;

  const shadowConf = CONFIG.genericShadow || {
    widthRatio: 1.0,
    heightRatio: 1.0,
    xOffset: 0,
    yOffset: 8,
    blur: 15,
    opacity: 0.15
  };

  // Calculate actual shadow width and height based on scaling ratios
  const sW = cardW * shadowConf.widthRatio;
  const sH = cardH * shadowConf.heightRatio;

  // Calculate coordinates factoring in offsets, centering the scaled shadow relative to the card if scaled
  const sX = cardX + shadowConf.xOffset + (cardW - sW) / 2;
  const sY = cardY + shadowConf.yOffset + (cardH - sH) / 2;

  // Calculate corner radius
  let radius = cardH * radiusRatio;
  if (isNaN(radius) || radius < 0) {
    radius = 0;
  }

  ctxElement.save();

  // Draw the shadow source shape far offscreen to avoid showing the shape's fill itself,
  // and offset the shadow by the exact same distance to place the blurred shadow where the card is.
  const offscreenOffset = 10000;

  ctxElement.shadowColor = `rgba(0,0,0,${shadowConf.opacity})`;
  ctxElement.shadowBlur = shadowConf.blur;
  ctxElement.shadowOffsetX = offscreenOffset;
  ctxElement.shadowOffsetY = 0;

  // Draw a fully solid color shape offscreen so the shadow gets full density modulated ONLY by shadowColor
  ctxElement.fillStyle = "rgba(0,0,0,1.0)";

  ctxElement.beginPath();
  if (typeof ctxElement.roundRect === "function") {
    ctxElement.roundRect(sX - offscreenOffset, sY, sW, sH, radius);
  } else {
    ctxElement.rect(sX - offscreenOffset, sY, sW, sH);
  }
  ctxElement.fill();

  ctxElement.restore();
}

/**
 * Utility helper to convert custom hex inputs to RGBA dynamically inside the drawing loop.
 */
function hexToRgba(hex, alpha) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16) || 0;
  const g = parseInt(clean.substring(2, 4), 16) || 0;
  const b = parseInt(clean.substring(4, 6), 16) || 0;
  return `rgba(${r},${g},${b},${alpha})`;
}
