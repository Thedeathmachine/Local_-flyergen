/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Canvas Inline Text Editor Spawner (static/js/interaction/inline-editor.js)
 * 
 * Spawns an absolute HTML textarea styled over the canvas text bounds
 * to handle on-the-go double-tap text edits.
 * No HTML tags allowed here.
 */

const FIELD_KEYS_MAP = {
  "workshop name": ["workshop name", "workshop_name", "name", "title", "workshop"],
  "type of retreat": ["type of retreat", "type of retreats", "retreat name", "retreat type", "name of retreat", "name", "title", "retreat", "activity"],
  "points to include": ["points to include", "points", "description", "details", "about", "summary", "points_to_include"],
  "time": ["time", "timings", "duration", "hours"],
  "price": ["price", "cost", "fee", "amount", "ticket price"],
  "location": ["location", "venue", "address", "place"],
  "host": ["host", "organiser", "organizer", "by", "conducted by"],
  "date": ["date", "when", "dates"]
};

function getFuzzyFieldValue(itemRef, fieldKey) {
  const possibleKeys = FIELD_KEYS_MAP[fieldKey] || [fieldKey];
  for (const key of possibleKeys) {
    if (itemRef[key] !== undefined && itemRef[key] !== null && String(itemRef[key]).trim() !== "") {
      return String(itemRef[key]);
    }
  }
  // Try exact key match next
  if (itemRef[fieldKey] !== undefined && itemRef[fieldKey] !== null) {
    return String(itemRef[fieldKey]);
  }
  return "";
}

function setFuzzyFieldValue(itemRef, fieldKey, newValue) {
  const possibleKeys = FIELD_KEYS_MAP[fieldKey] || [fieldKey];
  for (const key of possibleKeys) {
    if (itemRef[key] !== undefined) {
      itemRef[key] = newValue;
      return;
    }
  }
  // Fallback: search case insensitively
  const existingKeys = Object.keys(itemRef);
  for (const k of existingKeys) {
    if (k.toLowerCase().trim() === fieldKey.toLowerCase().trim()) {
      itemRef[k] = newValue;
      return;
    }
  }
  itemRef[possibleKeys[0]] = newValue;
}

/**
 * Event handler triggered when a double-tap hits an active text field.
 */
function handleDoubleTapInlineEdit(e) {
  const hitBox = e.detail;
  const container = document.getElementById("canvasInputOverlayContainer");
  if (!container) return;
  
  // Set container styles to align perfectly with the canvas coordinate space
  container.style.position = "absolute";
  container.style.top = "0";
  container.style.left = "0";
  container.style.width = "100%";
  container.style.height = "100%";
  container.style.pointerEvents = "none";
  container.innerHTML = "";

  // Spawn an elegant popup positioned near the text box being edited
  const popover = document.createElement("div");
  popover.className = "canvas-editor-popover";
  
  popover.style.position = "absolute";
  popover.style.zIndex = "2000";
  popover.style.backgroundColor = "#ffffff";
  popover.style.border = "3px solid var(--accent-indigo)";
  popover.style.borderRadius = "14px";
  popover.style.boxShadow = "0 15px 35px rgba(0,0,0,0.25)";
  popover.style.padding = "16px";
  popover.style.display = "flex";
  popover.style.flexDirection = "column";
  popover.style.gap = "10px";
  popover.style.pointerEvents = "auto";
  popover.style.transform = "scale(0.95)";
  popover.style.transition = "transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)";
  
  // Size calculations in canvas space (1080x1350)
  const popoverW = Math.max(380, hitBox.w + 80);
  popover.style.width = `${popoverW}px`;
  
  // Center horizontally relative to hit box, bound within canvas margins
  const popoverX = hitBox.x + (hitBox.w / 2) - (popoverW / 2);
  let popoverY = hitBox.y - 170;
  if (popoverY < 20) {
    popoverY = hitBox.y + hitBox.h + 20;
  }
  
  popover.style.left = `${Math.max(20, Math.min(1080 - popoverW - 20, popoverX))}px`;
  popover.style.top = `${popoverY}px`;

  // Create Header Label
  const label = document.createElement("div");
  label.style.fontSize = "16px";
  label.style.fontWeight = "800";
  label.style.color = "var(--accent-indigo)";
  label.style.textTransform = "uppercase";
  label.style.letterSpacing = "0.05em";
  label.style.fontFamily = "Montserrat, sans-serif";
  label.textContent = `Editing: ${hitBox.fieldKey}`;
  popover.appendChild(label);

  // Create Large Textarea
  const textarea = document.createElement("textarea");
  textarea.value = getFuzzyFieldValue(hitBox.itemRef, hitBox.fieldKey);
  textarea.style.width = "100%";
  textarea.style.height = "80px";
  textarea.style.border = "2px solid #cbd5e1";
  textarea.style.borderRadius = "8px";
  textarea.style.padding = "10px";
  textarea.style.fontSize = "20px";
  textarea.style.fontWeight = "600";
  textarea.style.fontFamily = "Inter, sans-serif";
  textarea.style.resize = "none";
  textarea.style.outline = "none";
  textarea.style.boxSizing = "border-box";
  textarea.style.lineHeight = "1.4";
  textarea.style.color = "#1e293b";
  textarea.style.backgroundColor = "#f8fafc";
  
  textarea.onfocus = () => {
    textarea.style.borderColor = "var(--accent-indigo)";
    textarea.style.boxShadow = "0 0 0 3px rgba(79, 70, 229, 0.15)";
  };
  popover.appendChild(textarea);

  // Button Row
  const btnRow = document.createElement("div");
  btnRow.style.display = "flex";
  btnRow.style.justifyContent = "flex-end";
  btnRow.style.gap = "10px";

  const cancelBtn = document.createElement("button");
  cancelBtn.textContent = "Cancel";
  cancelBtn.className = "btn-primary";
  cancelBtn.style.padding = "6px 14px";
  cancelBtn.style.fontSize = "13px";
  cancelBtn.style.fontWeight = "700";
  cancelBtn.style.border = "2px solid #cbd5e1";
  cancelBtn.style.borderRadius = "6px";
  cancelBtn.style.backgroundColor = "#ffffff";
  cancelBtn.style.color = "#64748b";
  cancelBtn.style.cursor = "pointer";
  cancelBtn.style.fontFamily = "Montserrat, sans-serif";
  cancelBtn.onclick = (evt) => {
    evt.stopPropagation();
    container.innerHTML = "";
  };
  btnRow.appendChild(cancelBtn);

  const doneBtn = document.createElement("button");
  doneBtn.textContent = "Apply Changes";
  doneBtn.className = "btn-primary";
  doneBtn.style.padding = "6px 16px";
  doneBtn.style.fontSize = "13px";
  doneBtn.style.fontWeight = "700";
  doneBtn.style.borderRadius = "6px";
  doneBtn.style.backgroundColor = "var(--accent-indigo)";
  doneBtn.style.color = "#ffffff";
  doneBtn.style.cursor = "pointer";
  doneBtn.style.fontFamily = "Montserrat, sans-serif";

  function saveAndClose() {
    const newValue = textarea.value.trim();
    if (newValue !== undefined && newValue !== null) {
      setFuzzyFieldValue(hitBox.itemRef, hitBox.fieldKey, newValue);
      triggerCanvasRedraw();
      if (typeof autoSaveConfig === "function") autoSaveConfig();
    }
    container.innerHTML = "";
  }

  doneBtn.onclick = (evt) => {
    evt.stopPropagation();
    saveAndClose();
  };
  btnRow.appendChild(doneBtn);
  popover.appendChild(btnRow);

  textarea.onkeydown = function(evt) {
    if (evt.key === "Enter" && !evt.shiftKey) {
      evt.preventDefault();
      saveAndClose();
    }
  };

  container.appendChild(popover);
  
  // Transition scale-in
  requestAnimationFrame(() => {
    popover.style.transform = "scale(1)";
  });
  
  textarea.focus();

  // Outside click listener to auto-apply changes
  setTimeout(() => {
    const outsideClickDetector = (event) => {
      if (!popover.contains(event.target)) {
        saveAndClose();
        document.removeEventListener("pointerdown", outsideClickDetector);
      }
    };
    document.addEventListener("pointerdown", outsideClickDetector);
  }, 10);
}

window.addEventListener("triggerCanvasTextEdit", handleDoubleTapInlineEdit);
