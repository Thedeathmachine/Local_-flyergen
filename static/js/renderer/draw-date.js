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

  // 1. Parse her raw date string into clean display components
  const parsedDate = parseWorkshopDate(item.date);
  const dateX = geom.dateContainer.x + geom.dateContainer.w / 2;

  ctxElement.textAlign = "center";
  ctxElement.textBaseline = "middle";

  // 2. Draw Month Name (Top of date block)
  ctxElement.fillStyle = CONFIG.colors.textSecondary;
  ctxElement.font = `bold 12px ${CONFIG.typography.dateMeta}`;
  ctxElement.fillText(parsedDate.month, dateX, geom.dateContainer.y + 12);

  // 3. Draw Day Number (Center of date block in heavy bold)
  ctxElement.fillStyle = CONFIG.colors.textDark;
  ctxElement.font = `bold 38px ${CONFIG.typography.dateDay}`;
  ctxElement.fillText(parsedDate.day, dateX, geom.dateContainer.y + 40);

  // 4. Draw Weekday (Bottom of date block)
  ctxElement.fillStyle = CONFIG.colors.textSecondary;
  ctxElement.font = `bold 11px ${CONFIG.typography.dateMeta}`;
  ctxElement.fillText(parsedDate.weekday, dateX, geom.dateContainer.y + 68);

  ctxElement.restore();
}
