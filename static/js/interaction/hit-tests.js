/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Bounding and Transformation Hit-Testing (static/js/interaction/hit-tests.js)
 * 
 * Computes coordinate intersection math for dragging, resizing, and rotating
 * rotated 2D elements.
 * No HTML tags allowed here.
 */

/**
 * 2D Rotational Matrix Hit-Testing.
 * Rotates a mouse coordinate back by the negative of the element's angle 
 * to perform a standard aligned-bounding-box intersection check.
 */
function isPointInsideRotatedElement(px, py, element) {
  const dx = px - element.x;
  const dy = py - element.y;
  
  const cos = Math.cos(-element.rotation);
  const sin = Math.sin(-element.rotation);
  const rx = dx * cos - dy * sin;
  const ry = dx * sin + dy * cos;
  
  const halfW = element.w / 2;
  const halfH = element.h / 2;
  
  return (rx >= -halfW && rx <= halfW && ry >= -halfH && ry <= halfH);
}

/**
 * Checks if the click fell close to the corner resize handles.
 * Returns the handle coordinates if hit, otherwise null.
 */
function checkResizeHandleHit(px, py, element) {
  const halfW = element.w / 2;
  const halfH = element.h / 2;
  
  // Checking bottom-right corner for uniform aspect-ratio resizing
  const handles = [
    { x: halfW, y: halfH, type: "bottom-right" }
  ];
  
  for (let handle of handles) {
    const cos = Math.cos(element.rotation);
    const sin = Math.sin(element.rotation);
    const hx = element.x + (handle.x * cos - handle.y * sin);
    const hy = element.y + (handle.x * sin + handle.y * cos);
    
    const dist = Math.hypot(px - hx, py - hy);
    if (dist <= HANDLE_SIZE * 1.5) {
      return handle.type;
    }
  }
  return null;
}

/**
 * Checks if the click fell close to the top rotation handle.
 */
function checkRotateHandleHit(px, py, element) {
  const cos = Math.cos(element.rotation);
  const sin = Math.sin(element.rotation);
  
  const hx = element.x + (element.h / 2 + ROTATE_HANDLE_OFFSET) * sin;
  const hy = element.y - (element.h / 2 + ROTATE_HANDLE_OFFSET) * cos;
  
  const dist = Math.hypot(px - hx, py - hy);
  return dist <= HANDLE_SIZE * 1.5;
}
