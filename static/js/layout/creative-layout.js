function calculateCreativeStackLayout(numCards, canvasWidth, canvasHeight) {
  const cardConfig = CONFIG.creativeCard;
  const cardsGeometry = [];

  const cardHeight = canvasHeight * cardConfig.heightRatio;
  const cardWidth = canvasWidth * cardConfig.widthRatio;
  const verticalGap = canvasHeight * cardConfig.cardGapRatio;
  const gapSeam = canvasWidth * cardConfig.gapSeamRatio;

  const cardXBase = (canvasWidth - cardWidth) / 2;
  const cardX = cardXBase + (canvasWidth * cardConfig.xOffset);

  const yMin = 160; 
  const yMax = 1240;
  const availableHeight = yMax - yMin;
  const totalStackHeight = (numCards * cardHeight) + ((numCards - 1) * verticalGap);
  const startYBase = yMin + (availableHeight - totalStackHeight) / 2;

  const imageWidth = cardWidth * cardConfig.imageWidthRatio;
  const bodyX = cardX + imageWidth + gapSeam;
  const bodyWidth = cardWidth - imageWidth - gapSeam;
  
  // FIX: Proportional Left Seam Horizontal Shift
  const leftPerfXOffset = cardWidth * (cardConfig.leftPerfXOffset || 0.0);
  const actualLeftPerfX = bodyX + leftPerfXOffset;

  const dividerX = bodyX + (bodyWidth * cardConfig.dividerPositionRatio);

  for (let i = 0; i < numCards; i++) {
    const cardYBase = startYBase + i * (cardHeight + verticalGap);
    const cardY = cardYBase + (canvasHeight * cardConfig.yOffset);

    const datePaddingX = cardConfig.datePaddingX !== undefined ? cardConfig.datePaddingX : 16;

    cardsGeometry.push({
      cardIndex: i,
      frame: { x: cardX, y: cardY, w: cardWidth, h: cardHeight },
      imageBox: { x: cardX, y: cardY, w: imageWidth, h: cardHeight },
      bodyBox: { x: bodyX, y: cardY, w: bodyWidth, h: cardHeight },
      perforationLeft: { x: actualLeftPerfX, y: cardY, h: cardHeight },
      perforationRight: { x: dividerX, y: cardY, h: cardHeight },
      contentContainer: { x: bodyX + 24, y: cardY + 16, w: (dividerX - bodyX) - 48, h: cardHeight - 32 },
      dateContainer: { x: dividerX + datePaddingX, y: cardY + 16, w: (bodyX + bodyWidth - dividerX) - (2 * datePaddingX), h: cardHeight - 32 }
    });
  }
  return cardsGeometry;
}

// Register layout in global registry
LAYOUTS["stack"] = {
  calculate: calculateCreativeStackLayout
};

