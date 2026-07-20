/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Client-Side Google Sheets Scraper & CSV Parser (static/js/data/sheets-client.js)
 * 
 * Performs unauthenticated Google Sheets fetching over Gviz, parses CSV natively,
 * and automatically filters out trailing blank spreadsheet rows.
 * No HTML tags allowed here.
 */

/**
 * Extracts the raw Spreadsheet ID from a standard Google Sheets share link.
 */
function extractSpreadsheetId(url) {
  const matches = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
  return matches ? matches[1] : null;
}

/**
 * Native, lightweight CSV Parser.
 * Correctly processes escaped quotes, line breaks, and commas inside quoted strings.
 */
function parseRawCSVData(csvText) {
  const lines = [];
  let row = [""];
  lines.push(row);
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const c = csvText[i];
    const next = csvText[i + 1];
    
    if (c === '"') {
      if (inQuotes && next === '"') {
        row[row.length - 1] += '"';
        i++; // skip next escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      row.push("");
    } else if ((c === '\r' || c === '\n') && !inQuotes) {
      if (c === '\r' && next === '\n') {
        i++;
      }
      row = [""];
      lines.push(row);
    } else {
      row[row.length - 1] += c;
    }
  }
  
  // Filter out completely blank unparsed rows
  const parsed = lines.filter(r => r.length > 1 || r[0] !== "");
  if (parsed.length <= 1) return [];
  
  const headers = parsed[0].map(h => h.replace(/^\uFEFF/, "").toLowerCase().trim());
  const rows = [];
  
  for (let i = 1; i < parsed.length; i++) {
    const rowObj = {};
    let hasData = false;
    
    for (let j = 0; j < headers.length; j++) {
      const val = parsed[i][j] !== undefined ? parsed[i][j].trim() : "";
      rowObj[headers[j]] = val;
      
      // Dynamic Blank-Row filter:
      // Excludes checking helper indices like 'S. No' or 'Date Posted'. If all 
      // other fields in the row are empty, hasData remains false and we drop the row.
      if (val !== "" && headers[j] !== "s. no" && headers[j] !== "s.no" && headers[j] !== "date posted" && headers[j] !== "date_posted") {
        hasData = true;
      }
    }
    
    if (hasData) {
      rows.push(rowObj);
    }
  }

  return rows;
}

/**
 * Core Scraper Entry. Loads sheet data using the Node.js Express backend proxy or falling back to a direct Gviz fetch.
 */
function fetchCampaignData(mode, tabName, callback, bypassCache = false) {
  // First attempt local backend if available (bypasses browser CORS completely)
  const useExpressBackend = true;
  
  if (useExpressBackend) {
    let endpoint = `/api/sheets/fetch?sheet=${tabName}&mode=${mode}`;
    if (bypassCache) {
      endpoint += "&bypass_cache=true";
    }
    fetch(endpoint)
      .then(response => {
        // If the backend returns an error, fallback immediately to direct browser Gviz fetch
        if (!response.ok) throw new Error("Express backend proxy sheet request failed.");
        return response.json();
      })
      .then(data => {
        APP_DATA.activeList = sortDataChronologically(data);
        callback(APP_DATA.activeList);
      })
      .catch(error => {
        console.warn("Backend direct fetch failed, triggering local Gviz fetch: ", error);
        fallbackGvizFetch(mode, tabName, callback);
      });
  } else {
    fallbackGvizFetch(mode, tabName, callback);
  }
}

/**
 * Fallback direct Google GViz endpoint fetch when running standalone without the backend proxy.
 * Returns null if the sheet cannot be found or read (triggers the Index UI mock defaults).
 */
function fallbackGvizFetch(mode, tabName, callback) {
  const sheetUrl = (mode === "retreat") ? CONFIG.assets.retreatSheetsUrl : CONFIG.assets.googleSheetsUrl;
  const sheetId = sheetUrl ? extractSpreadsheetId(sheetUrl) : null;
  const targetTab = (mode === "retreat") ? (CONFIG.assets.retreatTabName || "tabular_retreats") : tabName;
  
  if (sheetId) {
    const exportEndpoint = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=${targetTab}`;
    
    fetch(exportEndpoint)
      .then(response => {
        if (!response.ok) throw new Error("Gviz sheet request failed.");
        return response.text();
      })
      .then(csvText => {
        const parsedRows = parseRawCSVData(csvText);
        APP_DATA.activeList = sortDataChronologically(parsedRows);
        callback(APP_DATA.activeList);
      })
      .catch(error => {
        console.error("Gviz direct fetch failed, loading local mock fallback: ", error);
        callback(null); // Triggers mock data fallback in Index UI controller
      });
  } else {
    // Offline mode: Load static mocks instantly
    console.warn("No Google Sheets URL configured. Loading mock data.");
    callback(null);
  }
}
