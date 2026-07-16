/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Typography & Text Auto-Wrapping Engine (static/js/renderer/draw-text.js)
 * 
 * Draws the creative workshop names, metadata texts, retreat descriptions, 
 * handles line-breaks, and registers double-tap editable text hitboxes.
 * No HTML tags allowed here.
 */

/**
 * Draws the editable text fields and metadata for the Workshop Card (Creative Mode).
 */
function drawCreativeCardContent(geom, item) {
  const ctxElement = getContext();
  if (!ctxElement) return;

  ctxElement.save();

  // 1. Draw Workshop Name Title
  const titleY = geom.contentContainer.y + 10;
  ctxElement.fillStyle = CONFIG.colors.textDark;
  
  // Apply her custom, slider-driven font size and font family
  const fontSize = CONFIG.creativeCard.headingFontSize || 24;
  ctxElement.font = `bold ${fontSize}px ${CONFIG.typography.workshopTitle}`;
  ctxElement.textAlign = "left";
  ctxElement.textBaseline = "top";
  
  // Apply her custom, slider-driven letter-spacing tracking
  const letterSpacing = CONFIG.creativeCard.headingLetterSpacing || 0;
  ctxElement.letterSpacing = `${letterSpacing}px`;
  
  const titleText = item["workshop name"] || "UNTITLED WORKSHOP";
  ctxElement.fillText(titleText, geom.contentContainer.x, titleY);
  
  // Register Title Hitbox for Double-Tap Editing
  registerTextHitbox(geom.contentContainer.x, titleY, geom.contentContainer.w, fontSize + 6, item, "workshop name");

  // Reset letter spacing for the metadata block
  ctxElement.letterSpacing = "0px";

  // 2. Draw Metadata rows (Time, Price, Location, Host)
  // Maps dynamically to her 2x2 grid or vertical stack toggle
  const colW = geom.contentContainer.w / 2;
  ctxElement.font = `14px ${CONFIG.typography.metadata}`;
  ctxElement.fillStyle = CONFIG.colors.textSecondary;

  const iconX1 = geom.contentContainer.x;
  const textX1 = iconX1 + 24;
  const iconX2 = geom.contentContainer.x + colW;
  const textX2 = iconX2 + 24;

  if (CONFIG.creativeCard.metadataLayout === "stack" && APP_DATA.selectedItems.length < 4) {
    // Single vertical column stack (Image 3 Behavior)
    const rowY1 = titleY + fontSize + 16;
    const rowHeight = 24;

    // Row 1: Time
    drawMetadataIcon(ctxElement, "clock", "🕒", iconX1, rowY1, 14);
    ctxElement.fillText(item.time || "N/A", textX1, rowY1);

    // Row 2: Price
    drawMetadataIcon(ctxElement, "price", "🏷️", iconX1, rowY1 + rowHeight, 14);
    ctxElement.fillText(item.price || "N/A", textX1, rowY1 + rowHeight);

    // Row 3: Location
    drawMetadataIcon(ctxElement, "pin", "📍", iconX1, rowY1 + rowHeight * 2, 14);
    ctxElement.fillText(item.location || "N/A", textX1, rowY1 + rowHeight * 2);

    // Row 4: Host
    drawMetadataIcon(ctxElement, "user", "👤", iconX1, rowY1 + rowHeight * 3, 14);
    ctxElement.fillText(item.host || "N/A", textX1, rowY1 + rowHeight * 3);
  } else {
    // 2x2 Grid Layout (Standard default)
    const rowY1 = titleY + fontSize + 20;
    const rowY2 = rowY1 + 32;

    // Grid Column 1
    drawMetadataIcon(ctxElement, "clock", "🕒", iconX1, rowY1, 14);
    ctxElement.fillText(item.time || "N/A", textX1, rowY1);

    drawMetadataIcon(ctxElement, "price", "🏷️", iconX1, rowY2, 14);
    ctxElement.fillText(item.price || "N/A", textX1, rowY2);
    
    // Grid Column 2
    drawMetadataIcon(ctxElement, "pin", "📍", iconX2, rowY1, 14);
    ctxElement.fillText(item.location || "N/A", textX2, rowY1);

    drawMetadataIcon(ctxElement, "user", "👤", iconX2, rowY2, 14);
    ctxElement.fillText(item.host || "N/A", textX2, rowY2);
  }

  // 3. Draw the Right-hand Date details (Defined in js/renderer/draw-date.js)
  drawWorkshopCardDate(geom, item);

  ctxElement.restore();
}

/**
 * Draws the editable text fields, descriptive paragraphs, and metadata for the Retreat Card.
 */
function drawRetreatCardContent(geom, item) {
  const ctxElement = getContext();
  if (!ctxElement) return;

  ctxElement.save();

  // 1. Draw Retreat Name Title
  const titleY = geom.contentContainer.y + 5;
  ctxElement.fillStyle = "#a16207"; // Dynamic gold/bronze color tone for retreats
  
  const fontSize = CONFIG.creativeCard.headingFontSize || 18;
  ctxElement.font = `bold ${fontSize}px ${CONFIG.typography.retreatTitle}`;
  ctxElement.textAlign = "center";
  ctxElement.textBaseline = "top";
  
  const letterSpacing = CONFIG.creativeCard.headingLetterSpacing || 0;
  ctxElement.letterSpacing = `${letterSpacing}px`;
  
  const titleText = item["type of retreat"] || "WELLNESS RETREAT";
  ctxElement.fillText(titleText, geom.contentContainer.x + geom.contentContainer.w / 2, titleY);
  
  // Register Title Hitbox for Double-Tap Editing
  registerTextHitbox(geom.contentContainer.x, titleY, geom.contentContainer.w, fontSize + 6, item, "type of retreat");

  // Reset letter spacing for the description block
  ctxElement.letterSpacing = "0px";

  // 2. Draw Description Paragraph (with native, multi-line auto-wrapping and ellipsis handling)
  const descY = titleY + fontSize + 8;
  const descText = item["points to include"] || "";
  ctxElement.fillStyle = CONFIG.colors.textSecondary;
  ctxElement.font = `11.5px ${CONFIG.typography.description}`;
  ctxElement.textAlign = "center";
  
  drawWrappedText(ctxElement, descText, geom.contentContainer.x + geom.contentContainer.w / 2, descY, geom.contentContainer.w - 16, 15, 3);
  
  // Register Description Hitbox for Double-Tap Editing
  registerTextHitbox(geom.contentContainer.x + 8, descY, geom.contentContainer.w - 16, 45, item, "points to include");

  // 3. Draw Centered Metadata Rows at bottom (Host, Date, Location)
  const metaY = descY + 54;
  ctxElement.font = `12px ${CONFIG.typography.metadata}`;
  ctxElement.fillStyle = CONFIG.colors.textDark;
  ctxElement.textAlign = "center";

  // Parse retreat date range components (Defined in js/data/date-parser.js)
  const parsedDate = parseRetreatDate(item.date);

  ctxElement.fillText("👤  " + (item.host || "N/A"), geom.contentContainer.x + geom.contentContainer.w / 2, metaY);
  ctxElement.fillText("📅  " + parsedDate.day, geom.contentContainer.x + geom.contentContainer.w / 2, metaY + 18);
  ctxElement.fillText("📍  " + (item.location || "N/A"), geom.contentContainer.x + geom.contentContainer.w / 2, metaY + 36);

  ctxElement.restore();
}

/**
 * Custom Canvas Text Wrapper. 
 * Splits long paragraphs of text into lines, fits them dynamically inside a 
 * maximum width boundary, and cleanly appends trailing ellipses "..." if 
 * the text overflows the allowed maximum lines constraint.
 */
function drawWrappedText(ctxElement, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(" ");
  let lines = [];
  let currentLine = "";

  for (let word of words) {
    let testLine = currentLine + word + " ";
    let metrics = ctxElement.measureText(testLine);
    
    if (metrics.width > maxWidth && currentLine !== "") {
      lines.push(currentLine.trim());
      currentLine = word + " ";
    } else {
      currentLine = testLine;
    }
  }
  lines.push(currentLine.trim());

  // Cap lines at maxLines and append ellipses if overflowed
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = lines[maxLines - 1].substring(0, lines[maxLines - 1].length - 3) + "...";
  }

  // Draw each row centered
  lines.forEach((line, index) => {
    ctxElement.fillText(line, x, y + index * lineHeight);
  });
}

/**
 * Registers a text bounding box coordinate and target data key to our hit-box list.
 * This is queried by our pointer event handlers on double-tap to spawn the editor.
 */
function registerTextHitbox(x, y, w, h, itemRef, fieldKey) {
  STAGE_STATE.textHitBoxes.push({ x, y, w, h, itemRef, fieldKey });
}
