// CCTV/IT Field Scanner Web App
class FieldScanner {
    constructor() {
        this.scanResults = {
            site_info: {},
            network_infrastructure: {},
            devices: [],
            manual_entries: [],
            nvr_dvr_info: [],
            work_logs: [],
            recommendations: [],
            custom_fields: [],
            scan_timestamp: new Date().toISOString()
        };
        
        this.loadFromStorage();
        this.registerServiceWorker();
        this.setDefaultExportFolder();
        this.setupAutoSave();
    }
    
    setupAutoSave() {
        // Auto-save every 30 seconds
        setInterval(() => {
            if (siteManager && siteManager.currentSite) {
                siteManager.autoSave(this.scanResults);
            }
        }, 30000);
    }
    
    setDefaultExportFolder() {
        const today = new Date().toISOString().split('T')[0];
        const siteName = this.scanResults.site_info?.name || 'Site_Documentation';
        document.getElementById('exportFolder').value = `${siteName}_${today}`.replace(/\s+/g, '_');
    }
    
    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('sw.js')
                .then(reg => console.log('SW registered'))
                .catch(err => console.log('SW registration failed'));
        }
    }
    
    loadFromStorage() {
        // Check if loading from site manager
        const siteId = sessionStorage.getItem('currentSiteId');
        const siteData = sessionStorage.getItem('currentSiteData');
        
        if (siteId && siteData) {
            // Load from site manager
            this.scanResults = JSON.parse(siteData);
            siteManager.loadSite(siteId);
            sessionStorage.removeItem('currentSiteId');
            sessionStorage.removeItem('currentSiteData');
        } else {
            // Load from local storage (legacy)
            const saved = localStorage.getItem('scanResults');
            if (saved) {
                this.scanResults = JSON.parse(saved);
            }
        }
    }
    
    saveToStorage() {
        localStorage.setItem('scanResults', JSON.stringify(this.scanResults));
    }
    
    updateUI() {
        this.displayDevices();
        this.displayNVRInfo();
        this.displayWorkLogs();
        this.displayRecommendations();
        this.displayCustomFields();
    }
    
    displayDevices() {
        const deviceList = document.getElementById('deviceList');
        const allDevices = [...this.scanResults.devices, ...this.scanResults.manual_entries];
        
        if (allDevices.length === 0) {
            deviceList.innerHTML = '<p>No devices found yet. Start a network scan or add devices manually.</p>';
            return;
        }
        
        deviceList.innerHTML = allDevices.map(device => `
            <div class="device-item">
                <h3>${device.device_type || 'Unknown'} - ${device.ip || 'No IP'}</h3>
                <p><strong>Location:</strong> ${device.location?.zone || device.location || 'Unknown'}</p>
                <p><strong>Manufacturer:</strong> ${device.manufacturer || 'Unknown'}</p>
                <p><strong>Model:</strong> ${device.model || 'Unknown'}</p>
                ${device.status ? `<p><strong>Status:</strong> <span class="status-${device.status.toLowerCase()}">${device.status}</span></p>` : ''}
                ${device.open_ports ? `<p><strong>Open Ports:</strong> ${device.open_ports.join(', ')}</p>` : ''}
                ${device.camera_details?.horizon_description ? `<p><strong>View:</strong> ${device.camera_details.horizon_description}</p>` : ''}
                ${device.notes ? `<p><strong>Notes:</strong> ${device.notes}</p>` : ''}
            </div>
        `).join('');
    }
    
    displayNVRInfo() {
        const nvrList = document.getElementById('nvrList');
        if (this.scanResults.nvr_dvr_info.length === 0) {
            nvrList.innerHTML = '<p>No NVR/DVR information added yet.</p>';
            return;
        }
        
        nvrList.innerHTML = this.scanResults.nvr_dvr_info.map((nvr, idx) => `
            <div class="device-item">
                <h3>${nvr.name || 'NVR/DVR'}</h3>
                <p><strong>Manufacturer:</strong> ${nvr.manufacturer}</p>
                <p><strong>Model:</strong> ${nvr.model}</p>
                <p><strong>IP Address:</strong> ${nvr.ip}</p>
                <p><strong>Channels:</strong> ${nvr.channels}</p>
                <p><strong>Storage:</strong> ${nvr.storage}</p>
                <p><strong>Specs:</strong> ${nvr.specs}</p>
                <button onclick="scanner.removeNVRInfo(${idx})" style="background: #f44336; margin-top: 10px;">Remove</button>
            </div>
        `).join('');
    }
    
    displayWorkLogs() {
        const workLogList = document.getElementById('workLogList');
        if (this.scanResults.work_logs.length === 0) {
            workLogList.innerHTML = '<p>No work logs added yet.</p>';
            return;
        }
        
        workLogList.innerHTML = this.scanResults.work_logs.map((log, idx) => `
            <div class="device-item">
                <h3>${log.work_type} - ${log.date}</h3>
                <p><strong>Technician:</strong> ${log.technician}</p>
                <p><strong>Hours:</strong> ${log.hours}</p>
                <p><strong>Description:</strong> ${log.description}</p>
                <button onclick="scanner.removeWorkLog(${idx})" style="background: #f44336; margin-top: 10px;">Remove</button>
            </div>
        `).join('');
    }
    
    displayRecommendations() {
        const recList = document.getElementById('recList');
        if (this.scanResults.recommendations.length === 0) {
            recList.innerHTML = '<p>No recommendations added yet.</p>';
            return;
        }
        
        recList.innerHTML = this.scanResults.recommendations.map((rec, idx) => `
            <div class="device-item" style="border-left: 4px solid ${rec.priority === 'Critical' ? '#f44336' : rec.priority === 'High' ? '#ff9800' : rec.priority === 'Medium' ? '#ffc107' : '#4caf50'};">
                <h3>${rec.type} - ${rec.priority}</h3>
                <p><strong>Description:</strong> ${rec.description}</p>
                <p><strong>Estimated Cost:</strong> ${rec.estimated_cost}</p>
                <button onclick="scanner.removeRecommendation(${idx})" style="background: #f44336; margin-top: 10px;">Remove</button>
            </div>
        `).join('');
    }
    
    displayCustomFields() {
        const customList = document.getElementById('customFieldsList');
        if (this.scanResults.custom_fields.length === 0) {
            customList.innerHTML = '<p>No custom fields added yet.</p>';
            return;
        }
        
        customList.innerHTML = this.scanResults.custom_fields.map((field, idx) => `
            <div class="device-item">
                <h3>${field.name}</h3>
                <p>${field.value}</p>
                <button onclick="scanner.removeCustomField(${idx})" style="background: #f44336; margin-top: 10px;">Remove</button>
            </div>
        `).join('');
    }
    
    removeNVRInfo(idx) {
        this.scanResults.nvr_dvr_info.splice(idx, 1);
        this.saveToStorage();
        this.displayNVRInfo();
    }
    
    removeWorkLog(idx) {
        this.scanResults.work_logs.splice(idx, 1);
        this.saveToStorage();
        this.displayWorkLogs();
    }
    
    removeRecommendation(idx) {
        this.scanResults.recommendations.splice(idx, 1);
        this.saveToStorage();
        this.displayRecommendations();
    }
    
    removeCustomField(idx) {
        this.scanResults.custom_fields.splice(idx, 1);
        this.saveToStorage();
        this.displayCustomFields();
    }
}

// Global scanner instance
const scanner = new FieldScanner();

// Network scanning functions
async function startNetworkScan() {
    const networkRange = document.getElementById('networkRange').value || '192.168.1';
    const scanProgress = document.getElementById('scanProgress');
    const scanStatus = document.getElementById('scanStatus');
    
    scanProgress.classList.remove('hidden');
    
    // Update site info
    scanner.scanResults.site_info = {
        name: document.getElementById('siteName').value,
        address: document.getElementById('siteAddress').value,
        technician: document.getElementById('techName').value,
        customer_contact: document.getElementById('customerContact').value,
        scan_date: new Date().toISOString()
    };
    
    // Clear previous scan results
    scanner.scanResults.devices = [];
    
    // Simulate network scanning
    const totalHosts = 254;
    let scannedHosts = 0;
    
    // Simulate finding some common devices
    const commonDevices = [
        { ip: `${networkRange}.1`, type: 'Router/Gateway', manufacturer: 'Unknown' },
        { ip: `${networkRange}.10`, type: 'Network Switch', manufacturer: 'Cisco' },
        { ip: `${networkRange}.100`, type: 'IP Camera', manufacturer: 'Axis' },
        { ip: `${networkRange}.101`, type: 'IP Camera', manufacturer: 'Hikvision' },
        { ip: `${networkRange}.50`, type: 'Access Control Panel', manufacturer: 'HID' }
    ];
    
    for (let i = 1; i <= totalHosts; i++) {
        setTimeout(() => {
            scannedHosts++;
            scanStatus.textContent = `${scannedHosts}/${totalHosts}`;
            
            // Simulate finding devices
            const foundDevice = commonDevices.find(d => d.ip === `${networkRange}.${i}`);
            if (foundDevice) {
                const device = {
                    ip: foundDevice.ip,
                    hostname: `device-${i}`,
                    device_type: foundDevice.type,
                    manufacturer: foundDevice.manufacturer,
                    status: 'Online',
                    discovered_method: 'Network Scan',
                    open_ports: foundDevice.type.includes('Camera') ? ['80/HTTP', '554/RTSP'] : ['80/HTTP'],
                    scan_timestamp: new Date().toISOString()
                };
                
                scanner.scanResults.devices.push(device);
                scanner.displayDevices();
            }
            
            if (scannedHosts === totalHosts) {
                scanProgress.classList.add('hidden');
                scanner.saveToStorage();
                alert(`Network scan complete! Found ${scanner.scanResults.devices.length} devices.`);
            }
        }, i * 10);
    }
}

// Manual device entry
function addManualDevice() {
    const device = {
        device_id: `MANUAL-${Date.now()}`,
        device_type: document.getElementById('deviceType').value,
        ip: document.getElementById('deviceIP').value,
        location: {
            zone: document.getElementById('deviceLocation').value
        },
        manufacturer: document.getElementById('deviceManufacturer').value,
        model: document.getElementById('deviceModel').value,
        notes: document.getElementById('deviceNotes').value,
        cable_run: document.getElementById('cableRun').value,
        tech_added: true,
        add_date: new Date().toISOString()
    };
    
    if (device.device_type.toLowerCase().includes('camera')) {
        device.camera_details = {
            horizon_description: document.getElementById('cameraView').value
        };
    }
    
    scanner.scanResults.manual_entries.push(device);
    scanner.displayDevices();
    scanner.saveToStorage();
    
    document.getElementById('deviceIP').value = '';
    document.getElementById('deviceLocation').value = '';
    document.getElementById('deviceManufacturer').value = '';
    document.getElementById('deviceModel').value = '';
    document.getElementById('cameraView').value = '';
    document.getElementById('cableRun').value = '';
    document.getElementById('deviceNotes').value = '';
    
    alert('Device added successfully!');
}

// NVR/DVR Info
function addNVRInfo() {
    const nvr = {
        name: document.getElementById('nvrName').value,
        manufacturer: document.getElementById('nvrManufacturer').value,
        model: document.getElementById('nvrModel').value,
        ip: document.getElementById('nvrIP').value,
        login: document.getElementById('nvrLogin').value,
        password: btoa(document.getElementById('nvrPassword').value), // Simple encoding
        channels: document.getElementById('nvrChannels').value,
        storage: document.getElementById('nvrStorage').value,
        specs: document.getElementById('nvrSpecs').value,
        add_date: new Date().toISOString()
    };
    
    scanner.scanResults.nvr_dvr_info.push(nvr);
    scanner.displayNVRInfo();
    scanner.saveToStorage();
    
    document.getElementById('nvrName').value = '';
    document.getElementById('nvrManufacturer').value = '';
    document.getElementById('nvrModel').value = '';
    document.getElementById('nvrIP').value = '';
    document.getElementById('nvrLogin').value = '';
    document.getElementById('nvrPassword').value = '';
    document.getElementById('nvrChannels').value = '';
    document.getElementById('nvrStorage').value = '';
    document.getElementById('nvrSpecs').value = '';
    
    alert('NVR/DVR information added successfully!');
}

// Work Log Entry
function addWorkLog() {
    const workLog = {
        date: document.getElementById('workDate').value,
        work_type: document.getElementById('workType').value,
        description: document.getElementById('workDescription').value,
        technician: document.getElementById('workTechnician').value,
        hours: document.getElementById('workHours').value,
        timestamp: new Date().toISOString()
    };
    
    scanner.scanResults.work_logs.push(workLog);
    scanner.displayWorkLogs();
    scanner.saveToStorage();
    
    document.getElementById('workDate').value = '';
    document.getElementById('workDescription').value = '';
    document.getElementById('workTechnician').value = '';
    document.getElementById('workHours').value = '';
    
    alert('Work log entry added successfully!');
}

// Recommendations
function addRecommendation() {
    const rec = {
        type: document.getElementById('recType').value,
        priority: document.getElementById('recPriority').value,
        description: document.getElementById('recDescription').value,
        estimated_cost: document.getElementById('recEstimatedCost').value,
        timestamp: new Date().toISOString()
    };
    
    scanner.scanResults.recommendations.push(rec);
    scanner.displayRecommendations();
    scanner.saveToStorage();
    
    document.getElementById('recDescription').value = '';
    document.getElementById('recEstimatedCost').value = '';
    
    alert('Recommendation added successfully!');
}

// Custom Fields
function addCustomField() {
    const field = {
        name: document.getElementById('customFieldName').value,
        value: document.getElementById('customFieldValue').value,
        timestamp: new Date().toISOString()
    };
    
    scanner.scanResults.custom_fields.push(field);
    scanner.displayCustomFields();
    scanner.saveToStorage();
    
    document.getElementById('customFieldName').value = '';
    document.getElementById('customFieldValue').value = '';
    
    alert('Custom field added successfully!');
}

// Photo capture
function capturePhoto() {
    const input = document.getElementById('photoInput');
    input.click();
    
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                console.log('Photo captured:', e.target.result.substring(0, 50) + '...');
                alert('Photo captured! (Feature would store/attach to current device)');
            };
            reader.readAsDataURL(file);
        }
    };
}

// Export functions
function exportJSON() {
    const data = JSON.stringify(scanner.scanResults, null, 2);
    downloadFile(data, 'site-documentation.json', 'application/json');
}

function exportCSV() {
    const allDevices = [...scanner.scanResults.devices, ...scanner.scanResults.manual_entries];
    
    const headers = ['Device Type', 'IP Address', 'Location', 'Manufacturer', 'Model', 'Status', 'Notes'];
    const rows = allDevices.map(device => [
        device.device_type || 'Unknown',
        device.ip || 'N/A',
        device.location?.zone || device.location || 'Unknown',
        device.manufacturer || 'Unknown',
        device.model || 'Unknown',
        device.status || 'Manual Entry',
        device.notes || ''
    ]);
    
    const csvContent = [headers, ...rows]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n');
    
    downloadFile(csvContent, 'site-devices.csv', 'text/csv');
}

function exportHTML() {
    const allDevices = [...scanner.scanResults.devices, ...scanner.scanResults.manual_entries];
    const siteInfo = scanner.scanResults.site_info;
    
    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Site Documentation - ${siteInfo.name || 'Unknown Site'}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .header { background: #2196F3; color: white; padding: 20px; margin-bottom: 20px; border-radius: 5px; }
        .section { background: white; margin: 20px 0; padding: 20px; border-radius: 5px; }
        .device { border: 1px solid #ddd; margin: 10px 0; padding: 15px; border-radius: 5px; }
        .device h3 { color: #2196F3; margin-top: 0; }
        .work-log { border-left: 4px solid #4CAF50; padding: 15px; margin: 10px 0; }
        .recommendation { border-left: 4px solid #ff9800; padding: 15px; margin: 10px 0; }
        .critical { border-left-color: #f44336; }
        .high { border-left-color: #ff9800; }
        .medium { border-left-color: #ffc107; }
        .low { border-left-color: #4caf50; }
        @media print { .device { page-break-inside: avoid; } }
    </style>
</head>
<body>
    <div class="header">
        <h1>Site Documentation Report</h1>
        <p><strong>Site:</strong> ${siteInfo.name || 'Unknown'}</p>
        <p><strong>Address:</strong> ${siteInfo.address || 'Unknown'}</p>
        <p><strong>Technician:</strong> ${siteInfo.technician || 'Unknown'}</p>
        <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
    </div>
    
    <div class="section">
        <h2>📊 Summary</h2>
        <p><strong>Total Devices:</strong> ${allDevices.length}</p>
        <p><strong>NVR/DVR Systems:</strong> ${scanner.scanResults.nvr_dvr_info.length}</p>
        <p><strong>Work Log Entries:</strong> ${scanner.scanResults.work_logs.length}</p>
        <p><strong>Recommendations:</strong> ${scanner.scanResults.recommendations.length}</p>
    </div>
    
    ${scanner.scanResults.nvr_dvr_info.length > 0 ? `
    <div class="section">
        <h2>🖥️ NVR/DVR Systems</h2>
        ${scanner.scanResults.nvr_dvr_info.map(nvr => `
            <div class="device">
                <h3>${nvr.name}</h3>
                <p><strong>Manufacturer:</strong> ${nvr.manufacturer}</p>
                <p><strong>Model:</strong> ${nvr.model}</p>
                <p><strong>IP Address:</strong> ${nvr.ip}</p>
                <p><strong>Channels:</strong> ${nvr.channels}</p>
                <p><strong>Storage:</strong> ${nvr.storage}</p>
                <p><strong>Specs:</strong> ${nvr.specs}</p>
            </div>
        `).join('')}
    </div>
    ` : ''}
    
    <div class="section">
        <h2>📹 Device Details</h2>
        ${allDevices.map(device => `
            <div class="device">
                <h3>${device.device_type || 'Unknown'} - ${device.ip || 'No IP'}</h3>
                <p><strong>Location:</strong> ${device.location?.zone || device.location || 'Unknown'}</p>
                <p><strong>Manufacturer:</strong> ${device.manufacturer || 'Unknown'}</p>
                <p><strong>Model:</strong> ${device.model || 'Unknown'}</p>
                ${device.status ? `<p><strong>Status:</strong> ${device.status}</p>` : ''}
                ${device.camera_details?.horizon_description ? `<p><strong>Camera View:</strong> ${device.camera_details.horizon_description}</p>` : ''}
                ${device.cable_run ? `<p><strong>Cable Run:</strong> ${device.cable_run}</p>` : ''}
                ${device.notes ? `<p><strong>Notes:</strong> ${device.notes}</p>` : ''}
            </div>
        `).join('')}
    </div>
    
    ${scanner.scanResults.work_logs.length > 0 ? `
    <div class="section">
        <h2>✅ Work Log</h2>
        ${scanner.scanResults.work_logs.map(log => `
            <div class="work-log">
                <h3>${log.work_type} - ${log.date}</h3>
                <p><strong>Technician:</strong> ${log.technician}</p>
                <p><strong>Hours:</strong> ${log.hours}</p>
                <p><strong>Description:</strong> ${log.description}</p>
            </div>
        `).join('')}
    </div>
    ` : ''}
    
    ${scanner.scanResults.recommendations.length > 0 ? `
    <div class="section">
        <h2>⚠️ Recommendations</h2>
        ${scanner.scanResults.recommendations.map(rec => `
            <div class="recommendation ${rec.priority.toLowerCase()}">
                <h3>${rec.type} - ${rec.priority}</h3>
                <p><strong>Description:</strong> ${rec.description}</p>
                <p><strong>Estimated Cost:</strong> ${rec.estimated_cost}</p>
            </div>
        `).join('')}
    </div>
    ` : ''}
    
    ${scanner.scanResults.custom_fields.length > 0 ? `
    <div class="section">
        <h2>📝 Custom Information</h2>
        ${scanner.scanResults.custom_fields.map(field => `
            <div>
                <h3>${field.name}</h3>
                <p>${field.value}</p>
            </div>
        `).join('')}
    </div>
    ` : ''}
</body>
</html>`;
    
    downloadFile(html, 'site-report.html', 'text/html');
}

function exportFolder() {
    const folderName = document.getElementById('exportFolder').value || 'Site_Documentation';
    
    // Create a comprehensive export with all data
    const exports = {
        'site-documentation.json': JSON.stringify(scanner.scanResults, null, 2),
        'devices.csv': generateDeviceCSV(),
        'work-logs.csv': generateWorkLogCSV(),
        'recommendations.csv': generateRecommendationCSV(),
        'site-report.html': generateHTMLReport()
    };
    
    // For browser, we'll create a zip-like structure by downloading each file
    // In a real app, this would create an actual folder structure
    alert(`Export folder "${folderName}" would contain:\n\n` +
          Object.keys(exports).join('\n') +
          '\n\nDownloading individual files...');
    
    // Download each file
    downloadFile(exports['site-documentation.json'], `${folderName}/site-documentation.json`, 'application/json');
    setTimeout(() => downloadFile(exports['devices.csv'], `${folderName}/devices.csv`, 'text/csv'), 500);
    setTimeout(() => downloadFile(exports['work-logs.csv'], `${folderName}/work-logs.csv`, 'text/csv'), 1000);
    setTimeout(() => downloadFile(exports['recommendations.csv'], `${folderName}/recommendations.csv`, 'text/csv'), 1500);
    setTimeout(() => downloadFile(exports['site-report.html'], `${folderName}/site-report.html`, 'text/html'), 2000);
}

function generateDeviceCSV() {
    const allDevices = [...scanner.scanResults.devices, ...scanner.scanResults.manual_entries];
    const headers = ['Device Type', 'IP Address', 'Location', 'Manufacturer', 'Model', 'Status', 'Notes'];
    const rows = allDevices.map(device => [
        device.device_type || 'Unknown',
        device.ip || 'N/A',
        device.location?.zone || device.location || 'Unknown',
        device.manufacturer || 'Unknown',
        device.model || 'Unknown',
        device.status || 'Manual Entry',
        device.notes || ''
    ]);
    
    return [headers, ...rows]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n');
}

function generateWorkLogCSV() {
    const headers = ['Date', 'Work Type', 'Technician', 'Hours', 'Description'];
    const rows = scanner.scanResults.work_logs.map(log => [
        log.date,
        log.work_type,
        log.technician,
        log.hours,
        log.description
    ]);
    
    return [headers, ...rows]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n');
}

function generateRecommendationCSV() {
    const headers = ['Type', 'Priority', 'Description', 'Estimated Cost'];
    const rows = scanner.scanResults.recommendations.map(rec => [
        rec.type,
        rec.priority,
        rec.description,
        rec.estimated_cost
    ]);
    
    return [headers, ...rows]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n');
}

function generateHTMLReport() {
    // Reuse the HTML export logic
    const allDevices = [...scanner.scanResults.devices, ...scanner.scanResults.manual_entries];
    const siteInfo = scanner.scanResults.site_info;
    
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Site Documentation - ${siteInfo.name || 'Unknown Site'}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { background: #2196F3; color: white; padding: 20px; }
        .section { margin: 20px 0; padding: 20px; border: 1px solid #ddd; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Site Documentation Report</h1>
        <p>Site: ${siteInfo.name || 'Unknown'}</p>
        <p>Generated: ${new Date().toLocaleString()}</p>
    </div>
    <div class="section">
        <h2>Devices: ${allDevices.length}</h2>
        <h2>NVR/DVR Systems: ${scanner.scanResults.nvr_dvr_info.length}</h2>
        <h2>Work Logs: ${scanner.scanResults.work_logs.length}</h2>
        <h2>Recommendations: ${scanner.scanResults.recommendations.length}</h2>
    </div>
</body>
</html>`;
}

function shareResults() {
    if (navigator.share) {
        const data = JSON.stringify(scanner.scanResults, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const file = new File([blob], 'site-documentation.json', { type: 'application/json' });
        
        navigator.share({
            title: 'Site Documentation',
            text: 'CCTV/IT site documentation results',
            files: [file]
        });
    } else {
        const data = JSON.stringify(scanner.scanResults, null, 2);
        navigator.clipboard.writeText(data).then(() => {
            alert('Results copied to clipboard!');
        });
    }
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    console.log('CCTV/IT Field Scanner loaded');
    scanner.updateUI();
    
    // Set today's date as default for work log
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('workDate').value = today;
});