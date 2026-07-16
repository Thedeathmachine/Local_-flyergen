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
    text: {
      size: 28,
      font: "Montserrat, Arial, sans-serif",
      color: "#FFFFFF"
    }
  },

  // Workshop Card Configurations ("Creative" Vertical Layout)
  // Reuses her linear percentage formulas. Obsolete aspect ratio variables are completely removed.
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
    iconSize: 16,            // Shared size slider for 4 metadata icons (pixels)
    iconOpacity: 1.0,        // Shared transparency slider for 4 metadata icons (0.0 to 1.0)
    logoSize: 200,           // Independent size slider for brand logo (pixels)
    logoOpacity: 1.0,        // Independent transparency slider for brand logo (0.0 to 1.0)
    leftPerfRadius: 6,       // Left Perforation size (pixels)
    leftPerfSpacing: 20,     // Left Perforation spacing (pixels)
    leftPerfCount: 8,        // Left Perforation count (capped)
    rightPerfRadius: 3,      // Right Perforation size (pixels)
    rightPerfSpacing: 12,     // Right Perforation spacing (pixels)
    rightPerfCount: 11,      // Right Perforation count (capped)
    metadataLayout: "grid"   // "grid" (2x2) or "stack" (vertical single column)
  },

  // Wellness Retreat Card Configurations ("Retreat" Grid Layout)
  retreatCard: {
    xRatio: 0.0517,          // Padding from sides of canvas
    yRatio: 0.14,            // First row starting offset
    gridCols: 2,             // 2-column layout
    cardGapRatio: 0.02,      // Spacing between grid elements
    bodyRadiusRatio: 0.08,   // Corner roundness
    perfRadius: 6,           // Retreat perforation size (pixels)
    perfSpacing: 18          // Retreat perforation spacing (pixels)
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
  }
};
