/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Creative Stack Geometry Calculator (static/js/layout/creative-layout.js)
 * 
 * Computes exact coordinate bounding boxes for 2 to 5 stacked workshop cards.
 * Completely aspect-ratio-free, using linear percentage scaling.
 * No HTML tags allowed here.
 */

function calculateCreativeStackLayout(numCards, canvasWidth, canvasHeight) {
  const cardConfig = CONFIG.creativeCard;
  const cardsGeometry = [];

  // 1. Calculate absolute card dimensions using her ratio sliders
  const cardHeight = canvasHeight * cardConfig.heightRatio;
  const cardWidth = canvasWidth * cardConfig.widthRatio;
  const verticalGap = canvasHeight * cardConfig.cardGapRatio;
  const gapSeam = canvasWidth * cardConfig.gapSeamRatio;

  // 2. Base horizontal Centering + Joysticked left/right shift offset
  const cardXBase = (canvasWidth - cardWidth) / 2;
  const cardX = cardXBase + (canvasWidth * cardConfig.xOffset);

  // 3. Base vertical Centering boundaries
  const yMin = 160;  // Starts below the Header Pill
  const yMax = 1240; // Ends above the Brand Logo Footer
  const availableHeight = yMax - yMin;

  // Calculate total vertical space occupied by cards and gaps
  const totalStackHeight = (numCards * cardHeight) + ((numCards - 1) * verticalGap);
  const startYBase = yMin + (availableHeight - totalStackHeight) / 2;

  // 4. Pure, Linear, Aspect-Ratio-Free Segmentation (Linear Percentages Only)
  const imageWidth = cardWidth * cardConfig.imageWidthRatio;
  const bodyX = cardX + imageWidth + gapSeam;
  const bodyWidth = cardWidth - imageWidth - gapSeam;

  // Date Divider position (horizontal percentage of body width)
  const dividerX = bodyX + (bodyWidth * cardConfig.dividerPositionRatio);

  // Generate coordinate maps for each vertical card index
  for (let i = 0; i < numCards; i++) {
    const cardYBase = startYBase + i * (cardHeight + verticalGap);
    const cardY = cardYBase + (canvasHeight * cardConfig.yOffset); // Apply up/down joystick shift

    cardsGeometry.push({
      cardIndex: i,
      // Global Card Frame Bounds
      frame: { x: cardX, y: cardY, w: cardWidth, h: cardHeight },
      
      // Left Image Rounded Box Bounds (Height matches cardHeight, width is linear cardWidth percentage)
      imageBox: { x: cardX, y: cardY, w: imageWidth, h: cardHeight },
      
      // Right Body Rounded Box Bounds
      bodyBox: { x: bodyX, y: cardY, w: bodyWidth, h: cardHeight },
      
      // Vertical Perforation notches/divider bounds (Punched exactly at the seams)
      perforationLeft: { x: bodyX, y: cardY, h: cardHeight },
      perforationRight: { x: dividerX, y: cardY, h: cardHeight },
      
      // Inside Content Box Bounds (left of date divider)
      contentContainer: {
        x: bodyX + 24, // Inner text padding
        y: cardY + 16,
        w: (dividerX - bodyX) - 48,
        h: cardHeight - 32
      },
      
      // Inside Date Box Bounds (right of date divider)
      dateContainer: {
        x: dividerX + 16,
        y: cardY + 16,
        w: (bodyX + bodyWidth - dividerX) - 32,
        h: cardHeight - 32
      }
    });
  }

  return cardsGeometry;
}
