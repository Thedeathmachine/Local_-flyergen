/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Card Date Block Painter (static/js/renderer/draw-date.js)
 * 
 * Paints the right-hand chronological date blocks on the workshop flyer cards.
 * No HTML tags allowed here.
 */

/**
 * Draws the multi-tiered date details on the right side of the card divider.
 */
function drawWorkshopCardDate(geom, item) {
  const ctxElement = getContext();
  if (!ctxElement) return;

  ctxElement.save();

  // 1. Parse the raw date string into clean display components
  const parsedDate = parseWorkshopDate(item.date);
  const dateX = geom.dateContainer.x + geom.dateContainer.w / 2;

  // Retrieve dynamic configuration or fall back to original defaults
  const cardConfig = CONFIG.creativeCard;
  const mSize = cardConfig.dateMonthFontSize !== undefined ? cardConfig.dateMonthFontSize : 12;
  const dSize = cardConfig.dateDayFontSize !== undefined ? cardConfig.dateDayFontSize : 38;
  const wSize = cardConfig.dateWeekdayFontSize !== undefined ? cardConfig.dateWeekdayFontSize : 11;

  const mYOffset = cardConfig.dateMonthY !== undefined ? cardConfig.dateMonthY : 12;
  const dYOffset = cardConfig.dateDayY !== undefined ? cardConfig.dateDayY : 40;
  const wYOffset = cardConfig.dateWeekdayY !== undefined ? cardConfig.dateWeekdayY : 68;

  ctxElement.textAlign = "center";
  ctxElement.textBaseline = "middle";

  // 2. Draw Month Name (Top of date block)
  ctxElement.fillStyle = CONFIG.colors.textSecondary;
  ctxElement.font = `bold ${mSize}px ${CONFIG.typography.dateMeta}`;
  ctxElement.fillText(parsedDate.month, dateX, geom.dateContainer.y + mYOffset);

  // 3. Draw Day Number (Center of date block in heavy bold)
  ctxElement.fillStyle = CONFIG.colors.textDark;
  ctxElement.font = `bold ${dSize}px ${CONFIG.typography.dateDay}`;
  ctxElement.fillText(parsedDate.day, dateX, geom.dateContainer.y + dYOffset);

  // 4. Draw Weekday (Bottom of date block)
  ctxElement.fillStyle = CONFIG.colors.textSecondary;
  ctxElement.font = `bold ${wSize}px ${CONFIG.typography.dateMeta}`;
  ctxElement.fillText(parsedDate.weekday, dateX, geom.dateContainer.y + wYOffset);

  // Register Date Hitbox for Double-Tap Editing
  if (typeof registerTextHitbox === "function") {
    registerTextHitbox(geom.dateContainer.x, geom.dateContainer.y, geom.dateContainer.w, geom.dateContainer.h || 100, item, "date");
  }

  ctxElement.restore();
}
