/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Layout Geometry Engine Coordinator (static/js/layout/layout-engine.js)
 * 
 * Entrance coordinator for layout coordinates. Delegates to specialized
 * registered campaign plugins dynamically.
 * No HTML tags allowed here.
 */

/**
 * Main entrance point for layout calculations.
 * Returns a complete geometry coordinate map by dynamically querying the active campaign.
 */
function getLayoutGeometry(numCards, mode = CONFIG.modes.active) {
  const campaign = CAMPAIGNS[mode];
  if (!campaign || !campaign.getLayout) {
    console.error(`LayoutEngine: Campaign plugin '${mode}' is not registered or missing getLayout.`);
    return null;
  }
  
  const canvasWidth = CONFIG.canvas.width;
  const canvasHeight = CONFIG.canvas.height;
  
  const layout = {
    canvas: { width: canvasWidth, height: canvasHeight },
    header: {
      w: CONFIG.header.width,
      h: CONFIG.header.height,
      x: (canvasWidth - CONFIG.header.width) / 2, // Centered horizontally
      y: CONFIG.header.top,
      radius: CONFIG.header.radius
    },
    cards: campaign.getLayout(numCards, canvasWidth, canvasHeight) // Queries active campaign math dynamically
  };

  return layout;
}
