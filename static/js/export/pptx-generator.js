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
 * Helper to strip the '#' symbol from hex color strings and convert rgb/rgba to hex for PPTX compatibility
 */
function cleanHex(colorStr) {
  if (!colorStr) return "000000";
  colorStr = String(colorStr).trim();
  
  // If it's rgba or rgb
  if (colorStr.startsWith("rgb")) {
    const match = colorStr.match(/\d+/g);
    if (match && match.length >= 3) {
      const r = parseInt(match[0]).toString(16).padStart(2, '0');
      const g = parseInt(match[1]).toString(16).padStart(2, '0');
      const b = parseInt(match[2]).toString(16).padStart(2, '0');
      return (r + g + b).toUpperCase();
    }
  }
  
  // Strip '#'
  let hex = colorStr.replace("#", "");
  
  // If it's a 3-digit hex, expand to 6-digit
  if (hex.length === 3) {
    hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  }
  
  // Fallback if not valid hex
  if (!/^[0-9A-Fa-f]{6}$/.test(hex)) {
    if (hex.toLowerCase() === "white") return "FFFFFF";
    if (hex.toLowerCase() === "black") return "000000";
    return "000000";
  }
  
  return hex.toUpperCase();
}

/**
 * Renders the gradient pill (Header) onto an offscreen canvas and returns PNG base64.
 */
function generateHeaderPillPng() {
  const w = CONFIG.header.width;
  const h = CONFIG.header.height;
  const radius = CONFIG.header.radius;
  
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = w;
  tempCanvas.height = h;
  const tempCtx = tempCanvas.getContext("2d");
  
  const grad = tempCtx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, CONFIG.colors.headerPillGradient.left);
  grad.addColorStop(0.5, CONFIG.colors.headerPillGradient.center);
  grad.addColorStop(1, CONFIG.colors.headerPillGradient.right);
  
  tempCtx.fillStyle = grad;
  tempCtx.beginPath();
  tempCtx.roundRect(0, 0, w, h, radius);
  tempCtx.fill();
  
  return tempCanvas.toDataURL("image/png");
}

/**
 * Generates transparent PNG for custom card-specific shadows using the offscreen technique.
 * Returns the cropped image base64 data and its exact coordinates to keep the pptx selection handle tight.
 */
function generateCardShadowPng(geom, styleType) {
  const padding = 25;
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = geom.frame.w + padding * 2;
  tempCanvas.height = geom.frame.h + padding * 2;
  const tempCtx = tempCanvas.getContext("2d");
  
  const originalGetContext = getContext;
  window.getContext = () => tempCtx;
  
  try {
    if (styleType === "creative") {
      // 1. Draw generic shadow relative to the padded canvas
      drawGenericCardShadow(
        padding,
        padding,
        geom.frame.w,
        geom.frame.h,
        CONFIG.creativeCard.bodyRadiusRatio
      );
      
      // 2. Draw bridge shadow relative to the padded canvas
      drawBridgeShadow(
        padding, 
        padding, 
        geom.imageBox.w, 
        geom.bodyBox.w, 
        geom.bodyBox.h
      );
    } else {
      // Retreat style: generic shadow only relative to the padded canvas
      drawGenericCardShadow(
        padding,
        padding,
        geom.frame.w,
        geom.frame.h,
        CONFIG.retreatCard.bodyRadiusRatio
      );
    }
  } finally {
    window.getContext = originalGetContext;
  }
  
  return {
    dataUrl: tempCanvas.toDataURL("image/png"),
    x: geom.frame.x - padding,
    y: geom.frame.y - padding,
    w: geom.frame.w + padding * 2,
    h: geom.frame.h + padding * 2
  };
}

/**
 * Generates a high-fidelity rounded rectangle PNG background
 * to bypass PPTX shape rendering issues (defaults, lack of border-radius persistence).
 */
function generateRoundedRectBackgroundPng(w, h, radius, fillColor) {
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = w;
  tempCanvas.height = h;
  const tempCtx = tempCanvas.getContext("2d");

  tempCtx.fillStyle = fillColor;
  tempCtx.beginPath();
  tempCtx.roundRect(0, 0, w, h, radius);
  tempCtx.fill();

  return tempCanvas.toDataURL("image/png");
}

/**
 * Generates a robustly rounded, cropped inner cover image PNG
 * to bypass PPTX rendering limitations and keep image overlay transparent.
 */
function generateCroppedInnerImagePng(item, w, h, radiusRatio) {
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = w;
  tempCanvas.height = h;
  const tempCtx = tempCanvas.getContext("2d");

  const radius = h * radiusRatio;

  tempCtx.save();
  tempCtx.beginPath();
  tempCtx.roundRect(0, 0, w, h, radius);
  tempCtx.clip();

  if (item.customImageBase64) {
    const cachedImg = typeof IMAGE_CACHE !== "undefined" && IMAGE_CACHE[item.customImageBase64];
    if (cachedImg && cachedImg.complete) {
      // Proportional cover fit
      const imgRatio = cachedImg.width / cachedImg.height;
      const targetRatio = w / h;
      let sx, sy, sw, sh;
      if (imgRatio > targetRatio) {
        sh = cachedImg.height;
        sw = sh * targetRatio;
        sx = (cachedImg.width - sw) / 2;
        sy = 0;
      } else {
        sw = cachedImg.width;
        sh = sw / targetRatio;
        sx = 0;
        sy = (cachedImg.height - sh) / 2;
      }
      tempCtx.drawImage(cachedImg, sx, sy, sw, sh, 0, 0, w, h);
    } else {
      // Direct raw base64 image or pastel fallback
      tempCtx.fillStyle = CONFIG.colors.pastelPlaceholder || "#ebd9c4";
      tempCtx.beginPath();
      tempCtx.roundRect(0, 0, w, h, radius);
      tempCtx.fill();
    }
  } else {
    // Pastel placeholder fallback
    tempCtx.fillStyle = CONFIG.colors.pastelPlaceholder || "#ebd9c4";
    tempCtx.beginPath();
    tempCtx.roundRect(0, 0, w, h, radius);
    tempCtx.fill();
  }
  tempCtx.restore();

  return tempCanvas.toDataURL("image/png");
}

/**
 * Returns a robust base64 data URL for a decoration asset to prevent PPTX relative URL import errors.
 * Integrates visual opacity/transparency controls into the output image stream.
 */
function getAssetBase64(asset) {
  if (!asset.img || !asset.img.complete) return "";
  
  const opacityVal = asset.opacity !== undefined && asset.opacity !== null ? parseFloat(asset.opacity) : 1.0;
  const hasOpacity = opacityVal >= 0.0 && opacityVal < 1.0;

  if (asset.img.src && asset.img.src.startsWith("data:") && !hasOpacity) {
    return asset.img.src;
  }
  try {
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = asset.img.naturalWidth || asset.w || 100;
    tempCanvas.height = asset.img.naturalHeight || asset.h || 100;
    const tempCtx = tempCanvas.getContext("2d");
    
    if (hasOpacity) {
      tempCtx.globalAlpha = opacityVal;
    }
    tempCtx.drawImage(asset.img, 0, 0);
    return tempCanvas.toDataURL("image/png");
  } catch (e) {
    console.warn("Failed to convert asset image to base64 canvas:", e);
    return asset.img.src;
  }
}

/**
 * Proportional height lookup for metadata icons based on cached images aspect ratio.
 */
function getIconHeight(iconKey, iconW) {
  const cachedImg = typeof ICON_IMAGE_CACHE !== "undefined" && ICON_IMAGE_CACHE[iconKey];
  if (cachedImg && cachedImg.complete && cachedImg.width && cachedImg.height) {
    return iconW * (cachedImg.height / cachedImg.width);
  }
  return iconW;
}

/**
 * Generates a transparent PNG for metadata icons or falls back to standard emojis.
 * Robustly reads cached image from ICON_IMAGE_CACHE to guarantee dynamic asset compatibility.
 */
function generateIconPng(iconKey, fallbackEmoji, size = 32) {
  const cachedImg = typeof ICON_IMAGE_CACHE !== "undefined" && ICON_IMAGE_CACHE[iconKey];
  if (cachedImg && cachedImg.complete) {
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = size;
    tempCanvas.height = size;
    const tempCtx = tempCanvas.getContext("2d");
    tempCtx.drawImage(cachedImg, 0, 0, size, size);
    return tempCanvas.toDataURL("image/png");
  }

  const iconUrl = CONFIG.assets.icons && CONFIG.assets.icons[iconKey];
  if (iconUrl && iconUrl.trim() !== "") {
    if (iconUrl.startsWith("data:")) {
      return iconUrl;
    }
  }
  
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = size;
  tempCanvas.height = size;
  const tempCtx = tempCanvas.getContext("2d");
  
  tempCtx.font = `${size * 0.75}px "Segoe UI Symbol", "Apple Color Emoji", "Segoe UI Emoji"`;
  tempCtx.textAlign = "center";
  tempCtx.textBaseline = "middle";
  tempCtx.fillText(fallbackEmoji, size / 2, size / 2);
  
  return tempCanvas.toDataURL("image/png");
}

/**
 * Generates a robustly rounded, cropped, 2-layered composite image PNG (outer white frame + inner cover image)
 * to bypass PPTX rendering limitations and guarantee pixel-perfect visual output matching the browser stage.
 */
function generateCardImagePng(item, w, h, radiusRatio) {
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = w;
  tempCanvas.height = h;
  const tempCtx = tempCanvas.getContext("2d");

  // 1. Draw outer white rounded container frame box
  tempCtx.fillStyle = CONFIG.colors.cardBody || "#FFFFFF";
  tempCtx.beginPath();
  tempCtx.roundRect(0, 0, w, h, h * radiusRatio);
  tempCtx.fill();

  // 2. Draw inner rounded image with an 8px padding inset
  const inset = 8;
  const innerW = w - (inset * 2);
  const innerH = h - (inset * 2);
  const innerRadius = innerH * radiusRatio;

  if (item.customImageBase64) {
    const cachedImg = typeof IMAGE_CACHE !== "undefined" && IMAGE_CACHE[item.customImageBase64];
    if (cachedImg && cachedImg.complete) {
      tempCtx.save();
      tempCtx.beginPath();
      tempCtx.roundRect(inset, inset, innerW, innerH, innerRadius);
      tempCtx.clip();
      
      // Proportional cover fit
      const imgRatio = cachedImg.width / cachedImg.height;
      const targetRatio = innerW / innerH;
      let sx, sy, sw, sh;
      if (imgRatio > targetRatio) {
        sh = cachedImg.height;
        sw = sh * targetRatio;
        sx = (cachedImg.width - sw) / 2;
        sy = 0;
      } else {
        sw = cachedImg.width;
        sh = sw / targetRatio;
        sx = 0;
        sy = (cachedImg.height - sh) / 2;
      }
      tempCtx.drawImage(cachedImg, sx, sy, sw, sh, inset, inset, innerW, innerH);
      tempCtx.restore();
    } else {
      // Direct raw base64 image or pastel fallback
      tempCtx.fillStyle = CONFIG.colors.pastelPlaceholder || "#ebd9c4";
      tempCtx.beginPath();
      tempCtx.roundRect(inset, inset, innerW, innerH, innerRadius);
      tempCtx.fill();
    }
  } else {
    // Pastel placeholder fallback
    tempCtx.fillStyle = CONFIG.colors.pastelPlaceholder || "#ebd9c4";
    tempCtx.beginPath();
    tempCtx.roundRect(inset, inset, innerW, innerH, innerRadius);
    tempCtx.fill();
  }

  return tempCanvas.toDataURL("image/png");
}

/**
 * Generates transparent base64 PNG for the brand logo to resolve relative URL issues in PPTX.
 */
function generateBrandLogoPng() {
  const logoUrl = CONFIG.assets.brandLogoUrl;
  if (!logoUrl) return "";
  
  const cachedImg = typeof IMAGE_CACHE !== "undefined" && IMAGE_CACHE[logoUrl];
  if (cachedImg && cachedImg.complete) {
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = cachedImg.width;
    tempCanvas.height = cachedImg.height;
    const tempCtx = tempCanvas.getContext("2d");
    tempCtx.drawImage(cachedImg, 0, 0);
    return tempCanvas.toDataURL("image/png");
  }
  
  if (logoUrl.startsWith("data:")) {
    return logoUrl;
  }
  return "";
}

/**
 * Estimates title line count using Canvas text measurement.
 */
function estimateTitleLines(text, maxWidth, fontStr) {
  const tempCanvas = document.createElement("canvas");
  const tempCtx = tempCanvas.getContext("2d");
  tempCtx.font = fontStr;
  
  const words = text.split(" ");
  let lines = [];
  let currentLine = "";

  for (let word of words) {
    let testLine = currentLine + word + " ";
    let metrics = tempCtx.measureText(testLine);
    if (metrics.width > maxWidth && currentLine !== "") {
      lines.push(currentLine.trim());
      currentLine = word + " ";
    } else {
      currentLine = testLine;
    }
  }
  lines.push(currentLine.trim());
  return lines.length;
}

/**
 * Primary trigger to build and download the complete Campaign Package.
 */
function triggerCampaignDownload() {
  const numCards = APP_DATA.selectedItems.length;
  if (numCards < 2) {
    alert("Please select campaign items before exporting.");
    return;
  }

  // 1. Initialize PptxGenJS Presentation
  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "WHAT_NEXT_FLYER", width: 8.0, height: 10.0 });
  pptx.layout = "WHAT_NEXT_FLYER";

  // 2. Fetch shared coordinates
  const layout = getLayoutGeometry(numCards);

  // 3. Slide Setup
  const slide1 = pptx.addSlide();
  slide1.background = { fill: cleanHex(CONFIG.colors.background) };

  // 4. Layer A: Background Decorative Assets
  (CONFIG.layers.bgAssets || []).forEach(asset => {
    const assetBase64 = getAssetBase64(asset);
    if (assetBase64) {
      slide1.addImage({
        data: assetBase64,
        x: pxToInX(asset.x - asset.w / 2),
        y: pxToInY(asset.y - asset.h / 2),
        w: pxToInX(asset.w),
        h: pxToInY(asset.h),
        rotate: asset.rotation * (180 / Math.PI)
      });
    }
  });

  // 5. Draw Separate Card Components and Shadows
  const styleType = CONFIG.modes.active;
  
  // Add single-card shadows as separate PNG overlays
  APP_DATA.selectedItems.forEach((item, index) => {
    const geom = layout.cards[index];
    const shadowData = generateCardShadowPng(geom, styleType);
    slide1.addImage({
      data: shadowData.dataUrl,
      x: pxToInX(shadowData.x),
      y: pxToInY(shadowData.y),
      w: pxToInX(shadowData.w),
      h: pxToInY(shadowData.h)
    });
  });

  // Add individual card containers and components
  if (styleType === "retreat") {
    APP_DATA.selectedItems.forEach((item, index) => {
      drawRetreatCardOnSlide(pptx, slide1, layout.cards[index], item);
    });
  } else {
    APP_DATA.selectedItems.forEach((item, index) => {
      drawCreativeCardOnSlide(pptx, slide1, layout.cards[index], item);
    });
  }

  // 6. Layer C: Foreground Decorative Assets
  (CONFIG.layers.fgAssets || []).forEach(asset => {
    const assetBase64 = getAssetBase64(asset);
    if (assetBase64) {
      slide1.addImage({
        data: assetBase64,
        x: pxToInX(asset.x - asset.w / 2),
        y: pxToInY(asset.y - asset.h / 2),
        w: pxToInX(asset.w),
        h: pxToInY(asset.h),
        rotate: asset.rotation * (180 / Math.PI)
      });
    }
  });

  // 7. Header Pill (Gradient shape PNG with editable text overlaid)
  const headerGeom = {
    x: layout.header.x + (CONFIG.header.offsetX || 0),
    y: layout.header.y + (CONFIG.header.offsetY || 0),
    w: layout.header.w,
    h: layout.header.h
  };
  const pillImgData = generateHeaderPillPng();
  
  slide1.addImage({
    data: pillImgData,
    x: pxToInX(headerGeom.x),
    y: pxToInY(headerGeom.y),
    w: pxToInX(headerGeom.w),
    h: pxToInY(headerGeom.h)
  });

  drawHeaderPillTextOnSlide(slide1, headerGeom);

  // 8. Footer
  drawFooterOnSlide(slide1);

  // 9. Trigger download
  const modeLabel = styleType.toUpperCase();
  pptx.writeFile({ fileName: `WhatNext_${modeLabel}_Flyer.pptx` });
}

/* ==========================================================================
 * MASTER FLYER SHAPES & TEXTS DRAWING PROCEDURES
 * ========================================================================== */

function drawHeaderPillTextOnSlide(slide, headerGeom) {
  const mode = CONFIG.modes.active;
  let titleText = "WHAT NEXT WELLNESS";
  
  if (mode === "creative") {
    const select = document.getElementById("citySelect");
    const activeCityName = (select && select.options && select.selectedIndex >= 0 && select.options[select.selectedIndex]) 
      ? select.options[select.selectedIndex].text 
      : "TRICITY";
    titleText = "WHAT NEXT IN " + activeCityName.toUpperCase();
  }

  const headerFont = CONFIG.typography.header.split(",")[0].trim();
  const headerSize = (CONFIG.header.text && CONFIG.header.text.size) ? CONFIG.header.text.size : 28;

  slide.addText(titleText, {
    x: pxToInX(headerGeom.x),
    y: pxToInY(headerGeom.y),
    w: pxToInX(headerGeom.w),
    h: pxToInY(headerGeom.h),
    align: "center",
    valign: "middle",
    color: "FFFFFF",
    fontSize: headerSize * 0.53,
    bold: true,
    fontFace: headerFont
  });
}

function drawCreativeCardOnSlide(pptx, slide, geom, item) {
  // 1. Draw rounded rectangle card body container as high-fidelity PNG
  const bodyBgPng = generateRoundedRectBackgroundPng(
    geom.bodyBox.w,
    geom.bodyBox.h,
    geom.bodyBox.h * CONFIG.creativeCard.bodyRadiusRatio,
    CONFIG.colors.cardBody
  );
  slide.addImage({
    data: bodyBgPng,
    x: pxToInX(geom.bodyBox.x),
    y: pxToInY(geom.bodyBox.y),
    w: pxToInX(geom.bodyBox.w),
    h: pxToInY(geom.bodyBox.h)
  });

  // 2. Draw thumbnail image container as high-fidelity PNG
  const imageBgPng = generateRoundedRectBackgroundPng(
    geom.imageBox.w,
    geom.imageBox.h,
    geom.imageBox.h * CONFIG.creativeCard.bodyRadiusRatio,
    CONFIG.colors.cardBody
  );
  slide.addImage({
    data: imageBgPng,
    x: pxToInX(geom.imageBox.x),
    y: pxToInY(geom.imageBox.y),
    w: pxToInX(geom.imageBox.w),
    h: pxToInY(geom.imageBox.h)
  });

  const inset = 8;
  const innerW = geom.imageBox.w - (inset * 2);
  const innerH = geom.imageBox.h - (inset * 2);
  const innerRadiusRatio = (geom.imageBox.h * CONFIG.creativeCard.bodyRadiusRatio) / innerH;
  const cardImagePng = generateCroppedInnerImagePng(item, innerW, innerH, innerRadiusRatio);
  slide.addImage({
    data: cardImagePng,
    x: pxToInX(geom.imageBox.x + inset),
    y: pxToInY(geom.imageBox.y + inset),
    w: pxToInX(innerW),
    h: pxToInY(innerH)
  });

  // 3. Draw Ticket Stub Perforation Holes using native vector circles (OVALs)
  drawVerticalPerforationOnSlide(pptx, slide, geom.perforationLeft.x, geom.perforationLeft.y, geom.perforationLeft.h, 1);
  drawVerticalPerforationOnSlide(pptx, slide, geom.perforationRight.x, geom.perforationRight.y, geom.perforationRight.h, 2);

  // 4. Add Workshop Title
  const titleFont = CONFIG.typography.workshopTitle.split(",")[0].trim();
  const titleSize = CONFIG.creativeCard.headingFontSize || 24;
  const titleText = getWorkshopName(item) || "UNTITLED WORKSHOP";
  
  const titleLines = estimateTitleLines(titleText, geom.contentContainer.w, `bold ${titleSize}px ${titleFont}`);
  const titleHeight = Math.max(30, titleLines * (titleSize + 4));
  const titleY = geom.contentContainer.y + 10;

  slide.addText(titleText, {
    x: pxToInX(geom.contentContainer.x),
    y: pxToInY(titleY),
    w: pxToInX(geom.contentContainer.w),
    h: pxToInY(titleHeight),
    align: "left",
    valign: "top",
    color: cleanHex(CONFIG.colors.textDark),
    fontSize: titleSize * 0.53, 
    bold: true,
    fontFace: titleFont,
    margin: 0
  });

  // 5. Draw Metadata (Separate Text Boxes & Separate PNG Icons)
  const metaY1 = titleY + titleHeight + 12;
  const metaFont = CONFIG.typography.metadata.split(",")[0].trim();
  const metaFontSize = CONFIG.creativeCard.dataFontSize || 14;
  const scaleMetaFont = metaFontSize * 0.53;
  const iconW = CONFIG.creativeCard.iconWidth || 16;
  const textGap = iconW + 6;
  const availableWidth = geom.contentContainer.w;
  const startX = geom.contentContainer.x;

  const timeText = getEventTime(item) || "N/A";
  const priceText = getEventPrice(item) || "N/A";
  const locationText = getEventLocation(item) || "N/A";
  const hostText = getEventHost(item) || "N/A";

  if (CONFIG.creativeCard.metadataLayout === "stack" && APP_DATA.selectedItems.length < 4) {
    let currentY = metaY1;
    const maxMetaW = availableWidth - textGap - 4;
    
    const rows = [
      { key: "clock", fallback: "🕒", text: timeText },
      { key: "price", fallback: "🏷️", text: priceText },
      { key: "pin", fallback: "📍", text: locationText },
      { key: "user", fallback: "👤", text: hostText }
    ];
    
    rows.forEach(row => {
      const activeIconH = getIconHeight(row.key, iconW);
      const iconPng = generateIconPng(row.key, row.fallback, Math.max(iconW, activeIconH) * 2);
      
      // Separate Icon PNG
      slide.addImage({
        data: iconPng,
        x: pxToInX(startX),
        y: pxToInY(currentY + (metaFontSize - activeIconH) / 2),
        w: pxToInX(iconW),
        h: pxToInY(activeIconH)
      });
      
      // Separate Metadata Text Box
      slide.addText(row.text, {
        x: pxToInX(startX + textGap),
        y: pxToInY(currentY),
        w: pxToInX(maxMetaW),
        h: pxToInY(metaFontSize + 6),
        align: "left",
        valign: "middle",
        color: cleanHex(CONFIG.colors.textSecondary),
        fontSize: scaleMetaFont,
        fontFace: metaFont,
        margin: 0
      });
      
      currentY += Math.max(CONFIG.creativeCard.dataLineSpacing || 24, metaFontSize + 12);
    });
  } else {
    // 2x2 Grid Layout
    const rowGap = CONFIG.creativeCard.metaRowGap !== undefined ? CONFIG.creativeCard.metaRowGap : 16;
    const colGap = CONFIG.creativeCard.metaColGap !== undefined ? CONFIG.creativeCard.metaColGap : 24;

    const rowY1 = metaY1;
    const rowY2 = rowY1 + metaFontSize + rowGap;

    const colW = (availableWidth - colGap) / 2;
    const iconX1 = startX;
    const textX1 = iconX1 + textGap;
    const iconX2 = startX + colW + colGap;
    const textX2 = iconX2 + textGap;
    const maxMetaW = colW - textGap - 4;
    
    const items = [
      { key: "clock", fallback: "🕒", text: timeText, x: iconX1, tx: textX1, y: rowY1 },
      { key: "pin", fallback: "📍", text: locationText, x: iconX2, tx: textX2, y: rowY1 },
      { key: "price", fallback: "🏷️", text: priceText, x: iconX1, tx: textX1, y: rowY2 },
      { key: "user", fallback: "👤", text: hostText, x: iconX2, tx: textX2, y: rowY2 }
    ];
    
    items.forEach(it => {
      const activeIconH = getIconHeight(it.key, iconW);
      const iconPng = generateIconPng(it.key, it.fallback, Math.max(iconW, activeIconH) * 2);
      
      // Separate Icon PNG
      slide.addImage({
        data: iconPng,
        x: pxToInX(it.x),
        y: pxToInY(it.y + (metaFontSize - activeIconH) / 2),
        w: pxToInX(iconW),
        h: pxToInY(activeIconH)
      });
      
      // Separate Metadata Text Box
      slide.addText(it.text, {
        x: pxToInX(it.tx),
        y: pxToInY(it.y),
        w: pxToInX(maxMetaW),
        h: pxToInY(metaFontSize + 6),
        align: "left",
        valign: "middle",
        color: cleanHex(CONFIG.colors.textSecondary),
        fontSize: scaleMetaFont,
        fontFace: metaFont,
        margin: 0
      });
    });
  }

  // 6. Draw Date Details
  const parsedDate = parseWorkshopDate(item.date);
  const dateX = geom.dateContainer.x;
  const dateW = geom.dateContainer.w;
  const dateFont = CONFIG.typography.dateMeta.split(",")[0].trim();
  const dayFont = CONFIG.typography.dateDay.split(",")[0].trim();

  const cardConfig = CONFIG.creativeCard;
  const mSize = cardConfig.dateMonthFontSize !== undefined ? cardConfig.dateMonthFontSize : 12;
  const dSize = cardConfig.dateDayFontSize !== undefined ? cardConfig.dateDayFontSize : 38;
  const wSize = cardConfig.dateWeekdayFontSize !== undefined ? cardConfig.dateWeekdayFontSize : 11;

  const mYOffset = cardConfig.dateMonthY !== undefined ? cardConfig.dateMonthY : 12;
  const dYOffset = cardConfig.dateDayY !== undefined ? cardConfig.dateDayY : 40;
  const wYOffset = cardConfig.dateWeekdayY !== undefined ? cardConfig.dateWeekdayY : 68;

  slide.addText(parsedDate.month, {
    x: pxToInX(dateX),
    y: pxToInY(geom.dateContainer.y + mYOffset - mSize / 2 - 4),
    w: pxToInX(dateW),
    h: pxToInY(mSize + 8),
    align: "center",
    valign: "middle",
    color: cleanHex(CONFIG.colors.textSecondary),
    fontSize: mSize * 0.53,
    bold: true,
    fontFace: dateFont,
    margin: 0
  });

  slide.addText(parsedDate.day, {
    x: pxToInX(dateX),
    y: pxToInY(geom.dateContainer.y + dYOffset - dSize / 2 - 4),
    w: pxToInX(dateW),
    h: pxToInY(dSize + 8),
    align: "center",
    valign: "middle",
    color: cleanHex(CONFIG.colors.textDark),
    fontSize: dSize * 0.53,
    bold: true,
    fontFace: dayFont,
    margin: 0
  });

  slide.addText(parsedDate.weekday, {
    x: pxToInX(dateX),
    y: pxToInY(geom.dateContainer.y + wYOffset - wSize / 2 - 4),
    w: pxToInX(dateW),
    h: pxToInY(wSize + 8),
    align: "center",
    valign: "middle",
    color: cleanHex(CONFIG.colors.textSecondary),
    fontSize: wSize * 0.53,
    bold: true,
    fontFace: dateFont,
    margin: 0
  });
}

function drawRetreatCardOnSlide(pptx, slide, geom, item) {
  // Calculate precise rounded corner ratios to match the canvas corner radius exactly
  const canvasRadius = geom.frame.h * CONFIG.retreatCard.bodyRadiusRatio;

  // 1. Draw 2 separate rounded rectangle card body containers as high-fidelity PNGs (Top Image vs. Bottom Content)
  // Top Rounded Container Box for Image
  const topBgPng = generateRoundedRectBackgroundPng(
    geom.imageBox.w,
    geom.imageBox.h,
    canvasRadius,
    CONFIG.colors.cardBody
  );
  slide.addImage({
    data: topBgPng,
    x: pxToInX(geom.imageBox.x),
    y: pxToInY(geom.imageBox.y),
    w: pxToInX(geom.imageBox.w),
    h: pxToInY(geom.imageBox.h)
  });

  // Bottom Rounded Container Box for Content
  const bottomBgPng = generateRoundedRectBackgroundPng(
    geom.frame.w,
    geom.frame.h - geom.imageBox.h,
    canvasRadius,
    CONFIG.colors.cardBody
  );
  slide.addImage({
    data: bottomBgPng,
    x: pxToInX(geom.imageBox.x),
    y: pxToInY(geom.imageBox.y + geom.imageBox.h),
    w: pxToInX(geom.frame.w),
    h: pxToInY(geom.frame.h - geom.imageBox.h)
  });

  // 2. Draw thumbnail image container using separate native body box shape + transparent cropped PNG on top
  const inset = 8;
  const innerW = geom.imageBox.w - (inset * 2);
  const innerH = geom.imageBox.h - (inset * 2);
  const innerRadiusRatio = (geom.imageBox.h * CONFIG.retreatCard.bodyRadiusRatio) / innerH;
  const cardImagePng = generateCroppedInnerImagePng(item, innerW, innerH, innerRadiusRatio);
  slide.addImage({
    data: cardImagePng,
    x: pxToInX(geom.imageBox.x + inset),
    y: pxToInY(geom.imageBox.y + inset),
    w: pxToInX(innerW),
    h: pxToInY(innerH)
  });

  // 3. Punch Horizontal Ticket perforation along the divider line
  drawHorizontalPerforationOnSlide(pptx, slide, geom.perforationDivider.x, geom.perforationDivider.y, geom.perforationDivider.w);

  // 4. Content Details
  const textX = geom.contentContainer.x;
  const textW = geom.contentContainer.w;
  const titleY = geom.contentContainer.y;
  const titleFont = CONFIG.typography.retreatTitle.split(",")[0].trim();

  // Draw Retreat Title using robust getters to prevent "UNTITLED"
  slide.addText(getRetreatTitle(item) || "WELLNESS RETREAT", {
    x: pxToInX(textX),
    y: pxToInY(titleY),
    w: pxToInX(textW),
    h: pxToInY(18),
    align: "center",
    color: "A16207",
    fontSize: 9.5,
    bold: true,
    fontFace: titleFont,
    margin: 0
  });

  const descY = titleY + 14;
  const descFont = CONFIG.typography.description.split(",")[0].trim();
  slide.addText(getRetreatDescription(item) || "", {
    x: pxToInX(textX),
    y: pxToInY(descY),
    w: pxToInX(textW),
    h: pxToInY(32),
    align: "center",
    color: cleanHex(CONFIG.colors.textSecondary),
    fontSize: 7.5,
    fontFace: descFont,
    margin: 0
  });

  // 5. Centered Metadata Rows at bottom (Host, Date, Location)
  const metaY = descY + 36;
  const parsedDate = parseRetreatDate(item.date);
  const metaFont = CONFIG.typography.metadata.split(",")[0].trim();
  const scaleMetaFont = 12 * 0.53;
  const iconW = 14;
  const rowH = 18;
  
  const retreatRows = [
    { key: "user", fallback: "👤", text: getEventHost(item) || "N/A" },
    { key: "calendar", fallback: "📅", text: parsedDate.day },
    { key: "pin", fallback: "📍", text: getEventLocation(item) || "N/A" }
  ];
  
  retreatRows.forEach((row, rIdx) => {
    const activeIconH = getIconHeight(row.key, iconW);
    const currentY = metaY + rIdx * rowH;
    const iconPng = generateIconPng(row.key, row.fallback, Math.max(iconW, activeIconH) * 2);
    
    // Calculate custom centered offset for separate icon and separate text box
    const textWidthPx = 140; 
    const startIconX = textX + (textW - textWidthPx) / 2 - iconW - 6;
    
    slide.addImage({
      data: iconPng,
      x: pxToInX(startIconX),
      y: pxToInY(currentY + (12 - activeIconH) / 2),
      w: pxToInX(iconW),
      h: pxToInY(activeIconH)
    });
    
    slide.addText(row.text, {
      x: pxToInX(startIconX + iconW + 6),
      y: pxToInY(currentY),
      w: pxToInX(textWidthPx + 50),
      h: pxToInY(16),
      align: "left",
      valign: "middle",
      color: cleanHex(CONFIG.colors.textDark),
      fontSize: scaleMetaFont,
      fontFace: metaFont,
      margin: 0
    });
  });
}

/**
 * Draws vertical perforation circle notches.
 */
function drawVerticalPerforationOnSlide(pptx, slide, x, y, height, type) {
  let radius, spacing, count, color;
  if (type === 1) {
    radius = CONFIG.creativeCard.leftPerfRadius || 6;
    spacing = CONFIG.creativeCard.leftPerfSpacing || 20;
    count = CONFIG.creativeCard.leftPerfCount || 8;
    color = CONFIG.colors.leftPerfColor || CONFIG.colors.perforationSeam;
  } else {
    radius = CONFIG.creativeCard.rightPerfRadius || 3;
    spacing = CONFIG.creativeCard.rightPerfSpacing || 12;
    count = CONFIG.creativeCard.rightPerfCount || 11;
    color = CONFIG.colors.rightPerfColor || CONFIG.colors.perforationDot;
    y = y + radius;
  }

  const totalHeight = (count - 1) * spacing;
  const startY = y + (height - totalHeight) / 2;

  for (let i = 0; i < count; i++) {
    const dotY = startY + i * spacing;
    slide.addShape(pptx.shapes.OVAL, {
      x: pxToInX(x - radius),
      y: pxToInY(dotY - radius),
      w: pxToInX(radius * 2),
      h: pxToInY(radius * 2),
      fill: { color: cleanHex(color) },
      line: { color: "FFFFFF", width: 0 }
    });
  }
}

/**
 * Draws horizontal perforation divider circles.
 */
function drawHorizontalPerforationOnSlide(pptx, slide, x, y, width) {
  const radius = CONFIG.retreatCard.perfRadius || 6;
  const spacing = CONFIG.retreatCard.perfSpacing || 18;
  const count = Math.floor(width / spacing);
  const startX = x + (width - (count - 1) * spacing) / 2;

  for (let i = 0; i < count; i++) {
    const dotX = startX + i * spacing;
    slide.addShape(pptx.shapes.OVAL, {
      x: pxToInX(dotX - radius),
      y: pxToInY(y - radius),
      w: pxToInX(radius * 2),
      h: pxToInY(radius * 2),
      fill: { color: cleanHex(CONFIG.colors.perforationSeam) },
      line: { color: "FFFFFF", width: 0 }
    });
  }
}

function drawFooterOnSlide(slide) {
  const disclaimerText = "*What Next is an experience and workshop discovery platform and is in no way affiliated with these events.";
  const activeCardType = CONFIG.modes.active === "retreat" ? "retreatCard" : "creativeCard";
  const footerOffsetX = CONFIG[activeCardType].footerOffsetX !== undefined ? CONFIG[activeCardType].footerOffsetX : 0;
  const footerOffsetY = CONFIG[activeCardType].footerOffsetY !== undefined ? CONFIG[activeCardType].footerOffsetY : 0;
  
  const footerFont = CONFIG.typography.footer.split(",")[0].trim();
  const footerFontSize = CONFIG[activeCardType].footerFontSize !== undefined ? CONFIG[activeCardType].footerFontSize : 11.5;

  slide.addText(disclaimerText, {
    x: pxToInX(100 + footerOffsetX),
    y: pxToInY(1275 + footerOffsetY),
    w: pxToInX(880),
    h: pxToInY(20),
    align: "center",
    color: "31106A",
    fontSize: footerFontSize * 0.53,
    fontFace: footerFont
  });

  // Add the brand logo as PNG with matching dynamic width/height
  const logoPng = generateBrandLogoPng();
  const logoOffsetX = CONFIG[activeCardType].logoOffsetX !== undefined ? CONFIG[activeCardType].logoOffsetX : 0;
  const logoOffsetY = CONFIG[activeCardType].logoOffsetY !== undefined ? CONFIG[activeCardType].logoOffsetY : 0;
  
  if (logoPng) {
    const logoWidth = CONFIG[activeCardType].logoWidth || 200;
    const cachedImg = typeof IMAGE_CACHE !== "undefined" && IMAGE_CACHE[CONFIG.assets.brandLogoUrl];
    let logoHeight = logoWidth * (30 / 200);
    if (cachedImg && cachedImg.complete && cachedImg.width && cachedImg.height) {
      logoHeight = logoWidth * (cachedImg.height / cachedImg.width);
    }
    slide.addImage({
      data: logoPng,
      x: pxToInX(1080 / 2 - logoWidth / 2 + logoOffsetX),
      y: pxToInY(1350 - 35 - logoHeight / 2 + logoOffsetY),
      w: pxToInX(logoWidth),
      h: pxToInY(logoHeight)
    });
  } else {
    slide.addText("WHAT NEXT", {
      x: pxToInX(200 + logoOffsetX),
      y: pxToInY(1310 + logoOffsetY),
      w: pxToInX(680),
      h: pxToInY(20),
      align: "center",
      color: "31106A",
      fontSize: 9.5,
      bold: true,
      fontFace: "Montserrat"
    });
  }
}

/**
 * Primary trigger to build and download each separate Card as a PNG.
 */
function triggerPngExport() {
  const numCards = APP_DATA.selectedItems.length;
  if (numCards < 1) {
    alert("Please select campaign items before exporting.");
    return;
  }

  // 1. Fetch layout geometry
  const campaign = CAMPAIGNS[CONFIG.modes.active];
  const layoutType = campaign ? campaign.defaultLayout : "stack";
  const styleType = campaign ? campaign.defaultStyle : "creative";
  const layout = getLayoutGeometry(numCards, layoutType);
  const style = STYLES[styleType];

  if (!layout || !layout.cards || !style || !style.drawCard) {
    alert("Error retrieving layout geometry or rendering style.");
    return;
  }

  const originalGetContext = getContext;
  const padding = 24; // Padding to fully capture the card's drop shadow

  APP_DATA.selectedItems.forEach((item, index) => {
    const geom = layout.cards[index];
    if (!geom) return;

    // Create offscreen canvas for this card
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = geom.frame.w + padding * 2;
    tempCanvas.height = geom.frame.h + padding * 2;
    const tempCtx = tempCanvas.getContext("2d");

    // Override global getContext for the drawing functions
    window.getContext = () => tempCtx;

    try {
      // Translate context so that drawing geom.frame.x draws it at 'padding' on the offscreen canvas
      tempCtx.translate(-geom.frame.x + padding, -geom.frame.y + padding);

      // Draw the card container, shadows, perforations, text, icons, and metadata
      style.drawCard(geom, item);

    } catch (err) {
      console.error("Failed to render card index " + index + " as PNG:", err);
    } finally {
      // Restore getContext function
      window.getContext = originalGetContext;
    }

    // Convert to Data URL and download
    try {
      const dataUrl = tempCanvas.toDataURL("image/png");
      const mode = CONFIG.modes.active;
      const titleText = (mode === "retreat") ? (getRetreatTitle(item) || "untitled-retreat") : (getWorkshopName(item) || "untitled-workshop");
      const safeName = titleText.toLowerCase().replace(/[^a-z0-9_-]+/g, "_").slice(0, 30);
      const filename = `card-${index + 1}-${safeName}.png`;

      const link = document.createElement("a");
      link.download = filename;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Failed to download card index " + index + " as PNG:", err);
    }
  });
}

// Make sure it is globally available
window.triggerPngExport = triggerPngExport;
