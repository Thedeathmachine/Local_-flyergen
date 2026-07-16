import os
import json
import csv
import requests
import re
from flask import Flask, render_template, jsonify, request, url_for

app = Flask(__name__)

# System local paths
SETTINGS_FILE = "settings.json"
DECORATIONS_DIR = os.path.join("static", "assets", "decorations")
BRAND_DIR = os.path.join("static", "assets", "brand")

# Ensure local asset directories exist on boot
os.makedirs(DECORATIONS_DIR, exist_ok=True)
os.makedirs(BRAND_DIR, exist_ok=True)

# ==========================================================================
# LOCAL DATABASE PERSISTENCE SERVICES (JSON)
# ==========================================================================

def load_settings_data():
    if not os.path.exists(SETTINGS_FILE):
        # Default initialization settings
        default_settings = {
            "googleSheetsUrl": "",
            "retreatSheetsUrl": "",
            "retreatTabName": "tabular_retreats",
            "cityMap": {
                "Bangalore": "tabular_bangalore",
                "Tricity": "tabular_chandigarh",
                "Delhi": "tabular_delhi"
            },
            "templates": {}
        }
        save_settings_data(default_settings)
        return default_settings
    
    try:
        with open(SETTINGS_FILE, "r") as f:
            return json.load(f)
    except Exception as e:
        return {}

def save_settings_data(data):
    try:
        with open(SETTINGS_FILE, "w") as f:
            json.dump(data, f, indent=4)
        return True
    except Exception as e:
        return False

# ==========================================================================
# ROUTING & WEBPAGE RENDERS
# ==========================================================================

@app.route("/")
def index():
    return render_template("index.html")

# ==========================================================================
# CONFIG & TEMPLATE SLOTS ENDPOINTS
# ==========================================================================

@app.route("/api/config/load", methods=["GET"])
def api_load_config():
    settings = load_settings_data()
    return jsonify({
        "googleSheetsUrl": settings.get("googleSheetsUrl", ""),
        "retreatSheetsUrl": settings.get("retreatSheetsUrl", ""),
        "retreatTabName": settings.get("retreatTabName", "tabular_retreats"),
        "cityMap": settings.get("cityMap", {})
    })

@app.route("/api/config/save", methods=["POST"])
def api_save_config():
    payload = request.json or {}
    settings = load_settings_data()
    
    settings["googleSheetsUrl"] = payload.get("googleSheetsUrl", "")
    settings["retreatSheetsUrl"] = payload.get("retreatSheetsUrl", "")
    settings["retreatTabName"] = payload.get("retreatTabName", "tabular_retreats")
    settings["cityMap"] = payload.get("cityMap", {})
    
    save_settings_data(settings)
    return jsonify({"success": True, "message": "System configurations saved locally."})

@app.route("/api/templates/save", methods=["POST"])
def api_save_template():
    payload = request.json or {}
    name = payload.get("name")
    mode = payload.get("mode")
    config_data = payload.get("config")
    
    if not name or not mode or not config_data:
        return jsonify({"success": False, "error": "Missing template parameters."}), 400
        
    settings = load_settings_data()
    if "templates" not in settings:
        settings["templates"] = {}
        
    key = f"{mode}_{name}"
    settings["templates"][key] = {
        "name": name,
        "mode": mode,
        "config": config_data
    }
    
    save_settings_data(settings)
    return jsonify({"success": True, "message": f"Template '{name}' saved successfully!"})

@app.route("/api/templates/load", methods=["GET"])
def api_load_templates():
    settings = load_settings_data()
    templates_dict = settings.get("templates", {})
    return jsonify(list(templates_dict.values()))

@app.route("/api/templates/delete", methods=["POST"])
def api_delete_template():
    payload = request.json or {}
    name = payload.get("name")
    mode = payload.get("mode")
    
    settings = load_settings_data()
    key = f"{mode}_{name}"
    
    if "templates" in settings and key in settings["templates"]:
        del settings["templates"][key]
        save_settings_data(settings)
        return jsonify({"success": True, "message": "Template deleted."})
    return jsonify({"success": False, "error": "Template not found."}), 404

# ==========================================================================
# AUTO-DISCOVERY & DECORATIVE ASSET ENDPOINTS
# ==========================================================================

@app.route("/api/assets/load", methods=["GET"])
def api_load_assets():
    """
    Auto-discovers her 5 Brand Icons and 1 Brand Logo from the local assets folder.
    Also lists all decorative PNGs inside the local static assets directory.
    """
    # 1. Resolve Brand Icons
    brand_icons = { "clock": "", "user": "", "price": "", "pin": "", "calendar": "" }
    for file in os.listdir(BRAND_DIR):
        if file.lower().endswith(".png"):
            name = file.lower()
            url = url_for('static', filename=f'assets/brand/{file}')
            if "clock" in name: brand_icons["clock"] = url
            elif "user" in name: brand_icons["user"] = url
            elif "price" in name or "tag" in name: brand_icons["price"] = url
            elif "pin" in name or "map" in name: brand_icons["pin"] = url
            elif "calendar" in name: brand_icons["calendar"] = url

    # 2. Resolve Brand Logo
    brand_logo = ""
    for file in os.listdir(BRAND_DIR):
        if file.lower().endswith(".png") and "logo" in file.lower():
            brand_logo = url_for('static', filename=f'assets/brand/{file}')
            break

    # 3. Resolve Decorative PNGs
    decorations = []
    for file in os.listdir(DECORATIONS_DIR):
        if file.lower().endswith(".png"):
            decorations.append({
                "name": file,
                "url": url_for('static', filename=f'assets/decorations/{file}')
            })

    return jsonify({
        "discovered": {
            "icons": brand_icons,
            "brandLogo": brand_logo
        },
        "decorations": decorations
    })

@app.route("/api/assets/upload", methods=["POST"])
def api_upload_asset():
    """
    Saves uploaded decorative PNG elements directly to her local tablet storage.
    """
    if 'file' not in request.files:
        return jsonify({"success": False, "error": "No file uploaded."}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({"success": False, "error": "No file selected."}), 400
        
    if file and file.filename.lower().endswith(".png"):
        file_path = os.path.join(DECORATIONS_DIR, file.filename)
        file.save(file_path)
        return jsonify({
            "success": True,
            "name": file.filename,
            "url": url_for('static', filename=f'assets/decorations/{file.filename}')
        })
    return jsonify({"success": False, "error": "Only PNG files are allowed."}), 400

# ==========================================================================
# UNAUTHENTICATED GOOGLE SHEETS PARSER (BYPASSES CORS)
# ==========================================================================

@app.route("/api/sheets/fetch", methods=["GET"])
def api_fetch_sheet():
    tab_name = request.args.get("sheet")
    mode = request.args.get("mode")
    settings = load_settings_data()
    
    # Intelligently route sheeet URLs based on active campaign type
    if mode == "retreat":
        sheet_url = settings.get("retreatSheetsUrl", "")
        target_tab = settings.get("retreatTabName", "tabular_retreats")
    else:
        sheet_url = settings.get("googleSheetsUrl", "")
        target_tab = tab_name
        
    if not sheet_url or not target_tab:
        return jsonify({"error": "Google Sheet URL or Tab Name is not configured."}), 400
        
    # Extract Spreadsheet ID
    try:
        matches = re.search(r"/d/([a-zA-Z0-9-_]+)", sheet_url)
        if not matches:
            return jsonify({"error": "Invalid Google Sheets URL format."}), 400
        spreadsheet_id = matches.group(1)
    except Exception as e:
        return jsonify({"error": "Failed to parse Sheet URL: " + str(e)}), 400

    # Query the Gviz CSV Export Endpoint
    export_endpoint = f"https://docs.google.com/spreadsheets/d/{spreadsheet_id}/gviz/tq?tqx=out:csv&sheet={target_tab}"
    
    try:
        response = requests.get(export_endpoint, timeout=10)
        if response.status_code != 200:
            return jsonify({"error": "Failed to fetch from Google. Tab might not exist."}), 404
            
        csv_text = response.text
        
        # Parse CSV to standard python dict list
        reader = csv.reader(csv_text.splitlines())
        rows = list(reader)
        if len(rows) <= 1:
            return jsonify([])
            
        headers = [h.strip().lower() for h in rows[0]]
        parsed_rows = []
        
        for i in range(1, len(rows)):
            row_obj = {}
            has_data = False
            for j in range(len(headers)):
                val = rows[i][j].strip() if j < len(rows[i]) else ""
                row_obj[headers[j]] = val
                
                # Dynamic Blank-Row filter logic:
                # Excludes indexing columns like 'S. No' or 'Date Posted'. If all other
                # data fields in the row are empty, has_data remains false and we drop it.
                if val != "" and headers[j] not in ["s. no", "s.no", "date posted", "date_posted"]:
                    has_data = True
                    
            if has_data:
                parsed_rows.append(row_obj)
            
        return jsonify(parsed_rows)
        
    except requests.exceptions.RequestException as e:
        return jsonify({"error": "Connection timed out. Sheet might be set to private."}), 500

if __name__ == "__main__":
    # Serve locally on port 8000
    app.run(host="127.0.0.1", port=8000, debug=True)
