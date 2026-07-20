/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Asynchronous Image Loader & Caching Engine (static/js/renderer/draw-image.js)
 * 
 * Pre-loads custom images, caches them, and automatically triggers canvas 
 * redraws once fully loaded to prevent blank-flash rendering.
 * No HTML tags allowed here.
 */

// Image Loader Cache map
const IMAGE_CACHE = {};

/**
 * Draws a standard, unclipped image on the canvas. 
 * Safely triggers an asynchronous redraw of the stage once the source PNG finishes loading.
 */
function drawAsynchronousImage(ctxElement, src, x, y, w, h) {
  if (!src) return;
  
  if (IMAGE_CACHE[src]) {
    if (IMAGE_CACHE[src].complete) {
      ctxElement.drawImage(IMAGE_CACHE[src], x, y, w, h);
    }
  } else {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = function() {
      IMAGE_CACHE[src] = img;
      // Re-trigger the main drawing loop now that the asset is ready in memory
      triggerCanvasRedraw(); 
    };
    img.src = src;
  }
}

/**
 * Draws an image clipped inside a rounded rectangle path. 
 * Implements proportional cover cropping to prevent visual squishing or stretching.
 */
function drawAsynchronousClippedImage(ctxElement, src, x, y, w, h, radius) {
  if (!src) return;
  
  if (IMAGE_CACHE[src]) {
    if (IMAGE_CACHE[src].complete) {
      ctxElement.save();
      ctxElement.beginPath();
      ctxElement.roundRect(x, y, w, h, radius);
      ctxElement.clip();
      
      // Proportional Cover-Fit: Scales and crops image cleanly inside boundaries
      drawCoverImage(ctxElement, IMAGE_CACHE[src], x, y, w, h);
      
      ctxElement.restore();
    }
  } else {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = function() {
      IMAGE_CACHE[src] = img;
      triggerCanvasRedraw(); // Redraws to paint the loaded image seamlessly
    };
    img.src = src;
  }
}

/**
 * Proportional Cover Crop helper. 
 * Scales the image proportionally so that it completely fills the card image box, 
 * clipping any left/right or top/bottom overflow.
 */
function drawCoverImage(ctxElement, img, x, y, w, h) {
  const imgRatio = img.width / img.height;
  const targetRatio = w / h;
  let sx, sy, sw, sh;
  
  if (imgRatio > targetRatio) {
    // Image is wider than target crop box: crop left and right edges
    sh = img.height;
    sw = sh * targetRatio;
    sx = (img.width - sw) / 2;
    sy = 0;
  } else {
    // Image is taller than target crop box: crop top and bottom edges
    sw = img.width;
    sh = sw / targetRatio;
    sx = 0;
    sy = (img.height - sh) / 2;
  }
  
  ctxElement.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}
