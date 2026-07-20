/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Date Parsing & Formatting Module (static/js/data/date-parser.js)
 * 
 * Interprets and formats custom date string conventions.
 * Semantic separation: '-' represents consecutive 'and'; '/' represents alternative 'or'.
 * No HTML tags allowed here.
 */

/**
 * Universal Date Parser Helper.
 * Parses any date format (comma-separated, pure numeric DD/MM/YYYY, ranges, etc.)
 * into standardized components.
 */
function parseGeneralDate(rawDateStr) {
  const monthsFull = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
  ];
  const monthsAbbr = [
    "JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
  ];
  
  const weekdaysFull = [
    "SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"
  ];
  const weekdaysAbbr = [
    "SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"
  ];

  if (rawDateStr === undefined || rawDateStr === null) {
    return { day: "00", weekday: "INVALID", month: "UNKNOWN", year: new Date().getFullYear() };
  }
  let input = String(rawDateStr).trim();
  if (!input || input === "undefined" || input === "null") {
    return { day: "00", weekday: "INVALID", month: "UNKNOWN", year: new Date().getFullYear() };
  }

  // 0. Try native JS Date parsing for ISO/RFC/Standard dates first (e.g. "2026-05-18", "May 18, 2026"),
  // but avoid pure numbers, simple DD/MM strings or lists of numbers.
  if (input.includes("-") || input.includes("/") || input.includes(",")) {
    const isNumericOnly = /^[0-9\/\-\s]+$/.test(input);
    const partsCount = input.split(/[\/\-]/).filter(Boolean).length;
    // If it's formatted like "2026-05-18" or "May 18, 2026" or similar
    if (!/^\d+$/.test(input) && !(isNumericOnly && partsCount < 3)) {
      const nativeDate = new Date(input);
      if (!isNaN(nativeDate.getTime())) {
        const day = nativeDate.getDate();
        const mIdx = nativeDate.getMonth();
        const yr = nativeDate.getFullYear();
        return {
          day: String(day).padStart(2, "0"),
          weekday: weekdaysFull[nativeDate.getDay()],
          month: monthsFull[mIdx],
          year: yr
        };
      }
    }
  }

  // 1. Separate weekday part and date/month/year part
  let explicitWeekday = "";
  let datePart = input;

  // Clean up multiple spaces
  datePart = datePart.replace(/\s+/g, " ");

  // If there is a comma, split by comma. Usually one part is weekday and the other is date.
  if (datePart.includes(",")) {
    const parts = datePart.split(",");
    const part0 = parts[0].trim();
    const part1 = parts.slice(1).join(",").trim();

    // Check if part0 is likely a weekday (contains no digits or matches weekday words)
    const isWd0 = /^[a-zA-Z\s/&–-]+$/.test(part0) && !/\d/.test(part0);
    const isWd1 = /^[a-zA-Z\s/&–-]+$/.test(part1) && !/\d/.test(part1);

    if (isWd0) {
      explicitWeekday = part0;
      datePart = part1;
    } else if (isWd1) {
      explicitWeekday = part1;
      datePart = part0;
    } else {
      if (/^[a-zA-Z]/.test(part0) && !/\d{2,}/.test(part0)) {
        explicitWeekday = part0;
        datePart = part1;
      } else {
        explicitWeekday = part1;
        datePart = part0;
      }
    }
  } else {
    // No comma. Check if it starts or ends with a weekday pattern
    const weekdayRegex = /^(?:mon|tue|wed|thu|fri|sat|sun|monday|tuesday|wednesday|thursday|friday|saturday|sunday)(?:\s*[\/&–-]\s*(?:mon|tue|wed|thu|fri|sat|sun|monday|tuesday|wednesday|thursday|friday|saturday|sunday))*/i;
    let match = datePart.match(weekdayRegex);
    if (match) {
      explicitWeekday = match[0];
      datePart = datePart.substring(match[0].length).trim();
    } else {
      const weekdayEndRegex = /(?:mon|tue|wed|thu|fri|sat|sun|monday|tuesday|wednesday|thursday|friday|saturday|sunday)(?:\s*[\/&–-]\s*(?:mon|tue|wed|thu|fri|sat|sun|monday|tuesday|wednesday|thursday|friday|saturday|sunday))*$/i;
      match = datePart.match(weekdayEndRegex);
      if (match) {
        explicitWeekday = match[0];
        datePart = datePart.substring(0, datePart.length - match[0].length).trim();
      }
    }
  }

  // Clean up any remaining leading/trailing symbols in datePart
  datePart = datePart.replace(/^[\s,;.-]+|[\s,;.-]+$/g, "").trim();

  // 2. Parse explicitWeekday to abbreviated weekday (e.g., "SAT/SUN", "SAT-SUN")
  let formattedWeekday = "";
  if (explicitWeekday) {
    const wd = explicitWeekday.toLowerCase();
    // Determine operator
    let wdOp = "";
    if (wd.includes("/")) wdOp = "/";
    else if (wd.includes("-") || wd.includes("–")) wdOp = "-";
    else if (wd.includes("&")) wdOp = "-";
    
    // Split by separator
    const wdParts = wd.split(/[\s/&–-]+/).filter(Boolean);
    const mappedParts = wdParts.map(p => {
      const idx = weekdaysFull.findIndex(w => w.toLowerCase().startsWith(p.substring(0, 3)));
      if (idx !== -1) return weekdaysAbbr[idx];
      return p.toUpperCase();
    });

    if (mappedParts.length > 1) {
      const op = wdOp || "-";
      formattedWeekday = mappedParts.join(op);
    } else if (mappedParts.length === 1) {
      const idx = weekdaysFull.findIndex(w => w.toLowerCase().startsWith(wdParts[0].substring(0, 3)));
      if (idx !== -1) {
        formattedWeekday = weekdaysFull[idx];
      } else {
        formattedWeekday = wdParts[0].toUpperCase();
      }
    }
  }

  // 3. Now let's parse datePart (which contains days, month, and possibly year)
  let dayStr = "";
  let monthStr = "";
  let yearNum = new Date().getFullYear();
  let monthIndex = -1;

  // Check if datePart contains any text (like a month name)
  const hasTextMonth = /[a-zA-Z]/.test(datePart);

  if (hasTextMonth) {
    // Extract month
    const lowerDatePart = datePart.toLowerCase();
    for (let i = 0; i < 12; i++) {
      const fullM = monthsFull[i].toLowerCase();
      const abbrM = monthsAbbr[i].toLowerCase();
      const mRegex = new RegExp(`\\b(${fullM}|${abbrM})\\b`, 'i');
      if (mRegex.test(lowerDatePart)) {
        monthIndex = i;
        monthStr = monthsFull[i];
        break;
      }
    }
    if (monthIndex === -1) {
      for (let i = 0; i < 12; i++) {
        const fullM = monthsFull[i].toLowerCase();
        const abbrM = monthsAbbr[i].toLowerCase();
        if (lowerDatePart.includes(fullM) || lowerDatePart.includes(abbrM)) {
          monthIndex = i;
          monthStr = monthsFull[i];
          break;
        }
      }
    }

    // Extract year if present
    const yearMatch = datePart.match(/\b(20\d{2})\b/);
    if (yearMatch) {
      yearNum = parseInt(yearMatch[1], 10);
      datePart = datePart.replace(yearMatch[0], "").trim();
    }

    // Remove month name from datePart
    if (monthIndex !== -1) {
      const mFull = monthsFull[monthIndex].toLowerCase();
      const mAbbr = monthsAbbr[monthIndex].toLowerCase();
      datePart = datePart.toLowerCase().replace(mFull, "").replace(mAbbr, "").trim();
    }

    // Clean remaining datePart
    datePart = datePart.replace(/^[\s,;.-]+|[\s,;.-]+$/g, "").trim();

    // Now extract numbers from datePart
    const nums = datePart.match(/\d+/g);
    if (nums && nums.length >= 2) {
      const d1 = nums[0];
      const d2 = nums[1];
      let op = "-";
      if (datePart.includes("/")) op = "/";
      else if (datePart.includes("-") || datePart.includes("–")) op = "-";
      dayStr = `${d1}${op}${d2}`;
    } else if (nums && nums.length === 1) {
      dayStr = nums[0];
    } else {
      dayStr = "01";
    }
  } else {
    // Numeric-only or mostly numeric format e.g., 18/19/05/2026, 18-19/05/2026, 14/05/2026
    const nums = datePart.match(/\d+/g);
    if (nums && nums.length >= 2) {
      let op = "-";
      if (datePart.includes("/")) op = "/";
      else if (datePart.includes("-") || datePart.includes("–")) op = "-";

      if (nums.length >= 4) {
        const d1 = nums[0];
        const d2 = nums[1];
        const m = parseInt(nums[2], 10);
        let yr = parseInt(nums[3], 10);
        if (yr < 100) yr += 2000;

        dayStr = `${d1}${op}${d2}`;
        monthIndex = m - 1;
        yearNum = yr;
      } else if (nums.length === 3) {
        const num2 = parseInt(nums[2], 10);
        if (num2 >= 100 || num2 > 31) {
          dayStr = nums[0];
          monthIndex = parseInt(nums[1], 10) - 1;
          let yr = num2;
          if (yr < 100) yr += 2000;
          yearNum = yr;
        } else {
          dayStr = `${nums[0]}${op}${nums[1]}`;
          monthIndex = parseInt(nums[2], 10) - 1;
        }
      } else if (nums.length === 2) {
        dayStr = nums[0];
        monthIndex = parseInt(nums[1], 10) - 1;
      }
    } else if (nums && nums.length === 1) {
      dayStr = nums[0];
    } else {
      dayStr = "01";
    }
  }

  // 4. Fill in missing values
  if (monthIndex !== -1 && monthIndex >= 0 && monthIndex < 12) {
    monthStr = monthsFull[monthIndex];
  } else if (!monthStr) {
    monthStr = "UNKNOWN";
  }

  // If no explicit weekday, calculate it dynamically from the parsed day
  if (!formattedWeekday && monthIndex !== -1) {
    if (dayStr.includes("–") || dayStr.includes("/") || dayStr.includes("-")) {
      const parts = dayStr.split(/[\s–/-]+/);
      const startDay = parseInt(parts[0], 10);
      const endDay = parseInt(parts[1], 10);
      
      let sep = dayStr.includes("/") ? "/" : "-";

      const d1 = new Date(yearNum, monthIndex, startDay);
      const d2 = new Date(yearNum, monthIndex, endDay);

      if (!isNaN(d1.getTime()) && !isNaN(d2.getTime())) {
        formattedWeekday = `${weekdaysAbbr[d1.getDay()]}${sep}${weekdaysAbbr[d2.getDay()]}`;
      } else {
        formattedWeekday = "SAT/SUN";
      }
    } else {
      const d = new Date(yearNum, monthIndex, parseInt(dayStr, 10));
      if (!isNaN(d.getTime())) {
        formattedWeekday = weekdaysFull[d.getDay()];
      } else {
        formattedWeekday = "INVALID";
      }
    }
  }

  return {
    day: dayStr,
    weekday: formattedWeekday,
    month: monthStr,
    year: yearNum
  };
}

/**
 * Normalizes custom date string to a sortable Date object.
 * Handles standard numeric dates, comma-separated, and textual formats.
 */
function getSortableDate(dateStr) {
  if (!dateStr) return new Date(0);
  
  try {
    const parsed = parseGeneralDate(dateStr);
    const monthsFull = [
      "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
      "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
    ];
    const mIdx = monthsFull.indexOf(parsed.month);
    const day = parseInt(parsed.day.split(/[-–/]/)[0], 10) || 1;
    return new Date(parsed.year, mIdx !== -1 ? mIdx : 0, day);
  } catch (e) {
    console.error("Error parsing sortable date: ", e);
    return new Date(0);
  }
}

/**
 * Sorts array of workshops/retreats in-place.
 * Currently configured to preserve the Google Sheet row order.
 */
function sortDataChronologically(dataArray) {
  if (!dataArray || !Array.isArray(dataArray)) return [];
  return dataArray;
}

/**
 * Converts raw weekday input into standard layout rules.
 */
function formatWeekday(rawWeekday) {
  if (rawWeekday === undefined || rawWeekday === null) return "";
  const clean = String(rawWeekday).trim().toLowerCase();
  if (clean === "undefined" || clean === "null" || !clean) return "";
  
  if (clean.includes("/")) {
    return clean.toUpperCase();
  }
  
  if (clean.includes("-") || clean.includes("&")) {
    return clean.replace(/&/g, "-").toUpperCase();
  }
  
  const expansions = {
    "mon": "MONDAY", "tue": "TUESDAY", "wed": "WEDNESDAY",
    "thu": "THURSDAY", "fri": "FRIDAY", "sat": "SATURDAY", "sun": "SUNDAY"
  };
  return expansions[clean.substring(0, 3)] || clean.toUpperCase();
}

/**
 * Parses Workshop date into styled, drawing-ready components.
 */
function parseWorkshopDate(rawDateStr) {
  const parsed = parseGeneralDate(rawDateStr);
  return {
    day: parsed.day,
    weekday: parsed.weekday,
    month: parsed.month
  };
}

/**
 * Parses Retreat date into styled, drawing-ready components.
 */
function parseRetreatDate(rawDateStr) {
  if (rawDateStr === undefined || rawDateStr === null) {
    return { day: "00", weekday: "", month: "UNKNOWN" };
  }
  const cleanStr = String(rawDateStr).trim();
  if (!cleanStr || cleanStr === "undefined" || cleanStr === "null") {
    return { day: "00", weekday: "", month: "UNKNOWN" };
  }
  
  const parsed = parseGeneralDate(rawDateStr);
  
  // Format beautifully for pure numeric date ranges or single dates on retreat cards
  const isPureDate = !/[a-zA-Z]/.test(cleanStr.replace(/[\d\s\-\–\/.,]/g, ""));
  
  if (isPureDate) {
    const dayText = `${parsed.day} ${parsed.month} ${parsed.year}`;
    return {
      day: dayText,
      weekday: "",
      month: parsed.month
    };
  } else {
    let formattedRange = cleanStr.replace(/&/g, "–").toUpperCase();
    if (formattedRange.includes("-")) {
      formattedRange = formattedRange.replace(/-/g, "–");
    }
    return {
      day: formattedRange,
      weekday: "",
      month: parsed.month
    };
  }
}
