import express from "express";
import path from "path";
import fs from "fs";
import multer from "multer";

const app = express();
const PORT = 3000;

// Parse incoming request JSON bodies
app.use(express.json());

// System local paths
const SETTINGS_FILE = "settings.json";
const DECORATIONS_DIR = path.join("static", "assets", "decorations");
const BRAND_DIR = path.join("static", "assets", "brand");

// Ensure local asset directories exist on boot
fs.mkdirSync(DECORATIONS_DIR, { recursive: true });
fs.mkdirSync(BRAND_DIR, { recursive: true });

// ==========================================================================
// LOCAL DATABASE PERSISTENCE SERVICES (JSON)
// ==========================================================================

function load_settings_data(): any {
  if (!fs.existsSync(SETTINGS_FILE)) {
    const default_settings = {
      googleSheetsUrl: "",
      retreatSheetsUrl: "",
      retreatTabName: "tabular_retreats",
      cityMap: {
        Bangalore: "tabular_bangalore",
        Tricity: "tabular_chandigarh",
        Delhi: "tabular_delhi"
      },
      templates: {}
    };
    save_settings_data(default_settings);
    return default_settings;
  }

  try {
    const data = fs.readFileSync(SETTINGS_FILE, "utf-8");
    return JSON.parse(data);
  } catch (e) {
    return {};
  }
}

function save_settings_data(data: any): boolean {
  try {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(data, null, 4), "utf-8");
    return true;
  } catch (e) {
    return false;
  }
}

// ==========================================================================
// MULTER FILE UPLOAD CONFIGURATION
// ==========================================================================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, DECORATIONS_DIR);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.originalname.toLowerCase().endsWith(".png")) {
      cb(null, true);
    } else {
      cb(new Error("Only PNG files are allowed."));
    }
  }
});

// ==========================================================================
// ROUTING & STATIC ASSETS
// ==========================================================================

app.use("/static", express.static(path.join(process.cwd(), "static")));

app.get("/", (req, res) => {
  res.sendFile(path.join(process.cwd(), "templates", "index.html"));
});

// ==========================================================================
// CONFIG & TEMPLATE SLOTS ENDPOINTS
// ==========================================================================

app.get("/api/config/load", (req, res) => {
  const settings = load_settings_data();
  res.json({
    googleSheetsUrl: settings.googleSheetsUrl || "",
    retreatSheetsUrl: settings.retreatSheetsUrl || "",
    retreatTabName: settings.retreatTabName || "tabular_retreats",
    cityMap: settings.cityMap || {}
  });
});

app.post("/api/config/save", (req, res) => {
  const payload = req.body || {};
  const settings = load_settings_data();

  settings.googleSheetsUrl = payload.googleSheetsUrl ?? "";
  settings.retreatSheetsUrl = payload.retreatSheetsUrl ?? "";
  settings.retreatTabName = payload.retreatTabName ?? "tabular_retreats";
  settings.cityMap = payload.cityMap ?? {};

  save_settings_data(settings);
  res.json({ success: true, message: "System configurations saved locally." });
});

app.post("/api/templates/save", (req, res) => {
  const payload = req.body || {};
  const { name, mode, config } = payload;

  if (!name || !mode || !config) {
    return res.status(400).json({ success: false, error: "Missing template parameters." });
  }

  const settings = load_settings_data();
  if (!settings.templates) {
    settings.templates = {};
  }

  const key = `${mode}_${name}`;
  settings.templates[key] = {
    name,
    mode,
    config
  };

  save_settings_data(settings);
  res.json({ success: true, message: `Template '${name}' saved successfully!` });
});

app.get("/api/templates/load", (req, res) => {
  const settings = load_settings_data();
  const templates_dict = settings.templates || {};
  res.json(Object.values(templates_dict));
});

app.post("/api/templates/delete", (req, res) => {
  const payload = req.body || {};
  const { name, mode } = payload;

  const settings = load_settings_data();
  const key = `${mode}_${name}`;

  if (settings.templates && settings.templates[key]) {
    delete settings.templates[key];
    save_settings_data(settings);
    res.json({ success: true, message: "Template deleted." });
  } else {
    res.status(404).json({ success: false, error: "Template not found." });
  }
});

// ==========================================================================
// DECORATIONS, BRAND-ASSETS, AUTOSAVE ENDPOINTS
// ==========================================================================

app.get("/api/decorations/list", (req, res) => {
  const decorations: Array<{ name: string; url: string }> = [];
  if (fs.existsSync(DECORATIONS_DIR)) {
    const files = fs.readdirSync(DECORATIONS_DIR);
    for (const file of files) {
      const ext = path.extname(file).toLowerCase();
      if ([".png", ".svg", ".jpg", ".jpeg"].includes(ext)) {
        decorations.push({
          name: file,
          url: `/static/assets/decorations/${file}`
        });
      }
    }
  }
  res.json(decorations);
});

app.get("/api/brand-assets/list", (req, res) => {
  const brandAssets: Array<{ name: string; url: string }> = [];
  if (fs.existsSync(BRAND_DIR)) {
    const files = fs.readdirSync(BRAND_DIR);
    for (const file of files) {
      const ext = path.extname(file).toLowerCase();
      if ([".png", ".svg", ".jpg", ".jpeg"].includes(ext)) {
        brandAssets.push({
          name: file,
          url: `/static/assets/brand/${file}`
        });
      }
    }
  }
  res.json(brandAssets);
});

app.post("/api/decorations/delete", (req, res) => {
  const { name, filename } = req.body || {};
  const targetName = name || filename;
  if (!targetName) {
    return res.status(400).json({ success: false, error: "Missing file name." });
  }
  const filePath = path.join(DECORATIONS_DIR, path.basename(targetName));
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return res.json({ success: true, message: "Decoration file deleted." });
    } else {
      return res.status(404).json({ success: false, error: "File not found." });
    }
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/brand-assets/delete", (req, res) => {
  const { name, filename } = req.body || {};
  const targetName = name || filename;
  if (!targetName) {
    return res.status(400).json({ success: false, error: "Missing file name." });
  }
  const filePath = path.join(BRAND_DIR, path.basename(targetName));
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return res.json({ success: true, message: "Brand asset file deleted." });
    } else {
      return res.status(404).json({ success: false, error: "File not found." });
    }
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/config/autosave", (req, res) => {
  const payload = req.body || {};
  const settings = load_settings_data();
  settings.lastConfig = payload.config || {};
  save_settings_data(settings);
  res.json({ success: true });
});

app.get("/api/config/autoload", (req, res) => {
  const settings = load_settings_data();
  res.json({ config: settings.lastConfig || null });
});

// ==========================================================================
// AUTO-DISCOVERY & DECORATIVE ASSET ENDPOINTS
// ==========================================================================

app.get("/api/assets/load", (req, res) => {
  const brand_icons: Record<string, string> = { clock: "", user: "", price: "", pin: "", calendar: "" };

  if (fs.existsSync(BRAND_DIR)) {
    const files = fs.readdirSync(BRAND_DIR);
    for (const file of files) {
      if (file.toLowerCase().endsWith(".png")) {
        const name = file.toLowerCase();
        const url = `/static/assets/brand/${file}`;
        if (name.includes("clock")) brand_icons["clock"] = url;
        else if (name.includes("user")) brand_icons["user"] = url;
        else if (name.includes("price") || name.includes("tag")) brand_icons["price"] = url;
        else if (name.includes("pin") || name.includes("map")) brand_icons["pin"] = url;
        else if (name.includes("calendar")) brand_icons["calendar"] = url;
      }
    }
  }

  let brand_logo = "";
  if (fs.existsSync(BRAND_DIR)) {
    const files = fs.readdirSync(BRAND_DIR);
    for (const file of files) {
      if (file.toLowerCase().endsWith(".png") && file.toLowerCase().includes("logo")) {
        brand_logo = `/static/assets/brand/${file}`;
        break;
      }
    }
  }

  const decorations: Array<{ name: string; url: string }> = [];
  if (fs.existsSync(DECORATIONS_DIR)) {
    const files = fs.readdirSync(DECORATIONS_DIR);
    for (const file of files) {
      if (file.toLowerCase().endsWith(".png")) {
        decorations.push({
          name: file,
          url: `/static/assets/decorations/${file}`
        });
      }
    }
  }

  res.json({
    discovered: {
      icons: brand_icons,
      brandLogo: brand_logo
    },
    decorations: decorations
  });
});

app.post("/api/assets/upload", (req, res) => {
  upload.single("file")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, error: "No file uploaded." });
    }
    res.json({
      success: true,
      name: req.file.originalname,
      url: `/static/assets/decorations/${req.file.originalname}`
    });
  });
});

// Dedicated Brand Asset direct upload multer instance (writes directly to static/assets/brand)
const brand_storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, BRAND_DIR);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});
const brand_upload = multer({
  storage: brand_storage,
  fileFilter: (req, file, cb) => {
    const orig = file.originalname.toLowerCase();
    if (orig.endsWith(".png") || orig.endsWith(".svg") || orig.endsWith(".jpg") || orig.endsWith(".jpeg")) {
      cb(null, true);
    } else {
      cb(new Error("Only images (PNG/SVG/JPG) are allowed for brand assets."));
    }
  }
});

app.post("/api/brand-assets/upload", brand_upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: "No file uploaded." });
  }
  res.json({
    success: true,
    name: req.file.originalname,
    url: `/static/assets/brand/${req.file.originalname}`
  });
});

// ==========================================================================
// UNAUTHENTICATED GOOGLE SHEETS PARSER (BYPASSES CORS)
// ==========================================================================

function parseCSV(csvText: string): string[][] {
  const lines = csvText.split(/\r?\n/);
  const rows: string[][] = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    const row: string[] = [];
    let inQuotes = false;
    let cell = "";
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cell += '"';
          i++; // skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === "," && !inQuotes) {
        row.push(cell);
        cell = "";
      } else {
        cell += char;
      }
    }
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

const gid_cache: Record<string, Record<string, string>> = {};

app.get("/api/sheets/fetch", async (req, res) => {
  const tab_name = req.query.sheet as string;
  const mode = req.query.mode as string;
  const settings = load_settings_data();

  let sheet_url = "";
  let target_tab = "";

  if (mode === "retreat") {
    sheet_url = settings.retreatSheetsUrl || "";
    target_tab = settings.retreatTabName || "tabular_retreats";
  } else {
    sheet_url = settings.googleSheetsUrl || "";
    target_tab = tab_name;
  }

  if (!sheet_url || !target_tab) {
    return res.status(400).json({ error: "Google Sheet URL or Tab Name is not configured." });
  }

  let spreadsheet_id = "";
  try {
    const matches = sheet_url.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (!matches) {
      return res.status(400).json({ error: "Invalid Google Sheets URL format." });
    }
    spreadsheet_id = matches[1];
  } catch (e: any) {
    return res.status(400).json({ error: "Failed to parse Sheet URL: " + e.message });
  }

  // Clear cache if requested to refetch/sync fresh tabs
  if (req.query.bypass_cache === "true" && gid_cache[spreadsheet_id]) {
    delete gid_cache[spreadsheet_id];
  }

  // Look up gid dynamically for target_tab to allow raw CSV export (which preserves strings in date columns)
  let gid: string | undefined = undefined;
  if (gid_cache[spreadsheet_id]) {
    gid = gid_cache[spreadsheet_id][target_tab];
  }

  if (!gid) {
    try {
      const edit_url = `https://docs.google.com/spreadsheets/d/${spreadsheet_id}/edit`;
      const html_res = await fetch(edit_url);
      if (html_res.status === 200) {
        const html = await html_res.text();
        const map: Record<string, string> = {};
        const directRegex = /\\"(\d+)\\",\s*\[\s*\{\s*\\"1\\"\s*:\s*\[\s*\[\s*0\s*,\s*0\s*,\s*\\"([^"\\]+)\\"/g;
        let match;
        while ((match = directRegex.exec(html)) !== null) {
          map[match[2]] = match[1];
        }
        gid_cache[spreadsheet_id] = map;
        gid = map[target_tab];
      }
    } catch (err) {
      console.error("Failed to fetch sheet edit page for dynamic GID resolution:", err);
    }
  }

  let export_endpoint = "";
  if (gid !== undefined) {
    export_endpoint = `https://docs.google.com/spreadsheets/d/${spreadsheet_id}/export?format=csv&gid=${gid}`;
  } else {
    // Fallback to gviz API
    export_endpoint = `https://docs.google.com/spreadsheets/d/${spreadsheet_id}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(target_tab)}`;
  }

  try {
    const response = await fetch(export_endpoint);
    if (response.status !== 200) {
      return res.status(404).json({ error: "Failed to fetch from Google. Tab might not exist." });
    }

    const csv_text = await response.text();
    const rows = parseCSV(csv_text);
    if (rows.length <= 1) {
      return res.json([]);
    }

    const headers = rows[0].map(h => h.replace(/^\uFEFF/, "").trim().toLowerCase());
    const parsed_rows: Array<Record<string, string>> = [];

    for (let i = 1; i < rows.length; i++) {
      const row_obj: Record<string, string> = {};
      let has_data = false;
      for (let j = 0; j < headers.length; j++) {
        const val = j < rows[i].length ? rows[i][j].trim() : "";
        row_obj[headers[j]] = val;

        if (val !== "" && headers[j] !== "s. no" && headers[j] !== "s.no" && headers[j] !== "date posted" && headers[j] !== "date_posted") {
          has_data = true;
        }
      }
      if (has_data) {
        parsed_rows.push(row_obj);
      }
    }

    return res.json(parsed_rows);
  } catch (e: any) {
    return res.status(500).json({ error: "Connection timed out. Sheet might be set to private." });
  }
});

// Start Express server on 0.0.0.0:3000
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
