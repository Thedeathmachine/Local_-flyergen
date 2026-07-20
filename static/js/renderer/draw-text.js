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
  if (isExportingTextHidden()) return;
  const ctxElement = getContext();
  if (!ctxElement) return;

  ctxElement.save();

  // Dynamically calculate left and right bounds to ensure text never touches thumbnail or left/right perforations
  const leftPerfX = geom.perforationLeft.x;
  const startX = Math.max(geom.bodyBox.x, leftPerfX) + 16;
  const endX = geom.perforationRight.x - 16;
  const availableWidth = Math.max(100, endX - startX);

  // 1. Draw Workshop Name Title
  const titleY = geom.contentContainer.y + 10;
  ctxElement.fillStyle = CONFIG.colors.textDark;
  
  // Apply the custom, slider-driven font size and font family
  const fontSize = CONFIG.creativeCard.headingFontSize || 24;
  ctxElement.font = `bold ${fontSize}px ${CONFIG.typography.workshopTitle}`;
  ctxElement.textAlign = "left";
  ctxElement.textBaseline = "top";
  
  // Apply the custom, slider-driven letter-spacing tracking
  const letterSpacing = CONFIG.creativeCard.headingLetterSpacing || 0;
  ctxElement.letterSpacing = `${letterSpacing}px`;
  
  const titleText = getWorkshopName(item) || "UNTITLED WORKSHOP";
  const titleLineHeight = fontSize + 4;
  
  // Use left-aligned wrapped text helper to automatically wrap title if it touches right perforation or left boundaries
  const titleLinesCount = drawWrappedTextLeftAligned(ctxElement, titleText, startX, titleY, availableWidth, titleLineHeight, 2);
  
  // Register Title Hitbox for Double-Tap Editing
  registerTextHitbox(startX, titleY, availableWidth, Math.max(fontSize + 6, titleLinesCount * titleLineHeight), item, "workshop name");

  // Reset letter spacing for the metadata block
  ctxElement.letterSpacing = "0px";

  // 2. Draw Metadata rows (Time, Price, Location, Host)
  // Retrieve the custom, slider-driven font size and line spacing for metadata
  const metaFontSize = CONFIG.creativeCard.dataFontSize || 14;
  const metaLineSpacing = CONFIG.creativeCard.dataLineSpacing || 24;
  const iconSize = Number(CONFIG.creativeCard.iconSize) || 16;
  const actualIconWidth = Number(CONFIG.creativeCard.iconWidth !== undefined ? CONFIG.creativeCard.iconWidth : iconSize) || 16;
  const textGap = actualIconWidth + 10; // Dynamically keep a 10px gap after the metadata icon ends to prevent overlapping
  
  ctxElement.font = `${metaFontSize}px ${CONFIG.typography.metadata}`;
  ctxElement.fillStyle = CONFIG.colors.textSecondary;

  // Single vertical column stack or 2x2 grid layout
  if (CONFIG.creativeCard.metadataLayout === "stack" && APP_DATA.selectedItems.length < 4) {
    // Single vertical column stack (Image 3 Behavior)
    let currentY = titleY + (titleLinesCount * titleLineHeight) + 12;
    const maxMetaW = availableWidth - textGap - 4;

    // Row 1: Time
    drawMetadataIcon(ctxElement, "clock", "🕒", startX, currentY + metaFontSize / 2, metaFontSize);
    const lines1 = drawWrappedTextLeftAligned(ctxElement, getEventTime(item) || "N/A", startX + textGap, currentY, maxMetaW, metaFontSize + 2, 2);
    registerTextHitbox(startX + textGap, currentY, maxMetaW, Math.max(metaLineSpacing, lines1 * (metaFontSize + 2)), item, "time");
    currentY += Math.max(metaLineSpacing, lines1 * (metaFontSize + 2) + 6);

    // Row 2: Price
    drawMetadataIcon(ctxElement, "price", "🏷️", startX, currentY + metaFontSize / 2, metaFontSize);
    const lines2 = drawWrappedTextLeftAligned(ctxElement, getEventPrice(item) || "N/A", startX + textGap, currentY, maxMetaW, metaFontSize + 2, 2);
    registerTextHitbox(startX + textGap, currentY, maxMetaW, Math.max(metaLineSpacing, lines2 * (metaFontSize + 2)), item, "price");
    currentY += Math.max(metaLineSpacing, lines2 * (metaFontSize + 2) + 6);

    // Row 3: Location
    drawMetadataIcon(ctxElement, "pin", "📍", startX, currentY + metaFontSize / 2, metaFontSize);
    const lines3 = drawWrappedTextLeftAligned(ctxElement, getEventLocation(item) || "N/A", startX + textGap, currentY, maxMetaW, metaFontSize + 2, 2);
    registerTextHitbox(startX + textGap, currentY, maxMetaW, Math.max(metaLineSpacing, lines3 * (metaFontSize + 2)), item, "location");
    currentY += Math.max(metaLineSpacing, lines3 * (metaFontSize + 2) + 6);

    // Row 4: Host
    drawMetadataIcon(ctxElement, "user", "👤", startX, currentY + metaFontSize / 2, metaFontSize);
    const lines4 = drawWrappedTextLeftAligned(ctxElement, getEventHost(item) || "N/A", startX + textGap, currentY, maxMetaW, metaFontSize + 2, 2);
    registerTextHitbox(startX + textGap, currentY, maxMetaW, Math.max(metaLineSpacing, lines4 * (metaFontSize + 2)), item, "host");
  } else {
    // 2x2 Grid Layout (Standard default with separate row and col gaps)
    const rowGap = CONFIG.creativeCard.metaRowGap !== undefined ? CONFIG.creativeCard.metaRowGap : 16;
    const colGap = CONFIG.creativeCard.metaColGap !== undefined ? CONFIG.creativeCard.metaColGap : 24;

    const rowY1 = titleY + (titleLinesCount * titleLineHeight) + 14;
    const rowY2 = rowY1 + metaFontSize + rowGap;

    const colW = (availableWidth - colGap) / 2;
    const iconX1 = startX;
    const textX1 = iconX1 + textGap;
    const iconX2 = startX + colW + colGap;
    const textX2 = iconX2 + textGap;
    const maxMetaW = colW - textGap - 4;

    // Grid Column 1
    drawMetadataIcon(ctxElement, "clock", "🕒", iconX1, rowY1 + metaFontSize / 2, metaFontSize);
    drawWrappedTextLeftAligned(ctxElement, getEventTime(item) || "N/A", textX1, rowY1, maxMetaW, metaFontSize + 2, 2);
    registerTextHitbox(textX1, rowY1, maxMetaW, metaFontSize + 10, item, "time");

    drawMetadataIcon(ctxElement, "price", "🏷️", iconX1, rowY2 + metaFontSize / 2, metaFontSize);
    drawWrappedTextLeftAligned(ctxElement, getEventPrice(item) || "N/A", textX1, rowY2, maxMetaW, metaFontSize + 2, 2);
    registerTextHitbox(textX1, rowY2, maxMetaW, metaFontSize + 10, item, "price");
    
    // Grid Column 2
    drawMetadataIcon(ctxElement, "pin", "📍", iconX2, rowY1 + metaFontSize / 2, metaFontSize);
    drawWrappedTextLeftAligned(ctxElement, getEventLocation(item) || "N/A", textX2, rowY1, maxMetaW, metaFontSize + 2, 2);
    registerTextHitbox(textX2, rowY1, maxMetaW, metaFontSize + 10, item, "location");

    drawMetadataIcon(ctxElement, "user", "👤", iconX2, rowY2 + metaFontSize / 2, metaFontSize);
    drawWrappedTextLeftAligned(ctxElement, getEventHost(item) || "N/A", textX2, rowY2, maxMetaW, metaFontSize + 2, 2);
    registerTextHitbox(textX2, rowY2, maxMetaW, metaFontSize + 10, item, "host");
  }

  // 3. Draw the Right-hand Date details (Defined in js/renderer/draw-date.js)
  drawWorkshopCardDate(geom, item);

  ctxElement.restore();
}

/**
 * Custom Canvas Left-Aligned Text Wrapper.
 * Splits text into lines and wraps them if they exceed maxWidth.
 */
function drawWrappedTextLeftAligned(ctxElement, text, x, y, maxWidth, lineHeight, maxLines) {
  if (!text) return 0;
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

  if (maxLines && lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = lines[maxLines - 1].substring(0, lines[maxLines - 1].length - 3) + "...";
  }

  lines.forEach((line, index) => {
    ctxElement.fillText(line, x, y + index * lineHeight);
  });

  return lines.length;
}

/**
 * Draws the editable text fields, descriptive paragraphs, and metadata for the Retreat Card.
 */
function drawRetreatCardContent(geom, item) {
  if (isExportingTextHidden()) return;
  const ctxElement = getContext();
  if (!ctxElement) return;

  ctxElement.save();

  // 1. Draw Retreat Name Title
  const titleY = geom.contentContainer.y + 5;
  ctxElement.fillStyle = "#a16207"; // Dynamic gold/bronze color tone for retreats
  
  const fontSize = CONFIG.retreatCard.headingFontSize || 18;
  ctxElement.font = `bold ${fontSize}px ${CONFIG.typography.retreatTitle}`;
  ctxElement.textAlign = "center";
  ctxElement.textBaseline = "top";
  
  const letterSpacing = CONFIG.retreatCard.headingLetterSpacing || 0;
  ctxElement.letterSpacing = `${letterSpacing}px`;
  
  const titleText = getRetreatTitle(item) || "WELLNESS RETREAT";
  ctxElement.fillText(titleText, geom.contentContainer.x + geom.contentContainer.w / 2, titleY);
  
  // Register Title Hitbox for Double-Tap Editing
  registerTextHitbox(geom.contentContainer.x, titleY, geom.contentContainer.w, fontSize + 6, item, "type of retreat");

  // Reset letter spacing for the description block
  ctxElement.letterSpacing = "0px";

  // 2. Draw Description Paragraph (with native, multi-line auto-wrapping and ellipsis handling)
  const descY = titleY + fontSize + 8;
  const descText = getRetreatDescription(item) || "";
  ctxElement.fillStyle = CONFIG.colors.textSecondary;
  const descFontSize = CONFIG.retreatCard.dataFontSize || 11.5;
  ctxElement.font = `${descFontSize}px ${CONFIG.typography.description}`;
  ctxElement.textAlign = "center";
  
  drawWrappedText(ctxElement, descText, geom.contentContainer.x + geom.contentContainer.w / 2, descY, geom.contentContainer.w - 16, descFontSize + 3.5, 3);
  
  // Register Description Hitbox for Double-Tap Editing
  registerTextHitbox(geom.contentContainer.x + 8, descY, geom.contentContainer.w - 16, 45, item, "points to include");

  // 3. Draw Centered Metadata Rows at bottom (Host, Date, Location)
  const metaY = descY + 54;
  const metaFontSize = CONFIG.retreatCard.dataFontSize || 11.5;
  ctxElement.font = `${metaFontSize}px ${CONFIG.typography.metadata}`;
  ctxElement.fillStyle = CONFIG.colors.textDark;

  // Parse retreat date range components (Defined in js/data/date-parser.js)
  const parsedDate = parseRetreatDate(item.date);

  const retreatRows = [
    { key: "user", fallback: "👤", text: getEventHost(item) || "N/A" },
    { key: "calendar", fallback: "📅", text: parsedDate.day },
    { key: "pin", fallback: "📍", text: getEventLocation(item) || "N/A" }
  ];

  const iconW = CONFIG.retreatCard.iconWidth !== undefined ? CONFIG.retreatCard.iconWidth : 14;
  const iconH = CONFIG.retreatCard.iconHeight !== undefined ? CONFIG.retreatCard.iconHeight : 14;
  const textGap = 8;
  const rowH = CONFIG.retreatCard.metaRowGap !== undefined ? CONFIG.retreatCard.metaRowGap : 18;

  retreatRows.forEach((row, rIdx) => {
    const currentY = metaY + rIdx * rowH;
    const textWidth = ctxElement.measureText(row.text).width;
    const totalW = iconW + textGap + textWidth;
    const startIconX = geom.contentContainer.x + (geom.contentContainer.w - totalW) / 2;
    
    // Draw Icon (custom brand PNG or fallback emoji)
    drawMetadataIcon(ctxElement, row.key, row.fallback, startIconX, currentY + metaFontSize / 2, iconW);
    
    // Draw Text left-aligned next to it
    ctxElement.save();
    ctxElement.textAlign = "left";
    ctxElement.textBaseline = "middle";
    ctxElement.fillText(row.text, startIconX + iconW + textGap, currentY + metaFontSize / 2);
    ctxElement.restore();

    // Register text hitbox for this row
    registerTextHitbox(startIconX, currentY, totalW, rowH, item, row.key === "user" ? "host" : (row.key === "calendar" ? "date" : "location"));
  });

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
 * Registers a text bounding box coordinate and target data key to the hit-box list.
 * This is queried by pointer event handlers on double-tap to spawn the editor.
 */
function registerTextHitbox(x, y, w, h, itemRef, fieldKey) {
  STAGE_STATE.textHitBoxes.push({ x, y, w, h, itemRef, fieldKey });
}
