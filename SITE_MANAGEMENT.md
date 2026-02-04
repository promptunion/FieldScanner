# Site Management & Wizard Guide

## 🎯 Overview

The Site Manager provides a complete project management system for field documentation:
- **Create & Save** multiple site projects
- **Site Wizard** for guided setup
- **Auto-save** functionality
- **Import/Export** sites
- **Search & Filter** sites
- **Duplicate** sites for similar locations

---

## 📁 Site Manager Features

### 1. Site Dashboard
Access the site manager at `web-app/sites.html`

**Features:**
- View all saved sites
- Search sites by name or address
- See site statistics (devices, NVR/DVR count)
- Quick access to recent sites
- Create new sites

### 2. Create New Site

**Two Options:**

**Option A: Quick Create**
1. Click "➕ New Site (Quick)"
2. Enter site name and address
3. Click "Create Site"
4. Site opens immediately

**Option B: Site Wizard** (Recommended)
1. Click "✨ New Site (Wizard)"
2. Follow 9-step guided setup
3. Review summary
4. Click "Create Site"

### 3. Site Card Information

Each site card displays:
- **Site Name** - Primary identifier
- **Address** - Location
- **Created Date** - When site was created
- **Modified Date** - Last update
- **Device Count** - Total devices documented
- **NVR/DVR Count** - Recording systems

### 4. Site Actions

**Open** - Load site for editing
**Duplicate** - Create copy of site
**Export** - Download site as JSON file
**Delete** - Remove site permanently

---

## ✨ Site Wizard (Step-by-Step)

### Step 1: Welcome
- Introduction to the wizard
- Overview of the process
- Estimated time: 5-10 minutes

### Step 2: Site Information
**Fields:**
- Site Name (required)
- Site Address (required)
- City (optional)
- State/Province (optional)

**Tips:**
- Use descriptive names
- Include building identifier if multiple locations
- Example: "Corporate HQ - Building A"

### Step 3: Contact Information
**Fields:**
- Technician Name (required)
- Technician Phone (optional)
- Customer Contact Name (required)
- Customer Phone (optional)
- Customer Email (optional)

**Tips:**
- Include primary contact person
- Add backup contact if available
- Email useful for sending reports

### Step 4: Network Information
**Fields:**
- Network Range (e.g., 192.168.1)
- Public IP Address
- DNS Servers
- Uses VLANs? (checkbox)

**Tips:**
- Network range helps with scanning
- Public IP for remote access documentation
- VLAN info important for complex networks

### Step 5: Systems Overview
**Checkboxes:**
- CCTV/Video Surveillance
- Access Control
- Intercom System
- Building Automation
- Fire Alarm System

**Tips:**
- Check all systems present at site
- Helps organize documentation
- Used for recommendations

### Step 6: NVR/DVR Systems
**Fields:**
- Number of NVR/DVR Systems
- Primary Manufacturer
- Total Camera Channels
- Total Storage Capacity

**Tips:**
- Count all recording systems
- Note primary brand for consistency
- Total channels helps with planning

### Step 7: Device Count
**Fields:**
- Number of Cameras
- Access Control Panels
- Intercom Stations
- Network Switches

**Tips:**
- Estimate if exact count unknown
- Can be updated later
- Helps with scope planning

### Step 8: Service Details
**Fields:**
- Service Company
- Service Phone
- Contract Type (dropdown)
- Warranty Expiry Date

**Options for Contract Type:**
- Maintenance
- Support
- Monitoring
- Full Service
- Other

**Tips:**
- Important for follow-up work
- Warranty dates help with planning
- Service company contact useful

### Step 9: Review & Create
- Summary of all entered information
- Review before creating
- Make changes by going back
- Click "Create Site" to finish

---

## 💾 Auto-Save Feature

**How It Works:**
- Automatically saves every 30 seconds
- Saves to browser storage
- No manual save needed
- Works offline

**What Gets Saved:**
- All device information
- Work logs
- Recommendations
- Custom fields
- Network data

**Recovery:**
- If browser crashes, data is preserved
- Reopen site to continue
- No data loss

---

## 📤 Import/Export Sites

### Export Site
1. Click "📤 Export" on site card
2. JSON file downloads
3. Share with team or backup

**File Format:**
```json
{
  "id": "site_1234567890",
  "name": "Site Name",
  "address": "Site Address",
  "created": "2026-02-03T14:30:00Z",
  "modified": "2026-02-03T14:30:00Z",
  "data": {
    "site_info": {...},
    "devices": [...],
    ...
  }
}
```

### Import Site
1. Go to sites.html
2. Use browser's file import (if available)
3. Or manually paste JSON
4. Site appears in list

---

## 🔍 Search & Filter

**Search By:**
- Site name
- Site address
- Any text in site information

**How to Use:**
1. Type in search box
2. Results filter in real-time
3. Clear search to see all sites

**Example Searches:**
- "Building A"
- "Main Office"
- "123 Main St"
- "Customer Name"

---

## 📋 Duplicate Site

**When to Use:**
- Similar locations
- Chain of stores
- Multiple buildings
- Template sites

**How to Duplicate:**
1. Click "📋 Duplicate" on site card
2. New site created with "(Copy)" suffix
3. Edit as needed
4. Saves as separate project

**Example:**
- Original: "Store #1 - Downtown"
- Duplicate: "Store #1 - Downtown (Copy)"
- Rename to: "Store #2 - Uptown"

---

## 🗑️ Delete Site

**Warning:** Deletion is permanent!

**How to Delete:**
1. Click "🗑️ Delete" on site card
2. Confirm deletion
3. Site removed from list

**Backup Before Deleting:**
1. Click "📤 Export" first
2. Save JSON file
3. Then delete if needed

---

## 🔄 Workflow: Complete Site Documentation

### Day 1: Initial Setup
1. Open Site Manager (sites.html)
2. Click "✨ New Site (Wizard)"
3. Complete all 9 steps
4. Site created and ready

### Day 2: Network Scanning
1. Open site from manager
2. Run network scan
3. Identify devices
4. Document findings

### Day 3: Manual Documentation
1. Add NVR/DVR systems
2. Document cameras
3. Add access control info
4. Record intercom details

### Day 4: Work Logging
1. Add work log entries
2. Document maintenance
3. Record issues found
4. Log hours spent

### Day 5: Recommendations
1. Add upgrade recommendations
2. Set priority levels
3. Estimate costs
4. Document issues

### Day 6: Export & Share
1. Export as JSON
2. Export as CSV
3. Generate HTML report
4. Share with customer

---

## 💡 Best Practices

### Site Naming
- Use consistent naming convention
- Include location identifier
- Example: "Building_A_Floor_3_2026"

### Organization
- One site per location
- Use duplicates for similar sites
- Archive old sites regularly

### Backup Strategy
- Export sites monthly
- Store backups in cloud
- Keep local copies
- Version control exports

### Team Collaboration
- Export sites to share
- Import updates from team
- Use consistent naming
- Document changes

### Data Management
- Regular auto-save (every 30 seconds)
- Manual export before major changes
- Delete old test sites
- Archive completed projects

---

## 🚀 Advanced Features

### Bulk Operations
- Export multiple sites
- Import batch of sites
- Search and filter
- Organize by date

### Site Statistics
- Total devices per site
- NVR/DVR count
- Work log entries
- Recommendations count

### Recent Sites
- Quick access to last 5 sites
- Sorted by modification date
- One-click open
- Shows address and dates

### Site Metadata
- Creation date
- Last modified date
- Device count
- System count

---

## 🔐 Data Security

### Local Storage
- All data stored in browser
- No cloud upload
- No external servers
- User controlled

### Export Security
- JSON files contain all data
- Store securely
- Don't share publicly
- Encrypt if needed

### Backup Strategy
- Regular exports
- Multiple copies
- Offline storage
- Version control

---

## 📞 Troubleshooting

### Site Not Saving
- Check browser storage settings
- Clear cache and try again
- Check available disk space
- Try different browser

### Can't Find Site
- Use search function
- Check recent sites list
- Scroll through all sites
- Check if deleted

### Import Not Working
- Verify JSON format
- Check file size
- Try different browser
- Manual paste instead

### Wizard Not Completing
- Check required fields
- Verify all steps completed
- Try refreshing page
- Check browser console

---

## 📊 Site Manager Statistics

**What You Can Track:**
- Total sites created
- Sites by date
- Devices per site
- Work logs per site
- Recommendations per site
- Average site size

**Use For:**
- Project planning
- Resource allocation
- Team productivity
- Compliance reporting

---

## 🎓 Tips & Tricks

### Quick Site Creation
- Use Quick Create for simple sites
- Use Wizard for detailed setup
- Duplicate for similar locations

### Efficient Searching
- Search by partial name
- Search by address
- Search by customer name
- Use quotes for exact match

### Backup Workflow
1. Complete site documentation
2. Export as JSON
3. Email to yourself
4. Store in cloud
5. Delete from browser if needed

### Team Sharing
1. Export site as JSON
2. Email to team member
3. They import into their browser
4. Both have same data
5. Can work independently

---

## 🔄 Sync Between Devices

**Current Limitation:**
- Each device has separate storage
- No automatic cloud sync

**Workaround:**
1. Export site on Device A
2. Email JSON file
3. Import on Device B
4. Both devices have copy
5. Manual sync needed

**Future Enhancement:**
- Cloud sync option
- Team collaboration
- Real-time updates
- Conflict resolution

---

Perfect! You now have a complete site management system with:
✅ Save/Load functionality
✅ 9-step guided wizard
✅ Auto-save every 30 seconds
✅ Import/Export capabilities
✅ Search and filter
✅ Duplicate sites
✅ Site statistics
✅ Recent sites quick access