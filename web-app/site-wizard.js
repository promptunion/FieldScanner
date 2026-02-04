// Site Wizard - Step-by-step guided setup
class SiteWizard {
    constructor() {
        this.currentStep = 0;
        this.wizardData = {};
        this.steps = [
            {
                id: 'welcome',
                title: 'Welcome to Site Wizard',
                description: 'Let\'s set up your site documentation step by step',
                fields: []
            },
            {
                id: 'site_basics',
                title: 'Site Information',
                description: 'Enter basic site details',
                fields: [
                    { name: 'siteName', label: 'Site Name', type: 'text', required: true, placeholder: 'Corporate Office Building A' },
                    { name: 'siteAddress', label: 'Site Address', type: 'text', required: true, placeholder: '123 Main St, Anytown, USA' },
                    { name: 'siteCity', label: 'City', type: 'text', required: false },
                    { name: 'siteState', label: 'State/Province', type: 'text', required: false }
                ]
            },
            {
                id: 'contact_info',
                title: 'Contact Information',
                description: 'Who should we contact about this site?',
                fields: [
                    { name: 'technicianName', label: 'Technician Name', type: 'text', required: true },
                    { name: 'technicianPhone', label: 'Technician Phone', type: 'tel', required: false },
                    { name: 'customerName', label: 'Customer Contact Name', type: 'text', required: true },
                    { name: 'customerPhone', label: 'Customer Phone', type: 'tel', required: false },
                    { name: 'customerEmail', label: 'Customer Email', type: 'email', required: false }
                ]
            },
            {
                id: 'network_info',
                title: 'Network Information',
                description: 'Document the network setup',
                fields: [
                    { name: 'networkRange', label: 'Network Range (e.g., 192.168.1)', type: 'text', required: false, placeholder: '192.168.1' },
                    { name: 'publicIP', label: 'Public IP Address', type: 'text', required: false },
                    { name: 'dnsServers', label: 'DNS Servers', type: 'text', required: false, placeholder: '8.8.8.8, 8.8.4.4' },
                    { name: 'hasVLAN', label: 'Uses VLANs?', type: 'checkbox', required: false }
                ]
            },
            {
                id: 'systems',
                title: 'Systems Overview',
                description: 'What systems are at this site?',
                fields: [
                    { name: 'hasCCTV', label: 'CCTV/Video Surveillance', type: 'checkbox', required: false },
                    { name: 'hasAccess', label: 'Access Control', type: 'checkbox', required: false },
                    { name: 'hasIntercom', label: 'Intercom System', type: 'checkbox', required: false },
                    { name: 'hasAutomation', label: 'Building Automation', type: 'checkbox', required: false },
                    { name: 'hasFireAlarm', label: 'Fire Alarm System', type: 'checkbox', required: false }
                ]
            },
            {
                id: 'nvr_info',
                title: 'NVR/DVR Systems',
                description: 'Document recording systems',
                fields: [
                    { name: 'nvrCount', label: 'Number of NVR/DVR Systems', type: 'number', required: false, min: 0 },
                    { name: 'nvrManufacturer', label: 'Primary Manufacturer', type: 'text', required: false, placeholder: 'Hikvision, Dahua, Axis, etc.' },
                    { name: 'totalChannels', label: 'Total Camera Channels', type: 'number', required: false, min: 0 },
                    { name: 'totalStorage', label: 'Total Storage Capacity', type: 'text', required: false, placeholder: '4TB, 8TB, etc.' }
                ]
            },
            {
                id: 'devices',
                title: 'Device Count',
                description: 'How many devices are at this site?',
                fields: [
                    { name: 'cameraCount', label: 'Number of Cameras', type: 'number', required: false, min: 0 },
                    { name: 'accessPanels', label: 'Access Control Panels', type: 'number', required: false, min: 0 },
                    { name: 'intercoms', label: 'Intercom Stations', type: 'number', required: false, min: 0 },
                    { name: 'switches', label: 'Network Switches', type: 'number', required: false, min: 0 }
                ]
            },
            {
                id: 'service_info',
                title: 'Service Details',
                description: 'Service and support information',
                fields: [
                    { name: 'serviceCompany', label: 'Service Company', type: 'text', required: false },
                    { name: 'servicePhone', label: 'Service Phone', type: 'tel', required: false },
                    { name: 'contractType', label: 'Contract Type', type: 'select', required: false, options: ['Maintenance', 'Support', 'Monitoring', 'Full Service', 'Other'] },
                    { name: 'warrantyExpiry', label: 'Warranty Expiry Date', type: 'date', required: false }
                ]
            },
            {
                id: 'review',
                title: 'Review & Create',
                description: 'Review your information before creating the site',
                fields: []
            }
        ];
    }
    
    getCurrentStep() {
        return this.steps[this.currentStep];
    }
    
    nextStep() {
        if (this.currentStep < this.steps.length - 1) {
            this.currentStep++;
            return this.getCurrentStep();
        }
        return null;
    }
    
    previousStep() {
        if (this.currentStep > 0) {
            this.currentStep--;
            return this.getCurrentStep();
        }
        return null;
    }
    
    setFieldValue(fieldName, value) {
        this.wizardData[fieldName] = value;
    }
    
    getFieldValue(fieldName) {
        return this.wizardData[fieldName];
    }
    
    getProgress() {
        return {
            current: this.currentStep + 1,
            total: this.steps.length,
            percentage: Math.round(((this.currentStep + 1) / this.steps.length) * 100)
        };
    }
    
    isLastStep() {
        return this.currentStep === this.steps.length - 1;
    }
    
    isFirstStep() {
        return this.currentStep === 0;
    }
    
    reset() {
        this.currentStep = 0;
        this.wizardData = {};
    }
    
    getSummary() {
        return {
            siteName: this.wizardData.siteName,
            siteAddress: this.wizardData.siteAddress,
            technician: this.wizardData.technicianName,
            customer: this.wizardData.customerName,
            systems: {
                cctv: this.wizardData.hasCCTV,
                access: this.wizardData.hasAccess,
                intercom: this.wizardData.hasIntercom,
                automation: this.wizardData.hasAutomation,
                fireAlarm: this.wizardData.hasFireAlarm
            },
            devices: {
                cameras: this.wizardData.cameraCount || 0,
                accessPanels: this.wizardData.accessPanels || 0,
                intercoms: this.wizardData.intercoms || 0,
                switches: this.wizardData.switches || 0
            },
            nvr: {
                count: this.wizardData.nvrCount || 0,
                manufacturer: this.wizardData.nvrManufacturer,
                totalChannels: this.wizardData.totalChannels || 0,
                totalStorage: this.wizardData.totalStorage
            }
        };
    }
}

// Global wizard instance
const siteWizard = new SiteWizard();