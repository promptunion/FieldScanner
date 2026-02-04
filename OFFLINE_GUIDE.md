# Offline Mode Guide

## 🔌 Complete Offline Capability

The CCTV/IT Field Scanner now works **completely offline** with automatic sync when back online.

---

## 🎯 How Offline Mode Works

### Automatic Detection
```
System automatically detects:
✅ When you go offline
✅ When you come back online
✅ Syncs changes automatically
✅ Shows status indicator
```

### Data Storage
```
Multiple storage layers:
1. Browser localStorage (5-10MB)
2. IndexedDB (50MB+)
3. Service Worker cache
4. Sync queue for changes
```

### Offline Indicator
```
Top-right corner shows:
🟢 Online - Connected to internet
🔴 Offline - No internet connection
```

---

## 📱 Using Offline

### Before Going Offline
1. Open Site Manager (`web-app/sites.html`)
2. Create or open a site
3. Add some data
4. System auto-saves every 30 seconds
5. You're ready to go offline!

### While Offline
```
✅ Create new sites
✅ Open existing sites
✅ Add devices
✅ Document NVR/DVR
✅ Add work logs
✅ Add recommendations
✅ Export data
✅ Search sites
✅ Everything works!
```

### When Back Online
```
System automatically:
1. Detects internet connection
2. Shows "Back Online" notification
3. Syncs all changes
4. Updates data
5. Clears sync queue
```

---

## 💾 Storage Details

### Browser Storage (localStorage)
- **Capacity:** 5-10MB per domain
- **Persistence:** Until cleared
- **Speed:** Very fast
- **Use:** Primary storage

### IndexedDB
- **Capacity:** 50MB+ per domain
- **Persistence:** Until cleared
- **Speed:** Fast
- **Use:** Large datasets

### Service Worker Cache
- **Capacity:** 50MB+ per domain
- **Persistence:** Until cleared
- **Speed:** Very fast
- **Use:** Static assets

### Sync Queue
- **Purpose:** Track offline changes
- **Storage:** localStorage
- **Auto-sync:** When online
- **Persistence:** Until synced

---

## 🔄 Sync Process

### Offline Changes
```
You make changes
        ↓
Auto-save every 30 seconds
        ↓
Stored in localStorage
        ↓
Added to sync queue
        ↓
Marked as "offline"
```

### When Back Online
```
Internet detected
        ↓
"Back Online" notification
        ↓
Sync queue processed
        ↓
Changes synced
        ↓
Queue cleared
        ↓
"Sync Complete" notification
```

---

## 📊 Storage Usage

### Check Storage
```javascript
// Get storage usage
const usage = await offlineManager.getStorageUsage();
console.log(`Using ${usage.percentage}% of quota`);
```

### Storage Limits
```
Typical site: ~100KB
50 sites: ~5MB
100 sites: ~10MB
Max capacity: 50MB+ (IndexedDB)
```

### Clear Old Data
```javascript
// Clear data older than 30 days
await offlineManager.clearOldData(30);
```

---

## 🚀 Offline Workflow

### Scenario 1: Field Work (No Internet)
```
1. Morning: Open app at office (online)
2. Go to site (no internet)
3. Create new site
4. Run network scan
5. Add devices
6. Document everything
7. All saved locally
8. Return to office (online)
9. Changes auto-sync
```

### Scenario 2: Multiple Sites (Offline)
```
1. Download all sites (online)
2. Go to multiple sites (offline)
3. Open Site 1 → Document
4. Open Site 2 → Document
5. Open Site 3 → Document
6. All changes saved locally
7. Return (online)
8. All changes sync
```

### Scenario 3: Emergency Documentation
```
1. Internet goes down
2. Continue working (offline)
3. Create new sites
4. Add devices
5. Document everything
6. Internet restored
7. Changes auto-sync
8. No data loss
```

---

## 🔐 Data Security Offline

### Local Storage
- ✅ Data stored locally only
- ✅ No cloud upload
- ✅ No external servers
- ✅ User-controlled

### Backup Strategy
```
1. Export sites regularly (online)
2. Store JSON files securely
3. Keep multiple copies
4. Version control exports
5. Archive old sites
```

### Recovery
```
If browser data cleared:
1. Import from backup JSON
2. All data restored
3. Continue working
4. No data loss
```

---

## 📤 Export/Import Offline

### Export While Offline
```
1. Click "📤 Export"
2. Choose format (JSON/CSV/HTML)
3. File downloads locally
4. Works completely offline
5. No internet needed
```

### Import While Offline
```
1. Have backup JSON file
2. Click "Import"
3. Select file
4. Data imported locally
5. Works completely offline
```

### Share Offline Data
```
1. Export as JSON
2. Copy to USB drive
3. Give to colleague
4. They import on their device
5. Both have same data
```

---

## 🎯 Best Practices

### Before Going Offline
- [ ] Export important sites
- [ ] Check storage usage
- [ ] Verify all data saved
- [ ] Test offline mode
- [ ] Have backup copies

### While Offline
- [ ] Work normally
- [ ] Don't worry about sync
- [ ] Changes auto-save
- [ ] Everything works
- [ ] No data loss

### When Back Online
- [ ] Wait for auto-sync
- [ ] Check notifications
- [ ] Verify changes synced
- [ ] Export updated data
- [ ] Backup if needed

---

## 🔧 Troubleshooting

### Not Syncing When Online
```
Solution:
1. Check internet connection
2. Refresh page
3. Check browser console
4. Clear cache and reload
5. Try different browser
```

### Storage Full
```
Solution:
1. Export old sites
2. Delete old sites
3. Clear browser cache
4. Clear old data (30+ days)
5. Archive to external storage
```

### Data Not Saving Offline
```
Solution:
1. Check browser storage settings
2. Disable private/incognito mode
3. Check available disk space
4. Try different browser
5. Check browser console for errors
```

### Offline Indicator Not Showing
```
Solution:
1. Refresh page
2. Check browser console
3. Verify Service Worker installed
4. Clear cache and reload
5. Try different browser
```

---

## 📱 Mobile Offline

### iOS (Safari)
```
1. Open web app
2. Tap Share button
3. Tap "Add to Home Screen"
4. App works offline
5. Auto-syncs when online
```

### Android (Chrome)
```
1. Open web app
2. Tap menu (⋮)
3. Tap "Install app"
4. App works offline
5. Auto-syncs when online
```

### Offline on Mobile
```
✅ Create sites
✅ Add devices
✅ Document everything
✅ Works completely offline
✅ Auto-syncs when online
```

---

## 🔄 Sync Queue Management

### View Sync Queue
```javascript
// Check what's queued for sync
const status = offlineManager.getStatus();
console.log(`Items queued: ${status.syncQueueLength}`);
```

### Manual Sync
```javascript
// Force sync when online
if (offlineManager.isOnline) {
  await offlineManager.syncOfflineChanges();
}
```

### Clear Sync Queue
```javascript
// Clear all queued items
offlineManager.syncQueue = [];
localStorage.setItem('syncQueue', '[]');
```

---

## 📊 Offline Statistics

### What Gets Stored
- ✅ All site data
- ✅ Device information
- ✅ Work logs
- ✅ Recommendations
- ✅ Custom fields
- ✅ Network data
- ✅ NVR/DVR info

### Storage Breakdown
```
Site metadata: ~1KB
Devices (10): ~10KB
Work logs (5): ~5KB
Recommendations (3): ~3KB
Custom fields: ~2KB
Total per site: ~20KB
```

---

## 🚀 Advanced Features

### Background Sync
```
Service Worker enables:
✅ Sync in background
✅ Periodic sync checks
✅ Automatic retry
✅ No user action needed
```

### Offline Notifications
```
System shows:
✅ "Now offline" notification
✅ "Back online" notification
✅ "Syncing..." notification
✅ "Sync complete" notification
```

### Storage Monitoring
```
System tracks:
✅ Storage usage
✅ Storage quota
✅ Percentage used
✅ Cleanup recommendations
```

---

## 💡 Tips & Tricks

### Tip 1: Pre-download Sites
```
Before going offline:
1. Open all sites you'll need
2. System caches them
3. Available offline
4. No internet needed
```

### Tip 2: Export Before Offline
```
Before losing internet:
1. Export important sites
2. Save to USB/cloud
3. Have backup copy
4. Peace of mind
```

### Tip 3: Check Storage
```
Regularly check:
1. Storage usage
2. Clear old data
3. Archive completed sites
4. Maintain performance
```

### Tip 4: Test Offline Mode
```
To test offline:
1. Disconnect internet
2. Use app normally
3. Make changes
4. Reconnect internet
5. Verify sync
```

---

## 🎓 Offline Workflow Examples

### Example 1: Single Site Documentation
```
Day 1 (Online):
- Open Site Manager
- Create new site
- Export for backup

Day 2 (Offline):
- Open site in scanner
- Run network scan
- Add devices
- Document everything

Day 3 (Online):
- Changes auto-sync
- Export final report
- Share with customer
```

### Example 2: Multiple Sites (Offline)
```
Day 1 (Online):
- Create 5 sites
- Export all sites
- Download to device

Day 2-4 (Offline):
- Visit Site 1 → Document
- Visit Site 2 → Document
- Visit Site 3 → Document
- Visit Site 4 → Document
- Visit Site 5 → Document

Day 5 (Online):
- All changes sync
- Export all updates
- Share with team
```

### Example 3: Emergency Scenario
```
Internet Down:
- Continue working
- Create new sites
- Add devices
- Document everything
- All saved locally

Internet Restored:
- Auto-sync starts
- Changes synced
- No data loss
- Continue normally
```

---

## 📞 Support

### Offline Issues
- Check OFFLINE_GUIDE.md (this file)
- Review browser console
- Check storage settings
- Try different browser
- Clear cache and reload

### Data Recovery
- Import from backup JSON
- Restore from export
- Check sync queue
- Verify storage

### Performance
- Clear old data
- Archive completed sites
- Check storage usage
- Optimize browser

---

## ✨ Summary

Your system now has:
✅ Complete offline capability
✅ Automatic sync when online
✅ Multiple storage layers
✅ Sync queue management
✅ Offline indicator
✅ Notifications
✅ Data backup/restore
✅ Mobile support
✅ No data loss
✅ Professional workflow

**Work anywhere, anytime, with or without internet!** 🚀

---

## 🔗 Related Documentation

- **README.md** - Main documentation
- **GETTING_STARTED.md** - Quick start
- **SITE_MANAGEMENT.md** - Site manager guide
- **ARCHITECTURE.md** - System design
- **COMPLETE_SYSTEM_OVERVIEW.md** - Full overview

---

**You're ready for offline work!** 📱✨