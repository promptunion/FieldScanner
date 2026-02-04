// Site Management System
class SiteManager {
    constructor() {
        this.sites = [];
        this.currentSite = null;
        this.loadSitesList();
    }
    
    // Load all saved sites from storage
    loadSitesList() {
        const saved = localStorage.getItem('sitesList');
        if (saved) {
            this.sites = JSON.parse(saved);
        }
    }
    
    // Save sites list to storage
    saveSitesList() {
        localStorage.setItem('sitesList', JSON.stringify(this.sites));
    }
    
    // Create new site
    createNewSite(siteName, siteAddress) {
        const newSite = {
            id: `site_${Date.now()}`,
            name: siteName,
            address: siteAddress,
            created: new Date().toISOString(),
            modified: new Date().toISOString(),
            data: {
                site_info: {
                    name: siteName,
                    address: siteAddress,
                    technician: '',
                    customer_contact: ''
                },
                network_infrastructure: {},
                devices: [],
                manual_entries: [],
                nvr_dvr_info: [],
                work_logs: [],
                recommendations: [],
                custom_fields: [],
                cable_infrastructure: [],
                power_systems: [],
                service_info: {}
            }
        };
        
        this.sites.push(newSite);
        this.saveSitesList();
        return newSite;
    }
    
    // Load existing site
    loadSite(siteId) {
        const site = this.sites.find(s => s.id === siteId);
        if (site) {
            this.currentSite = site;
            site.modified = new Date().toISOString();
            this.saveSitesList();
            return site;
        }
        return null;
    }
    
    // Save current site data
    saveSite(siteData) {
        if (this.currentSite) {
            this.currentSite.data = siteData;
            this.currentSite.modified = new Date().toISOString();
            this.saveSitesList();
            return true;
        }
        return false;
    }
    
    // Auto-save (called periodically)
    autoSave(siteData) {
        if (this.currentSite) {
            this.currentSite.data = siteData;
            this.currentSite.modified = new Date().toISOString();
            this.saveSitesList();
        }
    }
    
    // Delete site
    deleteSite(siteId) {
        const index = this.sites.findIndex(s => s.id === siteId);
        if (index > -1) {
            this.sites.splice(index, 1);
            this.saveSitesList();
            if (this.currentSite?.id === siteId) {
                this.currentSite = null;
            }
            return true;
        }
        return false;
    }
    
    // Get all sites
    getAllSites() {
        return this.sites.sort((a, b) => 
            new Date(b.modified) - new Date(a.modified)
        );
    }
    
    // Get recent sites (last 5)
    getRecentSites() {
        return this.getAllSites().slice(0, 5);
    }
    
    // Export site as file
    exportSite(siteId) {
        const site = this.sites.find(s => s.id === siteId);
        if (site) {
            return JSON.stringify(site, null, 2);
        }
        return null;
    }
    
    // Import site from file
    importSite(jsonData) {
        try {
            const site = JSON.parse(jsonData);
            // Validate site structure
            if (site.id && site.name && site.data) {
                // Check if site already exists
                const existing = this.sites.find(s => s.id === site.id);
                if (existing) {
                    // Update existing
                    Object.assign(existing, site);
                } else {
                    // Add new
                    this.sites.push(site);
                }
                this.saveSitesList();
                return site;
            }
        } catch (e) {
            console.error('Import failed:', e);
        }
        return null;
    }
    
    // Duplicate site
    duplicateSite(siteId) {
        const site = this.sites.find(s => s.id === siteId);
        if (site) {
            const newSite = {
                ...JSON.parse(JSON.stringify(site)),
                id: `site_${Date.now()}`,
                name: `${site.name} (Copy)`,
                created: new Date().toISOString(),
                modified: new Date().toISOString()
            };
            this.sites.push(newSite);
            this.saveSitesList();
            return newSite;
        }
        return null;
    }
    
    // Search sites
    searchSites(query) {
        const q = query.toLowerCase();
        return this.sites.filter(site =>
            site.name.toLowerCase().includes(q) ||
            site.address.toLowerCase().includes(q)
        );
    }
}

// Global site manager
const siteManager = new SiteManager();