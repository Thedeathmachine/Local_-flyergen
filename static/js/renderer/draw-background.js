/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Background & Decoration Layer Painter (static/js/renderer/draw-background.js)
 * 
 * Fills the canvas background color and draws the transparent background/foreground assets.
 * No HTML tags allowed here.
 */

/**
 * Fills the canvas base layer with the active background color setting.
 */
function drawBackgroundColor() {
  const ctxElement = getContext();
  const canvasElement = getCanvas();
  if (!ctxElement || !canvasElement) return;

  ctxElement.fillStyle = CONFIG.colors.background;
  ctxElement.fillRect(0, 0, canvasElement.width, canvasElement.height);
}

/**
 * Iterates over the specified assets list (Layer A or Layer C)
 * and draws the transparent PNG elements at their exact position and rotation.
 */
function renderDecorativeLayer(layerName) {
  const ctxElement = getContext();
  if (!ctxElement) return;

  const assets = CONFIG.layers[layerName];
  if (!assets || !Array.isArray(assets)) return;
  
  assets.forEach(asset => {
    if (!asset.img) return;
    
    ctxElement.save();
    // Move canvas origin to the center of the asset
    ctxElement.translate(asset.x, asset.y);
    // Rotate canvas around the asset's center origin
    ctxElement.rotate(asset.rotation);
    
    // Apply opacity/transparency if specified
    ctxElement.globalAlpha = (asset.opacity !== undefined) ? asset.opacity : 1.0;
    
    // Paint the image centered on its translated origin
    ctxElement.drawImage(asset.img, -asset.w / 2, -asset.h / 2, asset.w, asset.h);
    ctxElement.restore();
  });
}
