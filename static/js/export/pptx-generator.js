/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Client-Side PPTX Generation Engine (static/js/export/pptx-generator.js)
 * 
 * Maps layout coordinates to PowerPoint coordinates, generating a single-slide,
 * Master Flyer presentation containing editable texts, shapes, and images.
 * No HTML tags allowed here.
 */

/**
 * Pixel-to-Inch coordinate translation functions
 */
function pxToInX(px) {
  return (px * 8.0) / 1080;
}

function pxToInY(px) {
  return (px * 10.0) / 1350;
}

/**
 * Helper to strip the '#' symbol from hex color strings for PPTX compatibility
 */
function cleanHex(hexColor) {
  return hexColor.replace("#", "");
}

/**
 * Primary trigger to build and download the complete Campaign Package.
 */
function triggerCampaignDownload() {
  const numCards = APP_DATA.selectedItems.length;
  if (numCards < 2) {
    alert("Please select your campaign items before exporting.");
    return;
  }

  // 1. Initialize PptxGenJS Presentation [2]
  const pptx = new PptxGenJS();
  
  // Set custom 4:5 vertical slide layout size
  pptx.defineLayout({ name: "WHAT_NEXT_FLYER", width: 8.0, height: 10.0 });
  pptx.layout = "WHAT_NEXT_FLYER";

  // 2. Fetch the shared geometric layout coordinates
  const layout = getLayoutGeometry(numCards);

  // 3. GENERATE TEMPORARY OFF-SCREEN CANVAS FOR EMBEDDING CUSTOM SHADOWS [1, 2]
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = CONFIG.canvas.width;
  tempCanvas.height = CONFIG.canvas.height;
  const tempCtx = tempCanvas.getContext("2d");

  // Temporarily swap the global ctx context to redirect our drawing to the off-screen canvas [1]
  const originalCtx = getContext();
  ctx = tempCtx; 

  // Draw only the custom bridge shadows onto our temporary transparent canvas [1]
  if (CONFIG.modes.active === "creative") {
    APP_DATA.selectedItems.forEach((item, index) => {
      const cardGeometry = layout.cards[index];
      drawBridgeShadow(
        cardGeometry.frame.x, 
        cardGeometry.frame.y, 
        cardGeometry.imageBox.w, 
        cardGeometry.bodyBox.w, 
        cardGeometry.bodyBox.h
      );
    });
  }

  // Restore her original drawing context immediately [1]
  ctx = originalCtx;

  // Extract the transparent shadow PNG data URL [1, 2]
  const shadowPngData = tempCanvas.toDataURL("image/png");

  // 4. SLIDE 1: Draw the Master Flyer (Only Slide 1 is generated - Carousels removed from core) [1, 2]
  const slide1 = pptx.addSlide();
  slide1.background = { fill: cleanHex(CONFIG.colors.background) };
  
  // Add her custom transparent bridge shadow overlay [2]
  if (CONFIG.modes.active === "creative") {
    slide1.addImage({
      data: shadowPngData,
      x: 0,
      y: 0,
      w: 8.0,
      h: 10.0
    });
  }

  // Draw Master Flyer Header Pill
  drawHeaderPillOnSlide(pptx, slide1, layout.header);

  // Draw Flyer Cards based on active campaign mode [2]
  if (CONFIG.modes.active === "retreat") {
    APP_DATA.selectedItems.forEach((item, index) => {
      drawRetreatCardOnSlide(pptx, slide1, layout.cards[index], item);
    });
  } else {
    APP_DATA.selectedItems.forEach((item, index) => {
      drawCreativeCardOnSlide(pptx, slide1, layout.cards[index], item);
    });
  }

  // Draw Flyer Footer Elements
  drawFooterOnSlide(slide1);

  // 5. Trigger client-side file download [2]
  const modeLabel = CONFIG.modes.active.toUpperCase();
  pptx.writeFile({ fileName: `WhatNext_${modeLabel}_Flyer.pptx` });
}

/* ==========================================================================
   MASTER FLYER SHAPES & TEXTS DRAWING PROCEDURES
   ========================================================================== */

/**
 * Draws the vector header pill shape and editable title text on a slide.
 */
function drawHeaderPillOnSlide(pptx, slide, headerGeom) {
  const fallbackColor = "DB2777"; // Middle pink color as a beautiful solid fallback

  slide.addShape(pptx.ShapeType.roundRect, {
    x: pxToInX(headerGeom.x),
    y: pxToInY(headerGeom.y),
    w: pxToInX(headerGeom.w),
    h: pxToInY(headerGeom.h),
    fill: { color: fallbackColor },
    rectRadius: 0.5
  });

  // Resolve campaign title dynamically based on active mode
  const mode = CONFIG.modes.active;
  let titleText = "WHAT NEXT WELLNESS";
  
  if (mode === "creative") {
    const select = document.getElementById("citySelect");
    const activeCityName = select ? select.options[select.selectedIndex].text : "TRICITY";
    titleText = "WHAT NEXT IN " + activeCityName.toUpperCase();
  }

  slide.addText(titleText, {
    x: pxToInX(headerGeom.x),
    y: pxToInY(headerGeom.y),
    w: pxToInX(headerGeom.w),
    h: pxToInY(headerGeom.h),
    align: "center",
    valign: "middle",
    color: "FFFFFF",
    fontSize: 14,
    bold: true,
    fontFace: "Montserrat"
  });
}

/**
 * Draws an editable horizontal workshop card on the master flyer slide.
 */
function drawCreativeCardOnSlide(pptx, slide, geom, item) {
  const activeRoundness = CONFIG.creativeCard.bodyRadiusRatio !== undefined ? CONFIG.creativeCard.bodyRadiusRatio : 0.12;

  // 1. Draw Image Box (White rounded background placeholder)
  slide.addShape(pptx.ShapeType.roundRect, {
    x: pxToInX(geom.imageBox.x),
    y: pxToInY(geom.imageBox.y),
    w: pxToInX(geom.imageBox.w),
    h: pxToInY(geom.imageBox.h),
    fill: { color: cleanHex(CONFIG.colors.cardBody) },
    rectRadius: activeRoundness
  });

  // Embed Custom Image if uploaded
  if (item.customImageBase64) {
    slide.addImage({
      data: item.customImageBase64,
      x: pxToInX(geom.imageBox.x + 8),
      y: pxToInY(geom.imageBox.y + 8),
      w: pxToInX(geom.imageBox.w - 16),
      h: pxToInY(geom.imageBox.h - 16)
    });
  }

  // 2. Draw Card Body rounded rectangle container
  slide.addShape(pptx.ShapeType.roundRect, {
    x: pxToInX(geom.bodyBox.x),
    y: pxToInY(geom.bodyBox.y),
    w: pxToInX(geom.bodyBox.w),
    h: pxToInY(geom.bodyBox.h),
    fill: { color: cleanHex(CONFIG.colors.cardBody) },
    rectRadius: activeRoundness
  });

  // 3. Add Workshop Title Text (Editable, utilizing her manual font settings)
  const titleFont = CONFIG.typography.workshopTitle;
  const titleSize = CONFIG.creativeCard.headingFontSize || 24;
  const pptxTitleSize = Math.max(9, titleSize * 0.5); // Convert canvas size proportionately to PPTX points

  slide.addText(item["workshop name"] || "UNTITLED WORKSHOP", {
    x: pxToInX(geom.contentContainer.x),
    y: pxToInY(geom.contentContainer.y),
    w: pxToInX(geom.contentContainer.w),
    h: pxToInY(30),
    align: "left",
    valign: "top",
    color: cleanHex(CONFIG.colors.textDark),
    fontSize: pptxTitleSize,
    bold: true,
    fontFace: titleFont.split(",")[0].trim()
  });

  // 4. Add Metadata block rows (Time, Price, Location, Host)
  const metaY1 = geom.contentContainer.y + pptxTitleSize * 1.1 + 8;
  const colW = geom.contentContainer.w / 2;
  const metaFont = CONFIG.typography.metadata.split(",")[0].trim();

  if (CONFIG.creativeCard.metadataLayout === "stack" && APP_DATA.selectedItems.length < 4) {
    const rowHeight = 15;
    slide.addText(`🕒  ${item.time || "N/A"}\n🏷️  ${item.price || "N/A"}\n📍  ${item.location || "N/A"}\n👤  ${item.host || "N/A"}`, {
      x: pxToInX(geom.contentContainer.x),
      y: pxToInY(metaY1),
      w: pxToInX(geom.contentContainer.w),
      h: pxToInY(rowHeight * 4),
      align: "left",
      fontSize: 8.5,
      color: cleanHex(CONFIG.colors.textSecondary),
      fontFace: metaFont
    });
  } else {
    slide.addText(`🕒  ${item.time || "N/A"}\n🏷️  ${item.price || "N/A"}`, {
      x: pxToInX(geom.contentContainer.x),
      y: pxToInY(metaY1),
      w: pxToInX(colW),
      h: pxToInY(40),
      align: "left",
      fontSize: 8.5,
      color: cleanHex(CONFIG.colors.textSecondary),
      fontFace: metaFont
    });

    slide.addText(`📍  ${item.location || "N/A"}\n👤  ${item.host || "N/A"}`, {
      x: pxToInX(geom.contentContainer.x + colW),
      y: pxToInY(metaY1),
      w: pxToInX(colW),
      h: pxToInY(40),
      align: "left",
      fontSize: 8.5,
      color: cleanHex(CONFIG.colors.textSecondary),
      fontFace: metaFont
    });
  }

  // 5. Draw Date Details on right side of divider
  const parsedDate = parseWorkshopDate(item.date);
  const dateX = geom.dateContainer.x;
  const dateW = geom.dateContainer.w;
  const dateFont = CONFIG.typography.dateMeta.split(",")[0].trim();
  const dayFont = CONFIG.typography.dateDay.split(",")[0].trim();

  slide.addText(parsedDate.month, {
    x: pxToInX(dateX), y: pxToInY(geom.dateContainer.y), w: pxToInX(dateW), h: pxToInY(14),
    align: "center", color: cleanHex(CONFIG.colors.textSecondary), fontSize: 7, bold: true, fontFace: dateFont
  });

  slide.addText(parsedDate.day, {
    x: pxToInX(dateX), y: pxToInY(geom.dateContainer.y + 12), w: pxToInX(dateW), h: pxToInY(28),
    align: "center", color: cleanHex(CONFIG.colors.textDark), fontSize: 18, bold: true, fontFace: dayFont
  });

  slide.addText(parsedDate.weekday, {
    x: pxToInX(dateX), y: pxToInY(geom.dateContainer.y + 36), w: pxToInX(dateW), h: pxToInY(12),
    align: "center", color: cleanHex(CONFIG.colors.textSecondary), fontSize: 6.5, bold: true, fontFace: dateFont
  });
}

/**
 * Draws an editable grid-style wellness retreat card on the master flyer slide.
 */
function drawRetreatCardOnSlide(pptx, slide, geom, item) {
  const activeRoundness = CONFIG.retreatCard.bodyRadiusRatio !== undefined ? CONFIG.retreatCard.bodyRadiusRatio : 0.08;

  // 1. Draw Card Base rounded container
  slide.addShape(pptx.ShapeType.roundRect, {
    x: pxToInX(geom.frame.x),
    y: pxToInY(geom.frame.y),
    w: pxToInX(geom.frame.w),
    h: pxToInY(geom.frame.h),
    fill: { color: cleanHex(CONFIG.colors.cardBody) },
    rectRadius: activeRoundness
  });

  // Embed Retreat image in top box if uploaded
  if (item.customImageBase64) {
    slide.addImage({
      data: item.customImageBase64,
      x: pxToInX(geom.imageBox.x + 8),
      y: pxToInY(geom.imageBox.y + 8),
      w: pxToInX(geom.imageBox.w - 16),
      h: pxToInY(geom.imageBox.h - 16)
    });
  }

  // 2. Add Retreat Title
  const textX = geom.contentContainer.x;
  const textW = geom.contentContainer.w;
  const titleY = geom.contentContainer.y;
  const titleFont = CONFIG.typography.retreatTitle.split(",")[0].trim();

  slide.addText(item["type of retreat"] || "WELLNESS RETREAT", {
    x: pxToInX(textX),
    y: pxToInY(titleY),
    w: pxToInX(textW),
    h: pxToInY(18),
    align: "center",
    color: "A16207",
    fontSize: 9.5,
    bold: true,
    fontFace: titleFont
  });

  // 3. Add Description Paragraph
  const descY = titleY + 14;
  const descFont = CONFIG.typography.description.split(",")[0].trim();
  slide.addText(item["points to include"] || "", {
    x: pxToInX(textX),
    y: pxToInY(descY),
    w: pxToInX(textW),
    h: pxToInY(32),
    align: "center",
    color: cleanHex(CONFIG.colors.textSecondary),
    fontSize: 7.5,
    fontFace: descFont
  });

  // 4. Add Metadata Rows at bottom
  const metaY = descY + 34;
  const parsedDate = parseRetreatDate(item.date);
  const metaFont = CONFIG.typography.metadata.split(",")[0].trim();

  slide.addText(`👤  ${item.host || "N/A"}\n📅  ${parsedDate.day}\n📍  ${item.location || "N/A"}`, {
    x: pxToInX(textX),
    y: pxToInY(metaY),
    w: pxToInX(textW),
    h: pxToInY(36),
    align: "center",
    color: cleanHex(CONFIG.colors.textDark),
    fontSize: 7.5,
    fontFace: metaFont
  });
}

/**
 * Draws the master flyer footer text at the bottom.
 */
function drawFooterOnSlide(slide) {
  const disclaimerText = "*What Next is an experience and workshop discovery platform and is in no way affiliated with these events.";
  slide.addText(disclaimerText, {
    x: pxToInX(100),
    y: pxToInY(1275),
    w: pxToInX(880),
    h: pxToInY(20),
    align: "center",
    color: "31106A",
    fontSize: 7,
    fontFace: "Montserrat"
  });

  slide.addText("WHAT NEXT", {
    x: pxToInX(200),
    y: pxToInY(1310),
    w: pxToInX(680),
    h: pxToInY(20),
    align: "center",
    color: "31106A",
    fontSize: 9.5,
    bold: true,
    fontFace: "Montserrat"
  });
}
