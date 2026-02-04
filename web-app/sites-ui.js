// Site Manager UI Logic

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    displaySites();
    displayRecentSites();
});

// Display all sites
function displaySites() {
    const container = document.getElementById('sitesContainer');
    const emptyState = document.getElementById('emptyState');
    const sites = siteManager.getAllSites();
    
    if (sites.length === 0) {
        container.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    container.innerHTML = sites.map(site => `
        <div class="site-card ${siteManager.currentSite?.id === site.id ? 'active' : ''}">
            <h3>${site.name}</h3>
            <p>${site.address}</p>
            
            <div class="site-info">
                <strong>Created:</strong> ${new Date(site.created).toLocaleDateString()}<br>
                <strong>Modified:</strong> ${new Date(site.modified).toLocaleDateString()}<br>
                <strong>Devices:</strong> ${site.data.devices.length + site.data.manual_entries.length}<br>
                <strong>NVR/DVR:</strong> ${site.data.nvr_dvr_info.length}
            </div>
            
            <div class="site-actions">
                <button class="success" onclick="openSite('${site.id}')">📂 Open</button>
                <button onclick="duplicateSite('${site.id}')">📋 Duplicate</button>
                <button class="secondary" onclick="exportSite('${site.id}')">📤 Export</button>
                <button class="secondary" onclick="deleteSiteConfirm('${site.id}')" style="background: #f44336;">🗑️ Delete</button>
            </div>
        </div>
    `).join('');
}

// Display recent sites
function displayRecentSites() {
    const recentContainer = document.getElementById('recentSites');
    const recentList = document.getElementById('recentList');
    const recent = siteManager.getRecentSites();
    
    if (recent.length === 0) {
        recentContainer.style.display = 'none';
        return;
    }
    
    recentContainer.style.display = 'block';
    recentList.innerHTML = recent.map(site => `
        <li onclick="openSite('${site.id}')">
            <strong>${site.name}</strong>
            <small>${site.address}</small>
            <small>Modified: ${new Date(site.modified).toLocaleDateString()}</small>
        </li>
    `).join('');
}

// Search sites
function searchSites() {
    const query = document.getElementById('searchInput').value;
    const container = document.getElementById('sitesContainer');
    const emptyState = document.getElementById('emptyState');
    
    if (!query) {
        displaySites();
        return;
    }
    
    const results = siteManager.searchSites(query);
    
    if (results.length === 0) {
        container.innerHTML = '';
        emptyState.style.display = 'block';
        emptyState.innerHTML = '<h2>No sites found</h2><p>Try a different search term</p>';
        return;
    }
    
    emptyState.style.display = 'none';
    
    container.innerHTML = results.map(site => `
        <div class="site-card">
            <h3>${site.name}</h3>
            <p>${site.address}</p>
            
            <div class="site-info">
                <strong>Created:</strong> ${new Date(site.created).toLocaleDateString()}<br>
                <strong>Modified:</strong> ${new Date(site.modified).toLocaleDateString()}<br>
                <strong>Devices:</strong> ${site.data.devices.length + site.data.manual_entries.length}
            </div>
            
            <div class="site-actions">
                <button class="success" onclick="openSite('${site.id}')">📂 Open</button>
                <button onclick="duplicateSite('${site.id}')">📋 Duplicate</button>
                <button class="secondary" onclick="exportSite('${site.id}')">📤 Export</button>
            </div>
        </div>
    `).join('');
}

// Open site
function openSite(siteId) {
    const site = siteManager.loadSite(siteId);
    if (site) {
        // Store current site in session storage
        sessionStorage.setItem('currentSiteId', siteId);
        sessionStorage.setItem('currentSiteData', JSON.stringify(site.data));
        
        // Redirect to scanner
        window.location.href = 'index.html';
    }
}

// Show new site dialog
function showNewSiteDialog() {
    document.getElementById('newSiteModal').classList.add('active');
}

// Create new site (quick)
function createNewSite() {
    const name = document.getElementById('newSiteName').value;
    const address = document.getElementById('newSiteAddress').value;
    
    if (!name || !address) {
        alert('Please enter site name and address');
        return;
    }
    
    const newSite = siteManager.createNewSite(name, address);
    closeModal('newSiteModal');
    
    // Clear inputs
    document.getElementById('newSiteName').value = '';
    document.getElementById('newSiteAddress').value = '';
    
    // Refresh display
    displaySites();
    displayRecentSites();
    
    // Open the new site
    openSite(newSite.id);
}

// Duplicate site
function duplicateSite(siteId) {
    const newSite = siteManager.duplicateSite(siteId);
    if (newSite) {
        alert(`Site duplicated: ${newSite.name}`);
        displaySites();
        displayRecentSites();
    }
}

// Export site
function exportSite(siteId) {
    const data = siteManager.exportSite(siteId);
    if (data) {
        const site = siteManager.sites.find(s => s.id === siteId);
        downloadFile(data, `${site.name}_export.json`, 'application/json');
    }
}

// Delete site with confirmation
function deleteSiteConfirm(siteId) {
    const site = siteManager.sites.find(s => s.id === siteId);
    if (confirm(`Are you sure you want to delete "${site.name}"? This cannot be undone.`)) {
        siteManager.deleteSite(siteId);
        displaySites();
        displayRecentSites();
        alert('Site deleted');
    }
}

// Wizard functions
function openWizard() {
    siteWizard.reset();
    document.getElementById('wizardModal').classList.add('active');
    renderWizardStep();
}

function renderWizardStep() {
    const step = siteWizard.getCurrentStep();
    const progress = siteWizard.getProgress();
    const container = document.getElementById('wizardSteps');
    
    // Update progress
    document.getElementById('progressFill').style.width = progress.percentage + '%';
    document.getElementById('progressText').textContent = `Step ${progress.current} of ${progress.total}`;
    
    // Update buttons
    document.getElementById('prevBtn').style.display = siteWizard.isFirstStep() ? 'none' : 'block';
    document.getElementById('nextBtn').style.display = siteWizard.isLastStep() ? 'none' : 'block';
    document.getElementById('finishBtn').style.display = siteWizard.isLastStep() ? 'block' : 'none';
    
    // Render step content
    let html = `
        <div class="wizard-step active">
            <h2>${step.title}</h2>
            <p>${step.description}</p>
    `;
    
    if (step.id === 'welcome') {
        html += `
            <div style="text-align: center; padding: 40px 0;">
                <p style="font-size: 48px; margin-bottom: 20px;">✨</p>
                <p style="font-size: 18px; color: #666;">Welcome to the Site Wizard!</p>
                <p style="color: #999; margin-top: 10px;">This wizard will guide you through setting up a new site documentation project.</p>
                <p style="color: #999; margin-top: 10px;">It should take about 5-10 minutes to complete.</p>
            </div>
        `;
    } else if (step.id === 'review') {
        const summary = siteWizard.getSummary();
        html += `
            <div class="wizard-summary">
                <h3>Site Information</h3>
                <div class="summary-item">
                    <strong>Site Name:</strong>
                    <span>${summary.siteName}</span>
                </div>
                <div class="summary-item">
                    <strong>Address:</strong>
                    <span>${summary.siteAddress}</span>
                </div>
                <div class="summary-item">
                    <strong>Technician:</strong>
                    <span>${summary.technician}</span>
                </div>
                <div class="summary-item">
                    <strong>Customer:</strong>
                    <span>${summary.customer}</span>
                </div>
            </div>
            
            <div class="wizard-summary">
                <h3>Systems</h3>
                ${summary.systems.cctv ? '<span class="badge">CCTV</span>' : ''}
                ${summary.systems.access ? '<span class="badge">Access Control</span>' : ''}
                ${summary.systems.intercom ? '<span class="badge">Intercom</span>' : ''}
                ${summary.systems.automation ? '<span class="badge">Automation</span>' : ''}
                ${summary.systems.fireAlarm ? '<span class="badge">Fire Alarm</span>' : ''}
            </div>
            
            <div class="wizard-summary">
                <h3>Device Count</h3>
                <div class="summary-item">
                    <strong>Cameras:</strong>
                    <span>${summary.devices.cameras}</span>
                </div>
                <div class="summary-item">
                    <strong>Access Panels:</strong>
                    <span>${summary.devices.accessPanels}</span>
                </div>
                <div class="summary-item">
                    <strong>NVR/DVR Systems:</strong>
                    <span>${summary.nvr.count}</span>
                </div>
            </div>
            
            <p style="text-align: center; color: #999; margin-top: 20px;">Click "Create Site" to finish</p>
        `;
    } else {
        // Render form fields
        html += '<div>';
        step.fields.forEach(field => {
            const value = siteWizard.getFieldValue(field.name) || '';
            
            if (field.type === 'checkbox') {
                html += `
                    <div class="form-group">
                        <label>
                            <input type="checkbox" name="${field.name}" ${value ? 'checked' : ''} 
                                   onchange="siteWizard.setFieldValue('${field.name}', this.checked)">
                            ${field.label}
                        </label>
                    </div>
                `;
            } else if (field.type === 'select') {
                html += `
                    <div class="form-group">
                        <label for="${field.name}">${field.label}</label>
                        <select id="${field.name}" name="${field.name}" 
                                onchange="siteWizard.setFieldValue('${field.name}', this.value)">
                            <option value="">Select...</option>
                            ${field.options.map(opt => `<option value="${opt}" ${value === opt ? 'selected' : ''}>${opt}</option>`).join('')}
                        </select>
                    </div>
                `;
            } else {
                html += `
                    <div class="form-group">
                        <label for="${field.name}">${field.label}${field.required ? ' *' : ''}</label>
                        <input type="${field.type}" id="${field.name}" name="${field.name}" 
                               placeholder="${field.placeholder || ''}" value="${value}"
                               onchange="siteWizard.setFieldValue('${field.name}', this.value)"
                               ${field.required ? 'required' : ''}>
                    </div>
                `;
            }
        });
        html += '</div>';
    }
    
    html += '</div>';
    container.innerHTML = html;
}

function nextWizardStep() {
    siteWizard.nextStep();
    renderWizardStep();
}

function previousWizardStep() {
    siteWizard.previousStep();
    renderWizardStep();
}

function finishWizard() {
    const summary = siteWizard.getSummary();
    
    // Create site with wizard data
    const newSite = siteManager.createNewSite(summary.siteName, summary.siteAddress);
    
    // Populate with wizard data
    newSite.data.site_info = {
        name: summary.siteName,
        address: summary.siteAddress,
        technician: summary.technician,
        customer_contact: summary.customer
    };
    
    newSite.data.custom_fields = [
        {
            name: 'Systems at Site',
            value: Object.entries(summary.systems)
                .filter(([_, v]) => v)
                .map(([k, _]) => k)
                .join(', '),
            timestamp: new Date().toISOString()
        },
        {
            name: 'Device Summary',
            value: `Cameras: ${summary.devices.cameras}, Access Panels: ${summary.devices.accessPanels}, NVR/DVR: ${summary.nvr.count}`,
            timestamp: new Date().toISOString()
        }
    ];
    
    siteManager.saveSitesList();
    
    // Close wizard
    closeModal('wizardModal');
    
    // Refresh display
    displaySites();
    displayRecentSites();
    
    alert(`Site "${summary.siteName}" created successfully!`);
    
    // Open the new site
    openSite(newSite.id);
}

// Modal functions
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Download file helper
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

// Go to scanner
function goToScanner() {
    window.location.href = 'index.html';
}