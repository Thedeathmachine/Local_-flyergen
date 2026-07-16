/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Central Runtime State Manager (static/js/core/state.js)
 * 
 * Houses the global memory objects, interactive variables, and campaign registries.
 * Decoupled from layouts, renderers, and database engines.
 * No HTML tags allowed here.
 */

// Global Campaign Plugin Registry
// Holds her dynamic campaign configurations and future plugins (e.g. single-flyer, auto-reply)
const CAMPAIGNS = {};

// Global Canvas DOM Element and 2D Context Holders
// Initialized dynamically by prepareCanvas() on page load
let canvas;
let ctx;

// Global State holding active campaign data
const APP_DATA = {
  activeList: [],     // Sorted array of current workshops/retreats (from Google Sheets or Mock fallback)
  selectedItems: []   // Array of items checked by the user on Layer 1 (Order of click is preserved)
};

// Global Interactive States (Canvas drag, scale, rotate, selection, and double-tap hitboxes)
const STAGE_STATE = {
  selectedElement: null,   // Active decorative PNG element being manipulated
  activeLayerName: null,   // "bgAssets" (Layer A) or "fgAssets" (Layer C)
  interactionMode: "idle",  // Pointer states: "idle", "dragging", "resizing", "rotating"
  
  // Drag-and-Transform Starting Coordinates State
  dragStartX: 0,
  dragStartY: 0,
  elementStartX: 0,
  elementStartY: 0,
  elementStartWidth: 0,
  elementStartHeight: 0,
  elementStartRotation: 0,
  
  // Double-Tap / Double-Click Gesture State (For mobile keyboard safety)
  lastTapTime: 0,
  
  // Active Text Bounding Boxes (Populated dynamically on render for inline edit hit-testing)
  textHitBoxes: [] 
};
