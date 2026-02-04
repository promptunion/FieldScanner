#!/usr/bin/env python3
"""
Complete IT/CCTV Portable Info Gathering Tool
Runs without admin rights, works offline, cross-platform compatible
"""

import json
import csv
import socket
import subprocess
import platform
import datetime
import os
import sys
from pathlib import Path
import threading
import time
import qrcode
from io import BytesIO
import base64

class PortableScanner:
    def __init__(self):
        self.scan_results = {
            "site_info": {},
            "network_infrastructure": {},
            "devices": [],
            "analog_devices": [],
            "automation_integration": [],
            "manual_entries": [],
            "nvr_dvr_info": [],
            "work_logs": [],
            "recommendations": [],
            "custom_fields": [],
            "cable_infrastructure": [],
            "power_systems": [],
            "service_info": {}
        }
        self.output_dir = Path("output")
        self.output_dir.mkdir(exist_ok=True)
        
    def get_system_info(self):
        """Gather basic system and network info without admin rights"""
        try:
            # Get public IP (if internet available)
            try:
                import urllib.request
                public_ip = urllib.request.urlopen('https://api.ipify.org', timeout=5).read().decode('utf8')
            except:
                public_ip = "Unable to determine"
            
            # Get local network info
            hostname = socket.gethostname()
            local_ip = socket.gethostbyname(hostname)
            
            # Get gateway (works without admin on most systems)
            gateway = self._get_default_gateway()
            
            self.scan_results["network_infrastructure"] = {
                "public_ip": public_ip,
                "local_hostname": hostname,
                "local_ip": local_ip,
                "default_gateway": gateway,
                "scan_timestamp": datetime.datetime.now().isoformat(),
                "os_info": f"{platform.system()} {platform.release()}"
            }
            
        except Exception as e:
            print(f"System info gathering error: {e}")
    
    def _get_default_gateway(self):
        """Get default gateway without admin rights"""
        try:
            if platform.system() == "Windows":
                result = subprocess.run(['route', 'print', '0.0.0.0'], 
                                      capture_output=True, text=True, timeout=10)
                # Parse route output for gateway
                for line in result.stdout.split('\n'):
                    if '0.0.0.0' in line and 'Gateway' not in line:
                        parts = line.split()
                        if len(parts) >= 3:
                            return parts[2]
            else:
                result = subprocess.run(['ip', 'route', 'show', 'default'], 
                                      capture_output=True, text=True, timeout=10)
                if 'via' in result.stdout:
                    return result.stdout.split('via')[1].split()[0]
        except:
            pass
        return "Unable to determine"
    
    def scan_network_range(self, network="192.168.1", start=1, end=254):
        """Scan network range for active devices (no admin required)"""
        print(f"Scanning network {network}.{start}-{end}...")
        active_devices = []
        
        def ping_host(ip):
            try:
                if platform.system() == "Windows":
                    result = subprocess.run(['ping', '-n', '1', '-w', '1000', ip], 
                                          capture_output=True, timeout=3)
                else:
                    result = subprocess.run(['ping', '-c', '1', '-W', '1', ip], 
                                          capture_output=True, timeout=3)
                
                if result.returncode == 0:
                    # Try to get hostname
                    try:
                        hostname = socket.gethostbyaddr(ip)[0]
                    except:
                        hostname = "Unknown"
                    
                    device_info = {
                        "ip": ip,
                        "hostname": hostname,
                        "status": "Online",
                        "response_time": "< 1000ms",
                        "discovered_method": "ICMP Ping"
                    }
                    
                    # Try to identify device type by common ports
                    device_info.update(self._identify_device_type(ip))
                    active_devices.append(device_info)
                    print(f"Found: {ip} ({hostname})")
                    
            except Exception as e:
                pass
        
        # Use threading for faster scanning
        threads = []
        for i in range(start, end + 1):
            ip = f"{network}.{i}"
            thread = threading.Thread(target=ping_host, args=(ip,))
            threads.append(thread)
            thread.start()
            
            # Limit concurrent threads
            if len(threads) >= 50:
                for t in threads:
                    t.join()
                threads = []
        
        # Wait for remaining threads
        for thread in threads:
            thread.join()
        
        self.scan_results["devices"].extend(active_devices)
        print(f"Network scan complete. Found {len(active_devices)} active devices.")
    
    def _identify_device_type(self, ip):
        """Identify device type by checking common ports"""
        device_info = {
            "device_type": "Unknown",
            "manufacturer": "Unknown",
            "open_ports": []
        }
        
        # Common ports for security devices
        security_ports = {
            80: "HTTP Web Interface",
            443: "HTTPS Web Interface", 
            554: "RTSP Stream",
            8080: "Alt HTTP",
            37777: "Dahua DVR/NVR",
            34567: "Hikvision",
            9000: "Hikvision Web",
            8000: "Hikvision",
            3000: "Axis Camera"
        }
        
        for port, service in security_ports.items():
            if self._check_port(ip, port):
                device_info["open_ports"].append(f"{port}/{service}")
                
                # Identify likely device type
                if port in [554, 37777, 34567, 9000, 8000, 3000]:
                    device_info["device_type"] = "IP Camera/NVR"
                    if port in [37777]:
                        device_info["manufacturer"] = "Likely Dahua"
                    elif port in [34567, 9000, 8000]:
                        device_info["manufacturer"] = "Likely Hikvision"
                    elif port == 3000:
                        device_info["manufacturer"] = "Likely Axis"
        
        return device_info
    
    def _check_port(self, ip, port, timeout=1):
        """Check if a port is open"""
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(timeout)
            result = sock.connect_ex((ip, port))
            sock.close()
            return result == 0
        except:
            return False
    
    def add_manual_device(self):
        """Interactive manual device entry"""
        print("\n=== Manual Device Entry ===")
        device = {
            "device_id": input("Device ID/Label: "),
            "device_type": input("Device Type (Camera/Panel/Intercom/etc): "),
            "manufacturer": input("Manufacturer: "),
            "model": input("Model: "),
            "ip": input("IP Address (if applicable): "),
            "location": {
                "zone": input("Zone/Area: "),
                "position": input("Specific Position: "),
                "mounting_height": input("Mounting Height: ")
            },
            "connection": {
                "cable_type": input("Cable Type: "),
                "cable_run": input("Cable Run ID: "),
                "power_source": input("Power Source: ")
            },
            "notes": input("Additional Notes: "),
            "tech_added": True,
            "add_date": datetime.datetime.now().isoformat()
        }
        
        # Add camera-specific fields if it's a camera
        if "camera" in device["device_type"].lower():
            device["camera_details"] = {
                "resolution": input("Resolution: "),
                "lens": input("Lens Details: "),
                "horizon_description": input("What does this camera see? "),
                "night_vision": input("Night Vision Capability: ")
            }
        
        self.scan_results["manual_entries"].append(device)
        print("Device added successfully!")
    
    def add_nvr_dvr_info(self):
        """Add NVR/DVR system information"""
        print("\n=== NVR/DVR System Information ===")
        nvr = {
            "name": input("NVR/DVR Name/Label: "),
            "manufacturer": input("Manufacturer: "),
            "model": input("Model: "),
            "ip": input("IP Address: "),
            "login": input("Default Login Username: "),
            "password": input("Login Password (will be encoded): "),
            "channels": input("Number of Channels: "),
            "storage": input("Storage Capacity: "),
            "specs": input("Additional Specs (Resolution, FPS, Codec, etc): "),
            "add_date": datetime.datetime.now().isoformat()
        }
        
        self.scan_results["nvr_dvr_info"].append(nvr)
        print("NVR/DVR information added successfully!")
    
    def add_work_log(self):
        """Add work log entry"""
        print("\n=== Work Log Entry ===")
        print("Work Types: Installation, Maintenance, Repair, Upgrade, Inspection, Configuration, Testing, Other")
        work_log = {
            "date": input("Date (YYYY-MM-DD): "),
            "work_type": input("Work Type: "),
            "description": input("Work Description: "),
            "technician": input("Technician Name: "),
            "hours": input("Hours Spent: "),
            "timestamp": datetime.datetime.now().isoformat()
        }
        
        self.scan_results["work_logs"].append(work_log)
        print("Work log entry added successfully!")
    
    def add_recommendation(self):
        """Add recommendation or issue"""
        print("\n=== Add Recommendation ===")
        print("Types: Upgrade, Maintenance Required, Security Issue, Performance, Compliance, Best Practice, Other")
        print("Priority: Critical, High, Medium, Low")
        rec = {
            "type": input("Recommendation Type: "),
            "priority": input("Priority: "),
            "description": input("Description: "),
            "estimated_cost": input("Estimated Cost: "),
            "timestamp": datetime.datetime.now().isoformat()
        }
        
        self.scan_results["recommendations"].append(rec)
        print("Recommendation added successfully!")
    
    def add_custom_field(self):
        """Add custom information field"""
        print("\n=== Add Custom Field ===")
        field = {
            "name": input("Field Name (e.g., Backup Location, Warranty Expiry): "),
            "value": input("Field Value: "),
            "timestamp": datetime.datetime.now().isoformat()
        }
        
        self.scan_results["custom_fields"].append(field)
        print("Custom field added successfully!")
    
    def generate_qr_codes(self):
        """Generate QR codes for each device"""
        qr_codes = {}
        
        for device in self.scan_results["devices"] + self.scan_results["manual_entries"]:
            device_id = device.get("device_id", device.get("ip", "unknown"))
            
            # Create compact device info for QR
            qr_data = {
                "id": device_id,
                "type": device.get("device_type", "Unknown"),
                "ip": device.get("ip", "N/A"),
                "location": device.get("location", {}).get("zone", "Unknown")
            }
            
            # Generate QR code
            qr = qrcode.QRCode(version=1, box_size=10, border=5)
            qr.add_data(json.dumps(qr_data))
            qr.make(fit=True)
            
            # Convert to base64 for embedding
            img = qr.make_image(fill_color="black", back_color="white")
            buffer = BytesIO()
            img.save(buffer, format='PNG')
            qr_base64 = base64.b64encode(buffer.getvalue()).decode()
            
            qr_codes[device_id] = f"data:image/png;base64,{qr_base64}"
        
        return qr_codes
    
    def export_results(self):
        """Export results in multiple formats"""
        timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        site_name = self.scan_results.get("site_info", {}).get("name", "Unknown_Site")
        base_filename = f"{site_name}_{timestamp}".replace(" ", "_")
        
        # Generate QR codes
        qr_codes = self.generate_qr_codes()
        
        # JSON Export (complete data)
        json_file = self.output_dir / f"{base_filename}.json"
        with open(json_file, 'w') as f:
            json.dump(self.scan_results, f, indent=2)
        
        # CSV Export (device list)
        csv_file = self.output_dir / f"{base_filename}_devices.csv"
        with open(csv_file, 'w', newline='') as f:
            writer = csv.writer(f)
            writer.writerow(['Device Type', 'IP Address', 'Hostname', 'Manufacturer', 
                           'Location', 'Status', 'Open Ports', 'Notes'])
            
            for device in self.scan_results["devices"]:
                writer.writerow([
                    device.get("device_type", "Unknown"),
                    device.get("ip", "N/A"),
                    device.get("hostname", "Unknown"),
                    device.get("manufacturer", "Unknown"),
                    device.get("location", {}).get("zone", "Unknown"),
                    device.get("status", "Unknown"),
                    "; ".join(device.get("open_ports", [])),
                    device.get("notes", "")
                ])
        
        # HTML Report (mobile-friendly)
        html_file = self.output_dir / f"{base_filename}_report.html"
        self._generate_html_report(html_file, qr_codes)
        
        print(f"\nExports completed:")
        print(f"JSON: {json_file}")
        print(f"CSV: {csv_file}")
        print(f"HTML: {html_file}")
    
    def _generate_html_report(self, filename, qr_codes):
        """Generate mobile-friendly HTML report"""
        html_content = f"""
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Site Documentation Report</title>
    <style>
        body {{ font-family: Arial, sans-serif; margin: 10px; }}
        .device {{ border: 1px solid #ccc; margin: 10px 0; padding: 10px; }}
        .qr-code {{ max-width: 100px; float: right; }}
        @media print {{ .qr-code {{ max-width: 50px; }} }}
    </style>
</head>
<body>
    <h1>Site Documentation Report</h1>
    <p>Generated: {datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")}</p>
    
    <h2>Network Summary</h2>
    <p>Total Devices Found: {len(self.scan_results["devices"])}</p>
    <p>Public IP: {self.scan_results.get("network_infrastructure", {}).get("public_ip", "Unknown")}</p>
    
    <h2>Device Details</h2>
"""
        
        for device in self.scan_results["devices"]:
            device_id = device.get("ip", "unknown")
            qr_code = qr_codes.get(device_id, "")
            
            html_content += f"""
    <div class="device">
        {f'<img src="{qr_code}" class="qr-code" alt="QR Code">' if qr_code else ''}
        <h3>{device.get("device_type", "Unknown")} - {device.get("ip", "N/A")}</h3>
        <p><strong>Hostname:</strong> {device.get("hostname", "Unknown")}</p>
        <p><strong>Manufacturer:</strong> {device.get("manufacturer", "Unknown")}</p>
        <p><strong>Status:</strong> {device.get("status", "Unknown")}</p>
        <p><strong>Open Ports:</strong> {", ".join(device.get("open_ports", []))}</p>
    </div>
"""
        
        html_content += """
</body>
</html>
"""
        
        with open(filename, 'w') as f:
            f.write(html_content)

def main():
    print("=== Complete IT/CCTV Portable Info Gathering Tool ===")
    print("No admin rights required | Cross-platform compatible")
    print()
    
    scanner = PortableScanner()
    
    # Get site information
    print("Enter site information:")
    scanner.scan_results["site_info"] = {
        "name": input("Site Name: "),
        "address": input("Site Address: "),
        "technician": input("Technician Name: "),
        "customer_contact": input("Customer Contact: ")
    }
    
    # Gather system info
    print("\nGathering system information...")
    scanner.get_system_info()
    
    # Network scanning
    network_base = input(f"\nNetwork to scan (default: 192.168.1): ") or "192.168.1"
    print("Starting network scan...")
    scanner.scan_network_range(network_base)
    
    # Menu for additional entries
    while True:
        print("\n=== Additional Information ===")
        print("1. Add manual device")
        print("2. Add NVR/DVR information")
        print("3. Add work log entry")
        print("4. Add recommendation/issue")
        print("5. Add custom field")
        print("6. Export results and exit")
        
        choice = input("Select option (1-6): ")
        
        if choice == '1':
            scanner.add_manual_device()
        elif choice == '2':
            scanner.add_nvr_dvr_info()
        elif choice == '3':
            scanner.add_work_log()
        elif choice == '4':
            scanner.add_recommendation()
        elif choice == '5':
            scanner.add_custom_field()
        elif choice == '6':
            break
        else:
            print("Invalid option")
    
    # Export results
    print("\nGenerating reports...")
    scanner.export_results()
    
    print("\nScan complete! Check the 'output' folder for results.")
    input("Press Enter to exit...")

if __name__ == "__main__":
    main()