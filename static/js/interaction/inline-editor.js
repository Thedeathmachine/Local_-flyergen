/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Canvas Inline Text Editor Spawner (static/js/interaction/inline-editor.js)
 * 
 * Spawns an absolute HTML textarea styled over the canvas text bounds
 * to handle on-the-go double-tap text edits.
 * No HTML tags allowed here.
 */

/**
 * Event handler triggered when a double-tap hits an active text field.
 */
function handleDoubleTapInlineEdit(e) {
  const hitBox = e.detail;
  const canvasElement = getCanvas();
  const rect = canvasElement.getBoundingClientRect();
  const container = document.getElementById("canvasInputOverlayContainer");
  if (!container) return;
  
  container.innerHTML = "";

  const scaleX = rect.width / canvasElement.width;
  const scaleY = rect.height / canvasElement.height;

  const overlayX = rect.left + window.scrollX + (hitBox.x * scaleX);
  const overlayY = rect.top + window.scrollY + (hitBox.y * scaleY);
  const overlayW = hitBox.w * scaleX;
  const overlayH = hitBox.h * scaleY;

  const textarea = document.createElement("textarea");
  textarea.className = "canvas-editor-overlay";
  textarea.value = hitBox.itemRef[hitBox.fieldKey] || "";
  
  textarea.style.left = `${overlayX}px`;
  textarea.style.top = `${overlayY}px`;
  textarea.style.width = `${overlayW}px`;
  textarea.style.height = `${overlayH}px`;
  
  textarea.style.fontSize = `${14 * scaleY}px`; 

  textarea.onblur = function() {
    const newValue = textarea.value.trim();
    if (newValue) {
      hitBox.itemRef[hitBox.fieldKey] = newValue;
      triggerCanvasRedraw();
    }
    container.innerHTML = ""; 
  };

  textarea.onkeydown = function(evt) {
    if (evt.key === "Enter" && !evt.shiftKey) {
      evt.preventDefault();
      textarea.blur();
    }
  };

  container.appendChild(textarea);
  textarea.focus(); // Pops up the mobile keyboard instantly
}
