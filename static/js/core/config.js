/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Decoupled Configuration Module (static/js/core/config.js)
 * 
 * Contains all static constants, default settings, and asset mappings.
 * No HTML tags, calculations, state tracking, or drawing logic allowed here.
 */

const CONFIG = {
  // Overall Canvas Dimensions
  canvas: {
    width: 1080,
    height: 1350,
    aspectRatio: "4:5"
  },

  // Dynamic Cities Map (Initially empty, loaded dynamically from local settings.json)
  // Structure: { "UI Display Name": "Spreadsheet_Tab_Name" }
  cityMap: {},

  // Theme Colors (Customizable via UI Settings)
  colors: {
    background: "#e1cab0",        // Base tan color of the canvas
    cardBody: "#FFFFFF",          // Card container fill
    pastelPlaceholder: "#ebd9c4", // Soft fallback shade for empty image frames
    perforationSeam: "#e1cab0",   // Cuts through cards matching background
    perforationDot: "rgba(180,176,165,1)", // Grey dotted divider
    textDark: "#000000",
    textSecondary: "#64748b",
    textLight: "#FFFFFF",
    shadowColor: "#000000",       // Color picker driven
    leftPerfColor: "#e1cab0",     // Color picker driven (Left perforation seam)
    rightPerfColor: "rgba(180,176,165,1)", // Color picker driven (Right perforation dot)
    headerPillGradient: {
      left: "#31106A",
      center: "#DB2777",
      right: "#F59E0B"
    }
  },

  // Active Campaign Mode Setup
  modes: {
    active: "creative", // "creative" (workshops) or "retreat" (retreats)
  },

  // Header Pill Constants
  header: {
    width: 420,
    height: 58,
    top: 45,
    radius: 39,
    offsetX: 0,
    offsetY: 0,
    text: {
      size: 28,
      font: "Montserrat, Arial, sans-serif",
      color: "#FFFFFF"
    }
  },

  // Workshop Card Configurations ("Creative" Vertical Layout)
  // Reuses linear percentage formulas. Obsolete aspect ratio variables are completely removed.
  creativeCard: {
    xRatio: 0.0517,          // Left edge starting offset
    yRatio: 0.1281,          // First card starting offset
    heightRatio: 0.1422,     // Card height relative to canvas height (~192px)
    widthRatio: 0.90,        // Card width relative to canvas width
    cardGapRatio: 0.015,     // Gap between vertical cards
    gapSeamRatio: 0.005,     // Horizontal gap between image box and body box (~6px)
    xOffset: 0.0,            // Left/Right group shift multiplier (slider output)
    yOffset: 0.0,            // Up/Down group shift multiplier (slider output)
    imageWidthRatio: 0.22,   // Width of the left image box as a percentage of card width
    bodyRadiusRatio: 0.12,   // Corner roundness
    dividerPositionRatio: 0.80, // Dynamic date-divider horizontal percentage of body width
    headingFontSize: 24,     // Manual title size override (pixels)
    headingLetterSpacing: 0, // Manual title tracking override (pixels)
    dataFontSize: 14,        // Manual metadata/data font size override (pixels)
    iconWidth: 16,           // Independent width for metadata icons (pixels)
    iconHeight: 16,          // Independent height for metadata icons (pixels)
    iconOpacity: 1.0,        // Shared transparency slider for 4 metadata icons (0.0 to 1.0)
    logoWidth: 200,          // Independent width slider for brand logo (pixels)
    logoHeight: 30,          // Independent height slider for brand logo (pixels)
    logoOpacity: 1.0,        // Independent transparency slider for brand logo (0.0 to 1.0)
    footerFontSize: 11.5,    // Size slider for footer text (experience)
    footerOffsetX: 0,        // Horizontal offset of footer
    footerOffsetY: 0,        // Vertical offset of footer
    logoOffsetX: 0,          // Horizontal offset of logo
    logoOffsetY: 0,          // Vertical offset of logo
    metaRowGap: 16,          // Space between metadata rows
    metaColGap: 24,          // Space between metadata columns
    leftPerfRadius: 6,       // Left Perforation size (pixels)
    leftPerfSpacing: 20,     // Left Perforation spacing (pixels)
    leftPerfCount: 8,        // Left Perforation count (capped)
    rightPerfRadius: 3,      // Right Perforation size (pixels)
    rightPerfSpacing: 12,     // Right Perforation spacing (pixels)
    rightPerfCount: 11,      // Right Perforation count (capped)
    metadataLayout: "grid",   // "grid" (2x2) or "stack" (vertical single column)
    datePaddingX: 16,        // Horizontal padding of date block from right perforation and card boundary (pixels)
    dateMonthFontSize: 12,   // Month font size (pixels)
    dateDayFontSize: 38,     // Day font size (pixels)
    dateWeekdayFontSize: 11, // Weekday font size (pixels)
    dateMonthY: 12,          // Vertical position of Month relative to dateContainer
    dateDayY: 40,            // Vertical position of Day relative to dateContainer
    dateWeekdayY: 68         // Vertical position of Weekday relative to dateContainer
  },

  // Wellness Retreat Card Configurations ("Retreat" Grid Layout)
  retreatCard: {
    xRatio: 0.0517,          // Padding from sides of canvas
    yRatio: 0.14,            // First row starting offset
    gridCols: 2,             // 2-column layout
    widthRatio: 0.90,        // Card container width ratio (derived from xRatio = (1 - widthRatio)/2)
    heightRatio: 0.35,       // Height ratio
    cardGapRatio: 0.02,      // Spacing between grid elements
    gapSeamRatio: 0.005,     // Gap seam between boxes
    bodyRadiusRatio: 0.08,   // Corner roundness
    imageHeightRatio: 0.62,  // Height of top image box as a percentage of card height
    xOffset: 0.0,            // Left/Right group shift multiplier
    yOffset: 0.0,            // Up/Down group shift multiplier
    headingFontSize: 18,     // Font size for retreat title (Header)
    headingLetterSpacing: 0, // Letter spacing for retreat title
    dataFontSize: 11.5,      // Font size for description/metadata
    iconWidth: 14,           // Width for metadata icons
    iconHeight: 14,          // Height for metadata icons
    iconOpacity: 1.0,        // Opacity for metadata icons
    logoWidth: 200,          // Width slider for brand logo
    logoHeight: 30,          // Height slider for brand logo
    logoOpacity: 1.0,        // Opacity slider for brand logo
    footerFontSize: 11.5,    // Size slider for footer text
    metaRowGap: 18,          // Space between metadata rows
    metaColGap: 24,          // Space between metadata columns
    datePaddingX: 16,        // Horizontal padding of date block
    dateMonthFontSize: 12,   // Month font size
    dateDayFontSize: 38,     // Day font size
    dateWeekdayFontSize: 11, // Weekday font size
    dateMonthY: 12,          // Month Y-Offset
    dateDayY: 40,            // Day Y-Offset
    dateWeekdayY: 68,        // Weekday Y-Offset
    perfRadius: 6,           // Retreat perforation size (pixels)
    perfSpacing: 18,         // Retreat perforation spacing (pixels)
    footerOffsetX: 0,        // Horizontal offset of footer
    footerOffsetY: 0,        // Vertical offset of footer
    logoOffsetX: 0,          // Horizontal offset of logo
    logoOffsetY: 0           // Vertical offset of logo
  },

  // Assets defaults (Dynamic URLs are resolved locally)
  assets: {
    googleSheetsUrl: "",     // Placed in Settings
    retreatSheetsUrl: "",    // Placed in Settings (Dual sheets)
    retreatTabName: "tabular_retreats", // Placed in Settings (Custom Retreat tab name)
    brandLogoUrl: "",        // Auto-discovered base64 brand logo
    bridgeShadowUrl: "",     // Auto-discovered custom bridge shadow PNG
    icons: {
      clock: "",             // Clock icon for Time (Url)
      user: "",              // User icon for Host (Url)
      price: "",             // Price tag icon (Url)
      pin: "",               // Map pin icon for Location (Url)
      calendar: ""           // Calendar icon for Retreat Dates (Url)
    }
  },

  // Default Typography Styles
  typography: {
    header: "Montserrat, Arial, sans-serif",
    workshopTitle: "Inter, Arial, sans-serif",
    retreatTitle: "Playfair Display, Georgia, serif",
    metadata: "Inter, Arial, sans-serif",
    description: "Inter, Arial, sans-serif",
    dateDay: "Montserrat, Arial, sans-serif",
    dateMeta: "Inter, Arial, sans-serif",
    footer: "Montserrat, Arial, sans-serif"
  },

  // Default Active Interactive Layers State (Serialized and Saved in local slots)
  layers: {
    bgAssets: [], // Elements placed on background (Layer A)
    fgAssets: []  // Elements placed on top foreground (Layer C)
  },

  // Configurable Generic Card Shadow parameters
  genericShadow: {
    widthRatio: 1.0,
    heightRatio: 1.0,
    xOffset: 0,
    yOffset: 8,
    blur: 15,
    opacity: 0.15
  }
};

// ==========================================================================
// ROBUST FIELD GETTERS (FOR FUZZY COLUMN HEADERS FROM GOOGLE SHEETS)
// ==========================================================================

function getRetreatTitle(item) {
  if (!item) return "";
  const possibleKeys = [
    "type of retreat",
    "type of retreats",
    "retreat name",
    "retreat type",
    "name of retreat",
    "name",
    "title",
    "retreat",
    "activity"
  ];
  for (const key of possibleKeys) {
    if (item[key] !== undefined && item[key] !== null && String(item[key]).trim() !== "") return String(item[key]).trim();
  }
  // Case-insensitive/fuzzy search in actual keys
  const keys = Object.keys(item);
  for (const k of keys) {
    const lower = k.toLowerCase().trim();
    if (lower.includes("retreat") && !lower.includes("date") && !lower.includes("location") && !lower.includes("host") && !lower.includes("point")) {
      return String(item[k]).trim();
    }
  }
  return "";
}

function getRetreatDescription(item) {
  if (!item) return "";
  const possibleKeys = [
    "points to include",
    "points",
    "description",
    "details",
    "about",
    "summary",
    "points_to_include"
  ];
  for (const key of possibleKeys) {
    if (item[key] !== undefined && item[key] !== null && String(item[key]).trim() !== "") return String(item[key]).trim();
  }
  return "";
}

function getWorkshopName(item) {
  if (!item) return "";
  const possibleKeys = ["workshop name", "workshop_name", "name", "title", "workshop"];
  for (const key of possibleKeys) {
    if (item[key] !== undefined && item[key] !== null && String(item[key]).trim() !== "") return String(item[key]).trim();
  }
  return "";
}

function getEventTime(item) {
  if (!item) return "";
  const possibleKeys = ["time", "timings", "duration", "hours"];
  for (const key of possibleKeys) {
    if (item[key] !== undefined && item[key] !== null && String(item[key]).trim() !== "") return String(item[key]).trim();
  }
  return "";
}

function getEventPrice(item) {
  if (!item) return "";
  const possibleKeys = ["price", "cost", "fee", "amount", "ticket price"];
  for (const key of possibleKeys) {
    if (item[key] !== undefined && item[key] !== null && String(item[key]).trim() !== "") return String(item[key]).trim();
  }
  return "";
}

function getEventLocation(item) {
  if (!item) return "";
  const possibleKeys = ["location", "venue", "address", "place"];
  for (const key of possibleKeys) {
    if (item[key] !== undefined && item[key] !== null && String(item[key]).trim() !== "") return String(item[key]).trim();
  }
  return "";
}

function getEventHost(item) {
  if (!item) return "";
  const possibleKeys = ["host", "organiser", "organizer", "by", "conducted by"];
  for (const key of possibleKeys) {
    if (item[key] !== undefined && item[key] !== null && String(item[key]).trim() !== "") return String(item[key]).trim();
  }
  return "";
}

function isExportingTextHidden() {
  return typeof STAGE_STATE !== 'undefined' && STAGE_STATE && STAGE_STATE.isExportingForPPTX;
}
