/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Central Runtime State Manager (static/js/core/state.js)
 */

// Global Campaign Plugin Registry
const CAMPAIGNS = {};

// Global Canvas DOM Element and 2D Context Holders (Using 'var' to prevent redeclaration crashes)
var canvas = null;
var ctx = null;

// Global State holding active campaign data
const APP_DATA = {
  activeList: [],
  selectedItems: []
};

// Global Interactive States
const STAGE_STATE = {
  selectedElement: null,
  activeLayerName: null,
  interactionMode: "idle",
  dragStartX: 0, dragStartY: 0,
  elementStartX: 0, elementStartY: 0,
  elementStartWidth: 0, elementStartHeight: 0,
  elementStartRotation: 0,
  lastTapTime: 0,
  textHitBoxes: [] 
};

// RESTORED: Offline Mock Data Fallback
const MOCK_DATA = {
  workshops: [
    { "workshop name": "POTTERY WORKSHOP", "date": "Sat/sun ,13-14 april", "time": "11:00AM - 09:00PM", "location": "Chandigarh Club, Sec- 1, Chd", "price": "₹499", "host": "Conscious ind", "category": "Art & Craft" },
    { "workshop name": "SIP & PAINT PICNIC", "date": "Fri ,12 april", "time": "02:00PM ONWARDS", "location": "Rose Garden, Chd", "price": "₹899", "host": "Hand made by Parul", "category": "Art & Craft" },
    { "workshop name": "SUSHI MAKING WORKSHOP", "date": "Fri ,12 april", "time": "04:00PM - 06:00PM", "location": "Plateplay, Sec- 66, Mohali", "price": "₹545", "host": "Plate Play", "category": "Cooking" }
  ],
  retreats: [
    { "type of retreat": "WOMEN'S FITNESS RETREAT", "date": "06th Jun- 08th Jun", "location": "Igatpuri, Mahrashtra", "host": "Swati Sodhi", "points to include": "A results-driven wellness retreat blending fitness, recovery, nutrition, and holistic lifestyle upgrades.", "contact number": "+91 9999999999" }
  ]
};

// Global Handle size constants for hit-testing and drawing
const HANDLE_SIZE = 12;
const ROTATE_HANDLE_OFFSET = 30;

// Global Handle size constants for hit-testing and drawing
const HANDLE_SIZE = 12;
const ROTATE_HANDLE_OFFSET = 30;
