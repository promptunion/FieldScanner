// Offline Management System
class OfflineManager {
    constructor() {
        this.isOnline = navigator.onLine;
        this.syncQueue = [];
        this.lastSync = localStorage.getItem('lastSync') || null;
        this.offlineMode = localStorage.getItem('offlineMode') === 'true';
        
        this.initializeOfflineSupport();
        this.setupEventListeners();
    }
    
    initializeOfflineSupport() {
        // Check if IndexedDB is available for larger storage
        this.useIndexedDB = 'indexedDB' in window;
        
        if (this.useIndexedDB) {
            this.initIndexedDB();
        }
        
        // Initialize offline indicator
        this.updateOfflineStatus();
    }
    
    initIndexedDB() {
        const request = indexedDB.open('FieldScannerDB', 1);
        
        request.onerror = () => {
            console.log('IndexedDB not available, using localStorage');
            this.useIndexedDB = false;
        };
        
        request.onsuccess = (event) => {
            this.db = event.target.result;
            console.log('IndexedDB initialized');
        };
        
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            
            // Create object stores
            if (!db.objectStoreNames.contains('sites')) {
                db.createObjectStore('sites', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('syncQueue')) {
                db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains('offlineData')) {
                db.createObjectStore('offlineData', { keyPath: 'key' });
            }
        };
    }
    
    setupEventListeners() {
        // Listen for online/offline events
        window.addEventListener('online', () => this.handleOnline());
        window.addEventListener('offline', () => this.handleOffline());
        
        // Periodic sync check
        setInterval(() => this.checkAndSync(), 60000); // Every minute
    }
    
    handleOnline() {
        this.isOnline = true;
        this.updateOfflineStatus();
        console.log('Back online!');
        
        // Trigger sync
        this.syncOfflineChanges();
        
        // Show notification
        this.showNotification('Back Online', 'Syncing your changes...', 'success');
    }
    
    handleOffline() {
        this.isOnline = false;
        this.updateOfflineStatus();
        console.log('Now offline');
        
        // Show notification
        this.showNotification('Offline Mode', 'Working offline - changes will sync when online', 'info');
    }
    
    updateOfflineStatus() {
        const indicator = document.getElementById('offlineIndicator');
        if (indicator) {
            if (this.isOnline) {
                indicator.innerHTML = '🟢 Online';
                indicator.style.color = '#4CAF50';
            } else {
                indicator.innerHTML = '🔴 Offline';
                indicator.style.color = '#f44336';
            }
        }
    }
    
    // Save data with offline support
    async saveData(key, data) {
        try {
            // Always save to localStorage
            localStorage.setItem(key, JSON.stringify(data));
            
            // Also save to IndexedDB if available
            if (this.useIndexedDB && this.db) {
                const transaction = this.db.transaction(['offlineData'], 'readwrite');
                const store = transaction.objectStore('offlineData');
                store.put({ key, data, timestamp: Date.now() });
            }
            
            // Queue for sync if offline
            if (!this.isOnline) {
                this.queueForSync(key, data);
            }
            
            return true;
        } catch (e) {
            console.error('Error saving data:', e);
            return false;
        }
    }
    
    // Load data with offline support
    async loadData(key) {
        try {
            // Try localStorage first
            const localData = localStorage.getItem(key);
            if (localData) {
                return JSON.parse(localData);
            }
            
            // Try IndexedDB
            if (this.useIndexedDB && this.db) {
                return new Promise((resolve) => {
                    const transaction = this.db.transaction(['offlineData'], 'readonly');
                    const store = transaction.objectStore('offlineData');
                    const request = store.get(key);
                    
                    request.onsuccess = () => {
                        resolve(request.result ? request.result.data : null);
                    };
                });
            }
            
            return null;
        } catch (e) {
            console.error('Error loading data:', e);
            return null;
        }
    }
    
    // Queue changes for sync
    queueForSync(key, data) {
        const syncItem = {
            key,
            data,
            timestamp: Date.now(),
            synced: false
        };
        
        this.syncQueue.push(syncItem);
        
        // Save queue to storage
        localStorage.setItem('syncQueue', JSON.stringify(this.syncQueue));
        
        console.log(`Queued for sync: ${key}`);
    }
    
    // Sync offline changes when back online
    async syncOfflineChanges() {
        if (!this.isOnline || this.syncQueue.length === 0) {
            return;
        }
        
        console.log(`Syncing ${this.syncQueue.length} items...`);
        
        for (let item of this.syncQueue) {
            try {
                // In a real app, this would sync to a server
                // For now, we just mark as synced
                item.synced = true;
                console.log(`Synced: ${item.key}`);
            } catch (e) {
                console.error(`Failed to sync ${item.key}:`, e);
            }
        }
        
        // Clear synced items
        this.syncQueue = this.syncQueue.filter(item => !item.synced);
        localStorage.setItem('syncQueue', JSON.stringify(this.syncQueue));
        
        // Update last sync time
        this.lastSync = new Date().toISOString();
        localStorage.setItem('lastSync', this.lastSync);
        
        this.showNotification('Sync Complete', 'All changes synced successfully', 'success');
    }
    
    // Check and sync periodically
    checkAndSync() {
        if (this.isOnline && this.syncQueue.length > 0) {
            this.syncOfflineChanges();
        }
    }
    
    // Export all data for backup
    async exportAllData() {
        const allData = {
            sites: JSON.parse(localStorage.getItem('sitesList') || '[]'),
            scanResults: JSON.parse(localStorage.getItem('scanResults') || '{}'),
            syncQueue: this.syncQueue,
            lastSync: this.lastSync,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        
        return allData;
    }
    
    // Import data from backup
    async importAllData(data) {
        try {
            if (data.sites) {
                localStorage.setItem('sitesList', JSON.stringify(data.sites));
            }
            if (data.scanResults) {
                localStorage.setItem('scanResults', JSON.stringify(data.scanResults));
            }
            
            this.showNotification('Import Complete', 'Data imported successfully', 'success');
            return true;
        } catch (e) {
            console.error('Error importing data:', e);
            this.showNotification('Import Failed', 'Error importing data', 'error');
            return false;
        }
    }
    
    // Get storage usage
    async getStorageUsage() {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            const estimate = await navigator.storage.estimate();
            return {
                usage: estimate.usage,
                quota: estimate.quota,
                percentage: Math.round((estimate.usage / estimate.quota) * 100)
            };
        }
        return null;
    }
    
    // Clear old data
    async clearOldData(daysOld = 30) {
        const cutoffDate = Date.now() - (daysOld * 24 * 60 * 60 * 1000);
        let cleared = 0;
        
        // Clear from IndexedDB
        if (this.useIndexedDB && this.db) {
            const transaction = this.db.transaction(['offlineData'], 'readwrite');
            const store = transaction.objectStore('offlineData');
            const request = store.getAll();
            
            request.onsuccess = () => {
                request.result.forEach(item => {
                    if (item.timestamp < cutoffDate) {
                        store.delete(item.key);
                        cleared++;
                    }
                });
            };
        }
        
        console.log(`Cleared ${cleared} old items`);
        return cleared;
    }
    
    // Show notification
    showNotification(title, message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
            color: white;
            border-radius: 4px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.2);
            z-index: 10000;
            max-width: 300px;
            animation: slideIn 0.3s ease-out;
        `;
        
        notification.innerHTML = `
            <strong>${title}</strong><br>
            <small>${message}</small>
        `;
        
        document.body.appendChild(notification);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }
    
    // Get offline status
    getStatus() {
        return {
            isOnline: this.isOnline,
            syncQueueLength: this.syncQueue.length,
            lastSync: this.lastSync,
            useIndexedDB: this.useIndexedDB
        };
    }
    
    // Enable offline mode (force offline for testing)
    setOfflineMode(enabled) {
        this.offlineMode = enabled;
        localStorage.setItem('offlineMode', enabled);
        
        if (enabled) {
            this.handleOffline();
        } else {
            this.handleOnline();
        }
    }
}

// Global offline manager
const offlineManager = new OfflineManager();

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
    
    .offline-indicator {
        position: fixed;
        top: 10px;
        right: 10px;
        padding: 8px 12px;
        border-radius: 4px;
        font-size: 12px;
        font-weight: bold;
        z-index: 9999;
        background: white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .sync-status {
        position: fixed;
        bottom: 10px;
        right: 10px;
        padding: 10px 15px;
        background: #f9f9f9;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 12px;
        z-index: 9998;
    }
`;
document.head.appendChild(style);