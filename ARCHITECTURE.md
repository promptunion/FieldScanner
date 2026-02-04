# System Architecture & Design

## 🏗️ Overall Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    CCTV/IT Field Scanner                │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────────┐         ┌──────────────────┐    │
│  │  Site Manager    │         │  Field Scanner   │    │
│  │  (sites.html)    │         │  (index.html)    │    │
│  └────────┬─────────┘         └────────┬─────────┘    │
│           │                            │               │
│  ┌────────▼────────────────────────────▼─────────┐    │
│  │         Browser Local Storage                 │    │
│  │  ┌──────────────────────────────────────────┐ │    │
│  │  │  Site Projects (JSON)                    │ │    │
│  │  │  - Site 1 (Complete data)                │ │    │
│  │  │  - Site 2 (Complete data)                │ │    │
│  │  │  - Site 3 (Complete data)                │ │    │
│  │  └──────────────────────────────────────────┘ │    │
│  └──────────────────────────────────────────────────┘    │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │         Export/Import System                     │  │
│  │  - JSON (Complete data)                          │  │
│  │  - CSV (Spreadsheet format)                      │  │
│  │  - HTML (Report format)                          │  │
│  │  - Folder (Organized structure)                  │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 📁 File Structure

```
web-app/
├── index.html              # Main scanner interface
├── sites.html              # Site manager interface
├── app.js                  # Scanner logic
├── site-manager.js         # Site management system
├── site-wizard.js          # Wizard logic
├── sites-ui.js             # Site manager UI
├── sw.js                   # Service worker (offline)
└── manifest.json           # PWA manifest

root/
├── portable-scanner.py     # Python desktop version
├── scanner.ps1             # PowerShell version
├── run_scanner.bat         # Windows batch launcher
├── requirements.txt        # Python dependencies
├── README.md               # Main documentation
├── QUICKSTART.md           # Quick start guide
├── FEATURES.md             # Feature list
├── SITE_MANAGEMENT.md      # Site manager guide
├── SITE_WIZARD_REFERENCE.md # Wizard reference
├── ARCHITECTURE.md         # This file
└── deploy-free.md          # Deployment options
```

---

## 🔄 Data Flow

### Creating a New Site

```
User clicks "New Site (Wizard)"
         ↓
Wizard initialized (9 steps)
         ↓
User completes each step
         ↓
Data stored in siteWizard object
         ↓
User reviews summary
         ↓
User clicks "Create Site"
         ↓
New site object created
         ↓
Site added to siteManager.sites array
         ↓
Saved to localStorage
         ↓
Site appears in Site Manager
         ↓
User can open site
```

### Opening a Site

```
User clicks "Open" on site card
         ↓
siteManager.loadSite(siteId)
         ↓
Site data stored in sessionStorage
         ↓
Redirect to index.html
         ↓
FieldScanner loads from sessionStorage
         ↓
Site data populated in UI
         ↓
Auto-save enabled (every 30 seconds)
         ↓
User can edit and document
```

### Saving Changes

```
User makes changes
         ↓
Auto-save timer (30 seconds)
         ↓
siteManager.autoSave(siteData)
         ↓
Current site data updated
         ↓
Saved to localStorage
         ↓
Changes persisted
```

### Exporting Site

```
User clicks "Export"
         ↓
siteManager.exportSite(siteId)
         ↓
Site data converted to JSON
         ↓
File downloaded to user's device
         ↓
User can share or backup
```

---

## 💾 Data Structure

### Site Object
```javascript
{
  id: "site_1234567890",           // Unique identifier
  name: "Site Name",               // Display name
  address: "Site Address",         // Location
  created: "2026-02-03T14:30:00Z", // Creation timestamp
  modified: "2026-02-03T14:30:00Z",// Last modified
  data: {
    site_info: {...},              // Site details
    network_infrastructure: {...}, // Network info
    devices: [...],                // Discovered devices
    manual_entries: [...],         // Manually added devices
    nvr_dvr_info: [...],          // Recording systems
    work_logs: [...],              // Maintenance history
    recommendations: [...],        // Upgrade suggestions
    custom_fields: [...]           // Custom information
  }
}
```

### Sites List (localStorage)
```javascript
[
  { site object 1 },
  { site object 2 },
  { site object 3 }
]
```

---

## 🔐 Storage Strategy

### Browser Local Storage
- **Capacity:** 5-10MB per domain
- **Persistence:** Until cleared
- **Access:** JavaScript only
- **Security:** Same-origin policy

### Session Storage
- **Capacity:** 5-10MB per tab
- **Persistence:** Until tab closed
- **Access:** JavaScript only
- **Use:** Temporary data transfer

### IndexedDB (Future)
- **Capacity:** 50MB+ per domain
- **Persistence:** Until cleared
- **Access:** Async API
- **Use:** Large datasets

---

## 🎯 Component Responsibilities

### SiteManager (site-manager.js)
**Responsibilities:**
- Create new sites
- Load existing sites
- Save site data
- Delete sites
- Import/Export sites
- Search sites
- Duplicate sites
- Auto-save functionality

**Key Methods:**
- `createNewSite(name, address)`
- `loadSite(siteId)`
- `saveSite(siteData)`
- `autoSave(siteData)`
- `deleteSite(siteId)`
- `exportSite(siteId)`
- `importSite(jsonData)`
- `duplicateSite(siteId)`
- `searchSites(query)`

### SiteWizard (site-wizard.js)
**Responsibilities:**
- Guide user through setup
- Validate input
- Track progress
- Generate summary
- Store wizard data

**Key Methods:**
- `getCurrentStep()`
- `nextStep()`
- `previousStep()`
- `setFieldValue(name, value)`
- `getProgress()`
- `getSummary()`
- `reset()`

### FieldScanner (app.js)
**Responsibilities:**
- Manage scan data
- Handle device entry
- Process network scans
- Generate exports
- Auto-save to site manager

**Key Methods:**
- `addManualDevice()`
- `addNVRInfo()`
- `addWorkLog()`
- `addRecommendation()`
- `addCustomField()`
- `exportJSON()`
- `exportCSV()`
- `exportHTML()`
- `exportFolder()`

### UI Layer (sites-ui.js, app.js)
**Responsibilities:**
- Render site cards
- Handle user interactions
- Display forms
- Show progress
- Manage modals

**Key Functions:**
- `displaySites()`
- `searchSites()`
- `openSite(siteId)`
- `renderWizardStep()`
- `showNewSiteDialog()`

---

## 🔄 Workflow Sequences

### Complete Documentation Workflow

```
1. Site Manager
   ├─ Create new site (Wizard)
   ├─ Complete 9 steps
   └─ Site created

2. Field Scanner
   ├─ Site opens automatically
   ├─ Run network scan
   ├─ Add manual devices
   ├─ Document NVR/DVR
   ├─ Add work logs
   ├─ Add recommendations
   └─ Auto-save every 30 seconds

3. Export & Share
   ├─ Export JSON
   ├─ Export CSV
   ├─ Export HTML
   ├─ Export Folder
   └─ Share with team

4. Archive
   ├─ Export to backup
   ├─ Store in cloud
   ├─ Keep local copy
   └─ Mark as complete
```

### Team Collaboration Workflow

```
Technician A
├─ Create site
├─ Document devices
├─ Export JSON
└─ Email to Technician B

Technician B
├─ Receive JSON
├─ Import into browser
├─ Add more information
├─ Export updated JSON
└─ Email back to Technician A

Technician A
├─ Receive updated JSON
├─ Import latest version
├─ Merge information
├─ Export final version
└─ Share with customer
```

---

## 🚀 Performance Considerations

### Browser Storage Limits
- **Per Site:** ~100KB (typical)
- **Total Capacity:** 5-10MB
- **Max Sites:** 50-100 sites
- **Optimization:** Archive old sites

### Auto-Save Frequency
- **Interval:** 30 seconds
- **Trigger:** Data changes
- **Performance:** Minimal impact
- **Reliability:** High

### Network Scanning
- **Parallel Threads:** 50 concurrent
- **Timeout:** 1 second per host
- **Total Time:** 5-10 minutes
- **Optimization:** Configurable range

---

## 🔐 Security Architecture

### Data Protection
- **Storage:** Local only (no cloud)
- **Transmission:** No external calls
- **Encryption:** Optional (user choice)
- **Access:** Browser same-origin policy

### Password Handling
- **Storage:** Base64 encoded (not encrypted)
- **Display:** Hidden in UI
- **Export:** Included in JSON
- **Note:** For field use, not production

### Backup Strategy
- **Export:** User-initiated
- **Format:** JSON (portable)
- **Storage:** User's device
- **Encryption:** User's responsibility

---

## 🎯 Design Patterns

### Singleton Pattern
```javascript
// Global instances
const siteManager = new SiteManager();
const siteWizard = new SiteWizard();
const scanner = new FieldScanner();
```

### Observer Pattern
```javascript
// Auto-save watches for changes
setInterval(() => {
  siteManager.autoSave(scanner.scanResults);
}, 30000);
```

### Factory Pattern
```javascript
// Create new sites
const newSite = siteManager.createNewSite(name, address);
```

### State Pattern
```javascript
// Wizard tracks current step
siteWizard.currentStep = 0;
siteWizard.nextStep();
```

---

## 🔄 Integration Points

### Site Manager ↔ Field Scanner
```
sites.html (Site Manager)
    ↓
sessionStorage (temporary)
    ↓
index.html (Field Scanner)
    ↓
FieldScanner loads data
    ↓
Auto-save to siteManager
    ↓
localStorage (persistent)
```

### Export System
```
FieldScanner.scanResults
    ↓
exportJSON() → JSON file
exportCSV() → CSV files
exportHTML() → HTML report
exportFolder() → Multiple files
    ↓
User downloads
```

### Import System
```
User selects JSON file
    ↓
siteManager.importSite()
    ↓
Validate structure
    ↓
Add to sites list
    ↓
Save to localStorage
    ↓
Appears in Site Manager
```

---

## 📊 Scalability

### Current Limits
- **Sites:** 50-100 (localStorage)
- **Devices per site:** 1000+
- **Work logs:** 10,000+
- **Recommendations:** 1000+

### Future Enhancements
- **IndexedDB:** 50MB+ storage
- **Cloud Sync:** Real-time updates
- **Team Collaboration:** Multi-user
- **Version Control:** Change history

---

## 🎓 Development Notes

### Adding New Features
1. Update data structure
2. Add UI components
3. Update export formats
4. Test with sample data
5. Document changes

### Modifying Wizard
1. Add step to `steps` array
2. Create form fields
3. Update progress calculation
4. Test all steps
5. Update documentation

### Extending Exports
1. Add export function
2. Format data appropriately
3. Create download mechanism
4. Test output
5. Document format

---

## 🚀 Deployment

### Web App Deployment
1. Copy `web-app/` folder
2. Host on web server
3. Enable HTTPS
4. Configure CORS if needed
5. Test offline functionality

### Desktop Deployment
1. Distribute `portable-scanner.py`
2. Include `requirements.txt`
3. Create batch launcher
4. Document setup
5. Provide support

### Mobile Deployment
1. Host web app
2. Users add to home screen
3. Works like native app
4. Offline capable
5. Auto-updates

---

This architecture provides:
✅ Scalable site management
✅ Flexible data storage
✅ Multiple export options
✅ Offline functionality
✅ Team collaboration
✅ Easy deployment
✅ Future extensibility