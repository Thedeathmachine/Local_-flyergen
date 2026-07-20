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
 * Returns a complete geometry coordinate map by dynamically querying the active layout type.
 */
function getLayoutGeometry(numCards, layoutType) {
  if (!layoutType) {
    const campaign = CAMPAIGNS[CONFIG.modes.active];
    layoutType = campaign ? campaign.defaultLayout : "stack";
  }

  const layoutAlgorithm = LAYOUTS[layoutType];
  if (!layoutAlgorithm || !layoutAlgorithm.calculate) {
    console.error(`LayoutEngine: Layout '${layoutType}' is not registered or missing calculate.`);
    return null;
  }
  
  const canvasWidth = CONFIG.canvas.width;
  const canvasHeight = CONFIG.canvas.height;
  
  const layout = {
    canvas: { width: canvasWidth, height: canvasHeight },
    header: {
      w: CONFIG.header.width,
      h: CONFIG.header.height,
      x: (canvasWidth - CONFIG.header.width) / 2 + (CONFIG.header.offsetX !== undefined ? CONFIG.header.offsetX : 0), // Centered horizontally
      y: CONFIG.header.top + (CONFIG.header.offsetY !== undefined ? CONFIG.header.offsetY : 0),
      radius: CONFIG.header.radius
    },
    cards: layoutAlgorithm.calculate(numCards, canvasWidth, canvasHeight)
  };

  return layout;
}
