/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Card Containers Painter (static/js/renderer/draw-card.js)
 * 
 * Draws the rounded card containers and clips custom pictures inside them.
 * Includes a beautiful pastel placeholder fallback if no custom image is uploaded.
 * No HTML tags allowed here.
 */

/**
 * Draws an interactive, horizontal Workshop Card container (Creative Mode).
 */
function drawCreativeCard(geom, item) {
  const ctxElement = getContext();
  if (!ctxElement) return;
  
  // 0. Draw generic card shadow
  drawGenericCardShadow(
    geom.frame.x,
    geom.frame.y,
    geom.frame.w,
    geom.frame.h,
    CONFIG.creativeCard.bodyRadiusRatio
  );
  
  // 1. Draw Arched Bridge shadow (Defined in js/renderer/draw-shadow.js)
  drawBridgeShadow(
    geom.frame.x, 
    geom.frame.y, 
    geom.imageBox.w, 
    geom.bodyBox.w, 
    geom.bodyBox.h
  );

  ctxElement.save();
  
  // 2. Draw Left Rounded Image Frame Box
  ctxElement.fillStyle = CONFIG.colors.cardBody;
  ctxElement.beginPath();
  ctxElement.roundRect(
    geom.imageBox.x, 
    geom.imageBox.y, 
    geom.imageBox.w, 
    geom.imageBox.h, 
    geom.imageBox.h * CONFIG.creativeCard.bodyRadiusRatio
  );
  ctxElement.fill();

  // Draw Workshop Image inside Frame (Clipped & Cached asynchronously in draw-image.js)
  // Reuses original design: Fallback to a soft, custom pastel placeholder if no image exists
  if (item.customImageBase64) {
    drawAsynchronousClippedImage(
      ctxElement, 
      item.customImageBase64, 
      geom.imageBox.x + 8, 
      geom.imageBox.y + 8, 
      geom.imageBox.w - 16, 
      geom.imageBox.h - 16, 
      geom.imageBox.h * CONFIG.creativeCard.bodyRadiusRatio
    );
  } else {
    ctxElement.save();
    // Default fallback to a soft warm pastel shade if not configured
    ctxElement.fillStyle = CONFIG.colors.pastelPlaceholder || "#ebd9c4"; 
    ctxElement.beginPath();
    ctxElement.roundRect(
      geom.imageBox.x + 8, 
      geom.imageBox.y + 8, 
      geom.imageBox.w - 16, 
      geom.imageBox.h - 16, 
      geom.imageBox.h * CONFIG.creativeCard.bodyRadiusRatio
    );
    ctxElement.fill();
    ctxElement.restore();
  }

  // 3. Draw Right Card Rounded Body Box
  ctxElement.fillStyle = CONFIG.colors.cardBody;
  ctxElement.beginPath();
  ctxElement.roundRect(
    geom.bodyBox.x, 
    geom.bodyBox.y, 
    geom.bodyBox.w, 
    geom.bodyBox.h, 
    geom.bodyBox.h * CONFIG.creativeCard.bodyRadiusRatio
  );
  ctxElement.fill();

  ctxElement.restore();

  // 4. Punch Ticket-Stub Perforation notch holes on the left seam (js/renderer/draw-perforation.js)
  drawPerforation(geom.perforationLeft.x, geom.perforationLeft.y, geom.perforationLeft.h, 1);

  // 5. Draw Dotted Divider line on the right date block seam (js/renderer/draw-perforation.js)
  drawPerforation(geom.perforationRight.x, geom.perforationRight.y, geom.perforationRight.h, 2);

  // 6. Draw Card Texts, Icons, Dates (Defined in js/renderer/draw-text.js & draw-icons.js)
  drawCreativeCardContent(geom, item);
}

/**
 * Draws an interactive, vertical Grid-style Retreat Card container (Retreat Mode).
 */
function drawRetreatCard(geom, item) {
  const ctxElement = getContext();
  if (!ctxElement) return;
  
  // 0. Draw generic card shadow
  drawGenericCardShadow(
    geom.frame.x,
    geom.frame.y,
    geom.frame.w,
    geom.frame.h,
    CONFIG.retreatCard.bodyRadiusRatio
  );

  ctxElement.save();
  
  const cornerRadius = geom.frame.h * CONFIG.retreatCard.bodyRadiusRatio;

  // 1. Draw Top Rounded Image Container Box
  ctxElement.fillStyle = CONFIG.colors.cardBody;
  ctxElement.beginPath();
  ctxElement.roundRect(
    geom.imageBox.x, 
    geom.imageBox.y, 
    geom.imageBox.w, 
    geom.imageBox.h, 
    cornerRadius
  );
  ctxElement.fill();

  // 2. Draw Bottom Rounded Content/Data Box
  ctxElement.beginPath();
  ctxElement.roundRect(
    geom.imageBox.x, 
    geom.imageBox.y + geom.imageBox.h, 
    geom.frame.w, 
    geom.frame.h - geom.imageBox.h, 
    cornerRadius
  );
  ctxElement.fill();

  ctxElement.restore(); // resets shadow state immediately

  // 2. Draw Top Image Box (Clipped inside rounded boundaries & Cached in draw-image.js)
  // Reuses original design: Fallback to a soft, custom pastel placeholder if no image exists
  if (item.customImageBase64) {
    drawAsynchronousClippedImage(
      ctxElement, 
      item.customImageBase64, 
      geom.imageBox.x + 8, 
      geom.imageBox.y + 8, 
      geom.imageBox.w - 16, 
      geom.imageBox.h - 16, 
      geom.imageBox.h * CONFIG.retreatCard.bodyRadiusRatio
    );
  } else {
    ctxElement.save();
    // Default fallback to a soft warm pastel shade if not configured
    ctxElement.fillStyle = CONFIG.colors.pastelPlaceholder || "#ebd9c4"; 
    ctxElement.beginPath();
    ctxElement.roundRect(
      geom.imageBox.x + 8, 
      geom.imageBox.y + 8, 
      geom.imageBox.w - 16, 
      geom.imageBox.h - 16, 
      geom.imageBox.h * CONFIG.retreatCard.bodyRadiusRatio
    );
    ctxElement.fill();
    ctxElement.restore();
  }

  // 3. Punch Horizontal Ticket perforation along the divider line (js/renderer/draw-perforation.js)
  drawHorizontalPerforation(geom.perforationDivider.x, geom.perforationDivider.y, geom.perforationDivider.w);

  // 4. Draw Content details (Defined in js/renderer/draw-text.js)
  drawRetreatCardContent(geom, item);
}

// Register styles in global registry
STYLES["creative"] = {
  drawCard: function(geom, item) {
    drawCreativeCard(geom, item);
  }
};

STYLES["retreat"] = {
  drawCard: function(geom, item) {
    drawRetreatCard(geom, item);
  }
};

