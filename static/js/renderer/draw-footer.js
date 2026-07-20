/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Footer Disclaimer & Brand Logo Painter (static/js/renderer/draw-footer.js)
 * 
 * Paints the disclaimer copy and the dynamic brand logo PNG at the bottom.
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
  if (!isExportingTextHidden()) {
    const disclaimerText = "*What Next is an experience and workshop discovery platform and is in no way affiliated with these events.";
    const footerSize = CONFIG.creativeCard.footerFontSize !== undefined ? CONFIG.creativeCard.footerFontSize : 11.5;
    ctxElement.fillStyle = "#31106a";
    ctxElement.font = `${footerSize}px ${CONFIG.typography.footer}`;
    ctxElement.textAlign = "center";
    
    const footerOffsetX = CONFIG.creativeCard.footerOffsetX !== undefined ? CONFIG.creativeCard.footerOffsetX : 0;
    const footerOffsetY = CONFIG.creativeCard.footerOffsetY !== undefined ? CONFIG.creativeCard.footerOffsetY : 0;
    ctxElement.fillText(disclaimerText, canvasElement.width / 2 + footerOffsetX, canvasHeight - 75 + footerOffsetY);
  }

  // 2. Draw the Brand Logo
  // If the dynamic, auto-discovered brand logo URL is loaded, it is rendered.
  // Otherwise, the fallback clean centered text brand logo is rendered.
  const logoOpacity = CONFIG.creativeCard.logoOpacity !== undefined ? CONFIG.creativeCard.logoOpacity : 1.0;
  const logoWidth = CONFIG.creativeCard.logoWidth !== undefined ? CONFIG.creativeCard.logoWidth : 200;
  
  let logoHeight = logoWidth * (30 / 200); // default aspect ratio fallback
  if (CONFIG.assets.brandLogoUrl && typeof IMAGE_CACHE !== "undefined") {
    const cachedImg = IMAGE_CACHE[CONFIG.assets.brandLogoUrl];
    if (cachedImg && cachedImg.complete && cachedImg.width && cachedImg.height) {
      logoHeight = logoWidth * (cachedImg.height / cachedImg.width);
    }
  }
  
  ctxElement.globalAlpha = logoOpacity; // Independent transparency slider
  const logoOffsetX = CONFIG.creativeCard.logoOffsetX !== undefined ? CONFIG.creativeCard.logoOffsetX : 0;
  const logoOffsetY = CONFIG.creativeCard.logoOffsetY !== undefined ? CONFIG.creativeCard.logoOffsetY : 0;
  const logoY = canvasHeight - 35 - logoHeight / 2 + logoOffsetY;

  if (CONFIG.assets.brandLogoUrl) {
    drawAsynchronousImage(
      ctxElement, 
      CONFIG.assets.brandLogoUrl, 
      canvasElement.width / 2 - logoWidth / 2 + logoOffsetX, 
      logoY, 
      logoWidth, // Independent size slider
      logoHeight
    );
  } else {
    if (!isExportingTextHidden()) {
      ctxElement.fillStyle = "#31106a";
      ctxElement.font = `bold 16px ${CONFIG.typography.footer}`;
      ctxElement.textAlign = "center";
      ctxElement.fillText("WHAT NEXT", canvasElement.width / 2 + logoOffsetX, canvasHeight - 30 + logoOffsetY);
    }
  }

  ctxElement.restore();
}
