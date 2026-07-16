/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Brand Metadata Icons Painter (static/js/renderer/draw-icons.js)
 * 
 * Paints her custom, auto-discovered brand icons or gracefully falls back 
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
  const activeSize = CONFIG.creativeCard.iconSize !== undefined ? CONFIG.creativeCard.iconSize : size;
  
  if (iconUrl) {
    if (ICON_IMAGE_CACHE[iconKey]) {
      if (ICON_IMAGE_CACHE[iconKey].complete) {
        ctxElement.save();
        ctxElement.globalAlpha = activeOpacity; // Shared transparency slider setting [1]
        ctxElement.drawImage(ICON_IMAGE_CACHE[iconKey], x, y - activeSize / 2, activeSize, activeSize); // Shared size [1]
        ctxElement.restore();
        return true;
      }
    } else {
      const img = new Image();
      img.crossOrigin = "anonymous";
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
  ctxElement.font = `${activeSize}px Arial`;
  ctxElement.textAlign = "left";
  ctxElement.textBaseline = "middle";
  ctxElement.fillText(fallbackEmoji, x, y);
  ctxElement.restore();
  return true;
}
