/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Wellness Retreat Grid Geometry Calculator (static/js/layout/retreat-layout.js)
 * 
 * Computes exact coordinate bounding boxes for 3 or 4 grid-arranged retreat cards.
 * Completely aspect-ratio-free, using linear percentage scaling.
 * No HTML tags allowed here.
 */

function calculateRetreatGridLayout(numCards, canvasWidth, canvasHeight) {
  const cardConfig = CONFIG.retreatCard;
  const cardsGeometry = [];

  // Define vertical drawing bounds below the header and above the footer
  const yMin = 180;  // Starts below the Wellness Header
  const yMax = 1220; // Ends above the Footer Logo
  const availableHeight = yMax - yMin;

  // Horizontal Grid Padding Boundaries
  const xPad = canvasWidth * cardConfig.xRatio;
  const gridWidth = canvasWidth - (2 * xPad);

  // Grid Spacing Gaps (Horizontal and Vertical)
  const colGap = canvasWidth * cardConfig.cardGapRatio; // ~21px
  const rowGap = canvasHeight * cardConfig.cardGapRatio; // ~27px

  // Math for 2-column card widths and heights
  const cardWidth = (gridWidth - colGap) / 2;
  const cardHeight = (availableHeight - rowGap) / 2;

  // Position Coordinates for each of the 4 potential Grid Slots
  const slots = [
    { x: xPad, y: yMin },                                           // Row 0, Col 0 (Top Left)
    { x: xPad + cardWidth + colGap, y: yMin },                      // Row 0, Col 1 (Top Right)
    { x: xPad, y: yMin + cardHeight + rowGap },                     // Row 1, Col 0 (Bottom Left)
    { x: xPad + cardWidth + colGap, y: yMin + cardHeight + rowGap } // Row 1, Col 1 (Bottom Right)
  ];

  // Structural sub-proportions within each vertical Retreat Card:
  // 1. Top Image Box (takes up 62% of card height)
  // 2. Horizontal perforation separator (drawn at 62% boundary)
  // 3. Bottom Content Box (remaining 38%)
  const imageHeight = cardHeight * 0.62;
  const contentHeight = cardHeight - imageHeight;
  const contentYOffset = imageHeight;

  for (let i = 0; i < numCards; i++) {
    let slotX = slots[i].x;
    let slotY = slots[i].y;

    // RULE FOR 3-CARD GRID: Centering the 3rd card on Row 1 (Image 5 Behavior)
    if (numCards === 3 && i === 2) {
      slotX = xPad + (gridWidth - cardWidth) / 2;
    }

    cardsGeometry.push({
      cardIndex: i,
      // Global Grid Card Frame Bounds
      frame: { x: slotX, y: slotY, w: cardWidth, h: cardHeight },
      
      // Top Image Rounded Box Bounds
      imageBox: { x: slotX, y: slotY, w: cardWidth, h: imageHeight },
      
      // Horizontal Perforation Divider bounds (punches holes horizontally)
      perforationDivider: { x: slotX, y: slotY + imageHeight, w: cardWidth },
      
      // Bottom content card details bounds
      contentContainer: {
        x: slotX + 16, // Inner padding
        y: slotY + contentYOffset + 12,
        w: cardWidth - 32,
        h: contentHeight - 24
      }
    });
  }

  return cardsGeometry;
}
