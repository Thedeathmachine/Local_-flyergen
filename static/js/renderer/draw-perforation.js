/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Dynamic Ticket Perforations Painter (static/js/renderer/draw-perforation.js)
 * 
 * Paints her fully adjustable vertical notches, vertical dividers, 
 * and horizontal retreat seams.
 * No HTML tags allowed here.
 */

/**
 * Dynamic Vertical Perforation seam painter.
 * Reads her independent Left and Right settings from the core config.
 * Type 1: Left Image Seam.
 * Type 2: Right Date Divider.
 */
function drawPerforation(x, y, height, a) {
  const ctxElement = getContext();
  if (!ctxElement) return;

  let radius;
  let spacing;
  let count;
  let color;

  if (a === 1) {
    // Left Image Seam Settings
    radius = CONFIG.creativeCard.leftPerfRadius || 6;
    spacing = CONFIG.creativeCard.leftPerfSpacing || 20;
    count = CONFIG.creativeCard.leftPerfCount || 8;
    color = CONFIG.colors.leftPerfColor || CONFIG.colors.perforationSeam;
  } else if (a === 2) {
    // Right Date Seam Settings
    radius = CONFIG.creativeCard.rightPerfRadius || 3;
    spacing = CONFIG.creativeCard.rightPerfSpacing || 12;
    count = CONFIG.creativeCard.rightPerfCount || 11;
    color = CONFIG.colors.rightPerfColor || CONFIG.colors.perforationDot;
    y = y + radius; // subtle vertical alignment offset
  }

  // Calculate total height occupied by her active dots count
  const totalHeight = (count - 1) * spacing;
  const startY = y + (height - totalHeight) / 2; // Centers the dots vertically on the card

  ctxElement.save();
  ctxElement.fillStyle = color;

  for (let i = 0; i < count; i++) {
    ctxElement.beginPath();
    ctxElement.arc(x, startY + i * spacing, radius, 0, Math.PI * 2);
    ctxElement.fill();
  }

  ctxElement.restore();
}

/**
 * Clean, simple horizontal card notch divider for her Wellness Retreats.
 */
function drawHorizontalPerforation(x, y, width) {
  const ctxElement = getContext();
  if (!ctxElement) return;

  // Reads her custom retreat card perforation parameters dynamically
  const radius = CONFIG.retreatCard.perfRadius || 6;
  const spacing = CONFIG.retreatCard.perfSpacing || 18;
  const count = Math.floor(width / spacing);
  const startX = x + (width - (count - 1) * spacing) / 2; // Centers the dots horizontally

  ctxElement.save();
  ctxElement.fillStyle = CONFIG.colors.perforationSeam;

  for (let i = 0; i < count; i++) {
    ctxElement.beginPath();
    ctxElement.arc(startX + i * spacing, y, radius, 0, Math.PI * 2);
    ctxElement.fill();
  }

  ctxElement.restore();
}
