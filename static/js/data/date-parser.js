/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Date Parsing & Formatting Module (static/js/data/date-parser.js)
 * 
 * Interprets and formats her custom date string conventions.
 * Semantic separation: '-' represents consecutive 'and'; '/' represents alternative 'or'.
 * No HTML tags allowed here.
 */

/**
 * Normalizes her custom date string to a sortable Date object.
 * Handles both "Sat/sun ,13-14 april" and "01st May- 05th May" syntaxes.
 */
function getSortableDate(dateStr) {
  if (!dateStr) return new Date(0);
  
  try {
    const dateString = String(dateStr);
    const lowerStr = dateString.toLowerCase();
    
    let dayPart = "";
    let monthPart = "";
    
    // 1. Parse Workshop format (contains comma, e.g., "Sat/sun ,13-14 april")
    if (lowerStr.includes(",")) {
      const parts = lowerStr.split(",");
      const dateSegment = parts[1].trim(); // "13-14 april"
      const segments = dateSegment.split(/\s+/);
      dayPart = segments[0]; // "13-14"
      monthPart = segments[1]; // "april"
    } 
    // 2. Parse Retreat format (contains range but no comma, e.g., "01st may- 05th may")
    else {
      const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
      let foundMonth = "jan";
      for (let m of months) {
        if (lowerStr.includes(m)) {
          foundMonth = m;
          break;
        }
      }
      monthPart = foundMonth;
      
      const matches = lowerStr.match(/\d+/);
      dayPart = matches ? matches[0] : "1";
    }
    
    const startDay = parseInt(dayPart.split(/[-–&/]/)[0], 10) || 1;
    
    const monthMap = {
      jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
      jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
    };
    const monthIndex = monthMap[monthPart.substring(0, 3)] || 0;
    
    const year = new Date().getFullYear();
    return new Date(year, monthIndex, startDay);
  } catch (e) {
    console.error("Error parsing sortable date: ", e);
    return new Date(0);
  }
}

/**
 * Sorts array of workshops/retreats in-place.
 * Currently configured to preserve her Google Sheet row order, as she requested.
 */
function sortDataChronologically(dataArray) {
  if (!dataArray || !Array.isArray(dataArray)) return [];
  
  // Rule Change: We keep her exact row order as it is written in her Google Sheet tab!
  return dataArray;
}

/**
 * Converts her raw weekday input into her strict layout rules:
 * - Single-day expands (e.g. "Sat" -> "SATURDAY")
 * - Multi-day alternative uses slash (e.g. "Sat/sun" -> "SAT/SUN")
 * - Multi-day range uses hyphen (e.g. "Sat-sun" -> "SAT-SUN")
 */
function formatWeekday(rawWeekday) {
  const clean = String(rawWeekday).trim().toLowerCase();
  
  // Rule for Multi-Day alternatives (uses slash)
  if (clean.includes("/")) {
    return clean.toUpperCase();
  }
  
  // Rule for Multi-Day consecutive ranges (uses hyphen)
  if (clean.includes("-") || clean.includes("&")) {
    return clean.replace(/&/g, "-").toUpperCase();
  }
  
  // Rule for Single-Day events: Expand abbreviations
  const expansions = {
    "mon": "MONDAY", "tue": "TUESDAY", "wed": "WEDNESDAY",
    "thu": "THURSDAY", "fri": "FRIDAY", "sat": "SATURDAY", "sun": "SUNDAY"
  };
  return expansions[clean.substring(0, 3)] || clean.toUpperCase();
}

/**
 * Parses Workshop date "Sat/sun ,13-14 april" into styled, drawing-ready components.
 */
function parseWorkshopDate(rawDateStr) {
  const cleanStr = String(rawDateStr);
  if (!cleanStr || !cleanStr.includes(",")) {
    return { day: "00", weekday: "INVALID", month: "UNKNOWN" };
  }
  
  const parts = cleanStr.split(",");
  const rawWeekday = parts[0];
  const dateSegment = parts[1].trim(); // "13-14 april"
  const segments = dateSegment.split(/\s+/);
  
  const rawDay = segments[0]; 
  const rawMonth = segments[1] || ""; 
  
  // Semantic date range formatting:
  // - If her day contains a slash, we preserve it as an alternative "or" choice (e.g., "11/12")
  // - If her day contains a hyphen, we clean it with a professional en-dash "–" range (e.g., "13–14")
  let formattedDay = rawDay.toUpperCase();
  if (formattedDay.includes("-")) {
    formattedDay = formattedDay.replace(/-/g, "–");
  }
  
  return {
    day: formattedDay,
    weekday: formatWeekday(rawWeekday),
    month: rawMonth.toUpperCase()
  };
}

/**
 * Parses Retreat date "01st May- 05th May" into styled, drawing-ready components.
 */
function parseRetreatDate(rawDateStr) {
  const cleanStr = String(rawDateStr);
  if (!cleanStr) {
    return { day: "00", weekday: "", month: "UNKNOWN" };
  }
  
  const upperClean = cleanStr.replace(/&/g, "–").toUpperCase();
  let formattedRange = upperClean;
  
  // Standardize hyphens to en-dashes for ranges
  if (formattedRange.includes("-")) {
    formattedRange = formattedRange.replace(/-/g, "–");
  }
  
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  let foundMonth = "RETREAT";
  for (let m of months) {
    if (upperClean.includes(m)) {
      foundMonth = m;
      break;
    }
  }
  
  return {
    day: upperClean, // Keeps full range string for display
    weekday: "",   // Retreat cards do not display separate standalone weekdays
    month: foundMonth
  };
}
