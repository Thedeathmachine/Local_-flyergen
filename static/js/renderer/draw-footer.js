/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Footer Disclaimer & Brand Logo Painter (static/js/renderer/draw-footer.js)
 * 
 * Paints the disclaimer copy and her dynamic brand logo PNG at the bottom.
 * No HTML tags allowed here.
 */

/**
 * Draws the brand logo and disclaimer footer text at the bottom.
 */
function renderFooterElements(canvasHeight) {
  const ctxElement = getContext();
  const canvasElement = getCanvas();
  if (!ctxElement || !canvasElement) return;

  ctxElement.save();
  
  // 1. Draw the disclaimer text (Centered above the logo)
  const disclaimerText = "*What Next is an experience and workshop discovery platform and is in no way affiliated with these events.";
  ctxElement.fillStyle = "#31106a";
  ctxElement.font = `11.5px ${CONFIG.typography.footer}`;
  ctxElement.textAlign = "center";
  ctxElement.fillText(disclaimerText, canvasElement.width / 2, canvasHeight - 75);

  // 2. Draw the Brand Logo
  // If her dynamic, auto-discovered brand logo URL is loaded, we paint it.
  // Otherwise, we fallback to drawing her clean centered text brand logo.
  const logoOpacity = CONFIG.creativeCard.logoOpacity !== undefined ? CONFIG.creativeCard.logoOpacity : 1.0;
  const logoWidth = CONFIG.creativeCard.logoSize !== undefined ? CONFIG.creativeCard.logoSize : 200;
  const logoHeight = logoWidth * 0.15; // Preserve standard landscape logo ratio
  
  ctxElement.globalAlpha = logoOpacity; // Independent transparency slider [1]

  if (CONFIG.assets.brandLogoUrl) {
    drawAsynchronousImage(
      ctxElement, 
      CONFIG.assets.brandLogoUrl, 
      canvasElement.width / 2 - logoWidth / 2, 
      canvasHeight - 55, 
      logoWidth, // Independent size slider [1]
      logoHeight
    );
  } else {
    ctxElement.fillStyle = "#31106a";
    ctxElement.font = `bold 16px ${CONFIG.typography.footer}`;
    ctxElement.textAlign = "center";
    ctxElement.fillText("WHAT NEXT", canvasElement.width / 2, canvasHeight - 40);
  }

  ctxElement.restore();
}
