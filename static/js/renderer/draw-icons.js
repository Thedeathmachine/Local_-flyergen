/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Brand Metadata Icons Painter (static/js/renderer/draw-icons.js)
 * 
 * Paints the custom, auto-discovered brand icons or gracefully falls back 
 * to clean emoji text indicators.
 * No HTML tags allowed here.
 */

// Local Icon Image cache
const ICON_IMAGE_CACHE = {};

/**
 * Draws a metadata icon next to card details.
 * If the dynamic URL is missing, falls back to rendering a text emoji cleanly.
 */
function drawMetadataIcon(ctxElement, iconKey, fallbackEmoji, x, y, size = 16) {
  const iconUrl = CONFIG.assets.icons[iconKey];
  const activeOpacity = CONFIG.creativeCard.iconOpacity !== undefined ? CONFIG.creativeCard.iconOpacity : 1.0;
  const activeWidth = Number(CONFIG.creativeCard.iconWidth !== undefined ? CONFIG.creativeCard.iconWidth : size) || 16;
  let activeHeight = activeWidth;
  if (ICON_IMAGE_CACHE[iconKey] && ICON_IMAGE_CACHE[iconKey].complete && ICON_IMAGE_CACHE[iconKey].width && ICON_IMAGE_CACHE[iconKey].height) {
    activeHeight = activeWidth * (ICON_IMAGE_CACHE[iconKey].height / ICON_IMAGE_CACHE[iconKey].width);
  }
  
  if (iconUrl) {
    if (ICON_IMAGE_CACHE[iconKey] && ICON_IMAGE_CACHE[iconKey].originalSrc === iconUrl) {
      if (ICON_IMAGE_CACHE[iconKey].complete) {
        ctxElement.save();
        ctxElement.globalAlpha = activeOpacity; // Shared transparency slider setting
        ctxElement.drawImage(ICON_IMAGE_CACHE[iconKey], x, y - activeHeight / 2, activeWidth, activeHeight); // Shared size
        ctxElement.restore();
        return true;
      }
    } else {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.originalSrc = iconUrl;
      img.onload = function() {
        ICON_IMAGE_CACHE[iconKey] = img;
        triggerCanvasRedraw(); // Re-trigger loop once the brand icon loads
      };
      img.src = iconUrl;
    }
    return false;
  }
  
  // Robust Fallback: Draw emoji if the custom PNG has not been uploaded yet
  ctxElement.save();
  ctxElement.globalAlpha = activeOpacity;
  ctxElement.font = `${Math.min(activeWidth, activeHeight)}px Arial`;
  ctxElement.textAlign = "left";
  ctxElement.textBaseline = "middle";
  ctxElement.fillText(fallbackEmoji, x, y);
  ctxElement.restore();
  return true;
}
