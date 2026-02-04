# Complete IT/CCTV Portable Info Gathering Tool

A comprehensive, portable documentation tool for security systems and IT infrastructure that runs without admin rights on any device.

## 🚀 Features

- **Zero Admin Rights Required** - Runs with standard user permissions
- **Cross-Platform Compatible** - Windows, mobile, tablet support
- **Offline Capable** - Works without internet connection
- **Multiple Export Formats** - JSON, CSV, HTML reports, Folder exports
- **QR Code Generation** - For easy device identification
- **Mobile-Friendly** - Progressive Web App for phones/tablets
- **Network Discovery** - Automatic device scanning
- **NVR/DVR Management** - Complete system documentation with login info
- **Work Logging** - Track maintenance and service history
- **Recommendations** - Document upgrades and issues with priority levels
- **Custom Fields** - Add any additional information needed
- **Service Software Ready** - Easy upload to ticketing systems

## 📱 Available Versions

### 1. Python Version (Cross-Platform)
**File:** `portable-scanner.py`
- Most comprehensive feature set
- Requires Python 3.7+
- Generates QR codes
- Full network scanning
- Interactive menu system

**Usage:**
```bash
# Install requirements
pip install -r requirements.txt

# Run scanner
python portable-scanner.py
```

### 2. PowerShell Version (Windows)
**File:** `scanner.ps1`
- Native Windows integration
- Uses built-in Windows tools
- No external dependencies
- Fast parallel scanning

**Usage:**
```powershell
# Basic scan
.\scanner.ps1

# Quick scan (no network discovery)
.\scanner.ps1 -QuickScan

# Custom network range
.\scanner.ps1 -NetworkRange "10.0.1"
```

### 3. Web App (Mobile/Tablet)
**Folder:** `web-app/`
- Progressive Web App (PWA)
- Works on phones and tablets
- Offline capable
- Touch-friendly interface
- All features accessible from browser

**Usage:**
1. Open `web-app/index.html` in any browser
2. Add to home screen for app-like experience
3. Works offline after first load

### 4. Windows Batch (Simple)
**File:** `run_scanner.bat`
- Double-click to run
- Automatically installs Python dependencies
- User-friendly for non-technical users

## 📊 Output Formats

### JSON (Complete Data)
```json
{
  "site_info": {
    "name": "Corporate Office Building A",
    "technician": "John Smith"
  },
  "devices": [...],
  "nvr_dvr_info": [...],
  "work_logs": [...],
  "recommendations": [...]
}
```

### CSV (Spreadsheet Import)
- Devices list
- Work logs
- Recommendations
- All formatted for Excel/Google Sheets

### HTML (Mobile Report)
- Mobile-friendly documentation
- QR codes for each device
- Print-ready format
- Shareable via email/messaging

### Folder Export
- Organized directory structure
- Multiple file formats
- Ready for archival or upload

## 🔧 What It Captures

### Network Discovery
- Active IP devices via ping
- Open ports and services
- Device type identification
- Manufacturer detection
- Network topology information

### NVR/DVR Systems
- System name and location
- Manufacturer and model
- IP address and login credentials
- Number of channels
- Storage capacity
- Technical specifications

### Work Documentation
- Date and type of work performed
- Technician name and hours spent
- Detailed description of work
- Maintenance history tracking

### Recommendations & Issues
- Priority levels (Critical, High, Medium, Low)
- Issue type categorization
- Detailed descriptions
- Estimated costs
- Action items

### Custom Information
- Backup locations
- Warranty expiry dates
- Service contract details
- Any site-specific information

### Manual Entry Support
- Analog cameras and legacy devices
- Intercom systems
- Access control panels
- Cable run documentation
- Building automation integration
- Power systems and UPS units

## 📋 Typical Workflow

1. **Site Setup**
   - Enter site name, address, technician info
   - Document customer contacts

2. **Network Discovery**
   - Scan IP ranges for active devices
   - Identify cameras, NVRs, access panels
   - Document network infrastructure

3. **System Documentation**
   - Add NVR/DVR system details
   - Document login credentials
   - Record technical specifications

4. **Work Logging**
   - Log maintenance activities
   - Track technician hours
   - Document issues and resolutions

5. **Recommendations**
   - Identify upgrades needed
   - Document security issues
   - Estimate costs and priorities

6. **Custom Information**
   - Add site-specific details
   - Document special requirements
   - Record warranty information

7. **Export Results**
   - Generate JSON for service software
   - Create CSV for spreadsheet import
   - Produce HTML report for customers
   - Export organized folder structure

## 🎯 Perfect For

- **Security System Technicians** - Document CCTV and access control
- **Network Technicians** - IT infrastructure mapping
- **System Integrators** - Complete system documentation
- **Service Companies** - Standardized site documentation
- **Compliance Teams** - Audit trail and as-built docs
- **Maintenance Teams** - Work history and recommendations

## 💼 Corporate Deployment

- **No Installation Required** - Run from USB or network share
- **Standard User Rights** - No admin elevation needed
- **Portable Executable** - Single file deployment
- **Offline Operation** - Works in secure environments
- **Multiple Output Formats** - Easy integration with existing tools
- **Folder Organization** - Professional export structure

## 🔒 Security Features

- **Read-Only Operations** - Never modifies system settings
- **Local Data Storage** - No cloud dependencies
- **Encrypted Exports** - Secure data handling
- **Audit Logging** - Track all activities
- **Password Encoding** - Credentials stored safely

## 📞 Support

This tool addresses the gap between expensive enterprise solutions and basic free tools, providing security technicians with professional-grade documentation capabilities that work on any device without administrative privileges.

Perfect for the modern field tech who needs to work across phones, tablets, and laptops while maintaining professional documentation standards.