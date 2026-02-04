# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Option 1: Web App (Fastest - No Installation)
1. Open `web-app/index.html` in any browser
2. Enter site information
3. Add devices manually or scan network
4. Add NVR/DVR info, work logs, recommendations
5. Click "Export" to download results

**Best for:** Mobile users, quick documentation, field techs with phones/tablets

### Option 2: Python (Most Features)
1. Install Python 3.7+ (if not already installed)
2. Run: `pip install -r requirements.txt`
3. Run: `python portable-scanner.py`
4. Follow the menu prompts
5. Check `output/` folder for results

**Best for:** Complete documentation, QR codes, network scanning

### Option 3: PowerShell (Windows Only)
1. Open PowerShell
2. Run: `.\scanner.ps1`
3. Follow the prompts
4. Check `output/` folder for results

**Best for:** Windows users, IT integration, fast scanning

### Option 4: Batch File (Easiest)
1. Double-click `run_scanner.bat`
2. Follow the prompts
3. Check `output/` folder for results

**Best for:** Non-technical users, one-click operation

---

## 📋 Basic Workflow

### Step 1: Site Information (2 min)
```
Site Name: Corporate Office Building A
Address: 123 Main St, Anytown, USA
Technician: John Smith
Customer Contact: Jane Doe - IT Manager
```

### Step 2: Network Scan (3-5 min)
- Tool automatically scans for devices
- Identifies cameras, switches, access panels
- Shows IP addresses and open ports

### Step 3: Add NVR/DVR Info (2 min)
```
NVR Name: Main NVR - Building A
Manufacturer: Hikvision
Model: DS-7608NI-K2
IP: 192.168.1.50
Channels: 8
Storage: 4TB
```

### Step 4: Document Work Done (2 min)
```
Date: 2026-02-03
Work Type: Installation
Description: Installed 4 new cameras in main lobby
Technician: John Smith
Hours: 3.5
```

### Step 5: Add Recommendations (2 min)
```
Type: Upgrade
Priority: High
Description: Replace aging DVR with modern NVR
Estimated Cost: $2,500
```

### Step 6: Export (1 min)
- Choose export format (JSON, CSV, HTML, Folder)
- Download files
- Share with team or customer

**Total Time: 15-20 minutes for complete site documentation**

---

## 🎯 Common Tasks

### Document a New Camera Installation
1. Add manual device entry
2. Enter camera details (IP, location, view)
3. Add work log entry
4. Export results

### Track Maintenance History
1. Add work log entry for each visit
2. Document what was done
3. Log hours spent
4. Export work logs CSV

### Plan System Upgrades
1. Add recommendations
2. Set priority level
3. Estimate costs
4. Export recommendations CSV

### Create Customer Handoff
1. Complete all documentation
2. Export HTML report
3. Email to customer
4. Print for physical documentation

### Audit System Compliance
1. Export complete JSON
2. Review all devices
3. Check work history
4. Verify recommendations

---

## 📱 Mobile App Tips

### First Time Setup
1. Open `web-app/index.html` in browser
2. Tap "Add to Home Screen" (iOS) or "Install App" (Android)
3. App now works offline
4. Data saved locally

### Offline Usage
- All features work without internet
- Data stored in browser
- Sync when internet available
- No data loss

### Sharing Results
- Export JSON and email
- Share HTML report
- Copy to clipboard
- Use native share feature

---

## 💾 File Organization

### Output Folder Structure
```
output/
├── Site_Name_20260203_143000.json
├── Site_Name_20260203_143000_devices.csv
├── Site_Name_20260203_143000_report.html
├── Site_Name_20260203_143000/
│   ├── site-documentation.json
│   ├── devices.csv
│   ├── work-logs.csv
│   ├── recommendations.csv
│   └── site-report.html
```

### Backup Your Data
- Copy output folder to cloud storage
- Email exports to yourself
- Archive on network drive
- Keep local copies

---

## 🔧 Troubleshooting

### Network Scan Not Finding Devices
- Check network range (default: 192.168.1)
- Verify devices are powered on
- Check firewall settings
- Try manual device entry instead

### Export Not Working
- Check file permissions
- Ensure output folder exists
- Try different export format
- Check available disk space

### Web App Not Saving Data
- Check browser storage settings
- Clear browser cache
- Try different browser
- Check available storage space

### Python Installation Issues
- Ensure Python 3.7+ installed
- Run: `pip install --upgrade pip`
- Try: `pip install -r requirements.txt --user`
- Check internet connection

---

## 📞 Support

### Getting Help
1. Check FEATURES.md for detailed information
2. Review README.md for setup instructions
3. Check QUICKSTART.md (this file)
4. Review deploy-free.md for hosting options

### Common Questions

**Q: Do I need admin rights?**
A: No! Tool runs with standard user permissions.

**Q: Does it work offline?**
A: Yes! Web app and desktop versions work completely offline.

**Q: Can I use on my phone?**
A: Yes! Web app works on any phone/tablet browser.

**Q: How do I share results?**
A: Export JSON/CSV/HTML and email, or use native share feature.

**Q: Is my data secure?**
A: Yes! All data stored locally, no cloud upload, no external dependencies.

**Q: Can I customize the export?**
A: Yes! Choose JSON, CSV, HTML, or folder export with all data.

---

## 🎓 Best Practices

### Documentation
- Add detailed descriptions
- Include camera view information
- Document all work performed
- Record recommendations with costs

### Organization
- Use consistent naming conventions
- Include dates in all entries
- Document technician names
- Keep work logs current

### Sharing
- Export HTML for customers
- Use JSON for system integration
- Share CSV for spreadsheet analysis
- Archive all exports

### Maintenance
- Update work logs regularly
- Review recommendations quarterly
- Archive old exports
- Keep backup copies

---

## 🚀 Next Steps

1. **Try the Web App** - Open `web-app/index.html` now
2. **Test Network Scan** - Run Python or PowerShell version
3. **Add Sample Data** - Practice with test site
4. **Export Results** - Try all export formats
5. **Deploy to Team** - Share with technicians

**You're ready to go! Start documenting your systems today.** 🎉