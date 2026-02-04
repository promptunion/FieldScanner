# Complete IT/CCTV Portable Info Gathering Tool - PowerShell Version
# Runs without admin rights, uses built-in Windows tools

param(
    [string]$NetworkRange = "192.168.1",
    [string]$OutputPath = ".\output",
    [switch]$QuickScan
)

# Create output directory
if (!(Test-Path $OutputPath)) {
    New-Item -ItemType Directory -Path $OutputPath -Force | Out-Null
}

# Initialize results object
$ScanResults = @{
    site_info = @{}
    network_infrastructure = @{}
    devices = @()
    manual_entries = @()
    scan_timestamp = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ssZ")
}

function Write-Banner {
    Write-Host "================================================" -ForegroundColor Cyan
    Write-Host "  Complete IT/CCTV Portable Info Gathering     " -ForegroundColor Cyan
    Write-Host "  PowerShell Edition - No Admin Rights Required" -ForegroundColor Cyan
    Write-Host "================================================" -ForegroundColor Cyan
    Write-Host ""
}

function Get-SiteInfo {
    Write-Host "Enter Site Information:" -ForegroundColor Yellow
    $ScanResults.site_info.name = Read-Host "Site Name"
    $ScanResults.site_info.address = Read-Host "Site Address"
    $ScanResults.site_info.technician = Read-Host "Technician Name"
    $ScanResults.site_info.customer_contact = Read-Host "Customer Contact"
    Write-Host ""
}

function Get-NetworkInfo {
    Write-Host "Gathering network information..." -ForegroundColor Green
    
    try {
        # Get local network info
        $networkConfig = Get-NetIPConfiguration | Where-Object { $_.NetAdapter.Status -eq "Up" -and $_.IPv4Address }
        $primaryAdapter = $networkConfig | Select-Object -First 1
        
        $ScanResults.network_infrastructure.local_ip = $primaryAdapter.IPv4Address.IPAddress
        $ScanResults.network_infrastructure.subnet_mask = $primaryAdapter.IPv4Address.PrefixLength
        $ScanResults.network_infrastructure.default_gateway = $primaryAdapter.IPv4DefaultGateway.NextHop
        $ScanResults.network_infrastructure.dns_servers = (Get-DnsClientServerAddress -AddressFamily IPv4).ServerAddresses | Select-Object -Unique
        
        # Try to get public IP
        try {
            $publicIP = Invoke-RestMethod -Uri "https://api.ipify.org" -TimeoutSec 5
            $ScanResults.network_infrastructure.public_ip = $publicIP
        } catch {
            $ScanResults.network_infrastructure.public_ip = "Unable to determine"
        }
        
        # Get computer info
        $ScanResults.network_infrastructure.hostname = $env:COMPUTERNAME
        $ScanResults.network_infrastructure.domain = $env:USERDNSDOMAIN
        $ScanResults.network_infrastructure.os_info = (Get-CimInstance Win32_OperatingSystem).Caption
        
        Write-Host "Network info gathered successfully" -ForegroundColor Green
    } catch {
        Write-Host "Error gathering network info: $($_.Exception.Message)" -ForegroundColor Red
    }
}

function Test-NetworkRange {
    param([string]$Network, [int]$StartIP = 1, [int]$EndIP = 254)
    
    Write-Host "Scanning network range $Network.$StartIP-$EndIP..." -ForegroundColor Yellow
    Write-Host "This may take a few minutes..." -ForegroundColor Yellow
    
    $jobs = @()
    $devices = @()
    
    # Create ping jobs for parallel processing
    for ($i = $StartIP; $i -le $EndIP; $i++) {
        $ip = "$Network.$i"
        $job = Start-Job -ScriptBlock {
            param($targetIP)
            
            $ping = Test-Connection -ComputerName $targetIP -Count 1 -Quiet -TimeoutSeconds 1
            if ($ping) {
                $result = @{
                    ip = $targetIP
                    status = "Online"
                    response_time = "< 1000ms"
                }
                
                # Try to resolve hostname
                try {
                    $hostname = [System.Net.Dns]::GetHostEntry($targetIP).HostName
                    $result.hostname = $hostname
                } catch {
                    $result.hostname = "Unknown"
                }
                
                return $result
            }
            return $null
        } -ArgumentList $ip
        
        $jobs += $job
        
        # Limit concurrent jobs
        if ($jobs.Count -ge 50) {
            $completed = $jobs | Wait-Job
            foreach ($job in $completed) {
                $result = Receive-Job $job
                if ($result) {
                    $devices += $result
                    Write-Host "Found: $($result.ip) ($($result.hostname))" -ForegroundColor Green
                }
                Remove-Job $job
            }
            $jobs = @()
        }
    }
    
    # Wait for remaining jobs
    if ($jobs.Count -gt 0) {
        $completed = $jobs | Wait-Job
        foreach ($job in $completed) {
            $result = Receive-Job $job
            if ($result) {
                $devices += $result
                Write-Host "Found: $($result.ip) ($($result.hostname))" -ForegroundColor Green
            }
            Remove-Job $job
        }
    }
    
    # Enhance device info with port scanning
    foreach ($device in $devices) {
        $device.device_type = Get-DeviceType -IP $device.ip
        $device.open_ports = Get-OpenPorts -IP $device.ip
        $device.discovered_method = "ICMP Ping + Port Scan"
    }
    
    $ScanResults.devices = $devices
    Write-Host "Network scan complete. Found $($devices.Count) active devices." -ForegroundColor Green
}

function Get-DeviceType {
    param([string]$IP)
    
    $commonPorts = @{
        80 = "HTTP Web Interface"
        443 = "HTTPS Web Interface"
        554 = "RTSP Stream"
        8080 = "Alt HTTP"
        37777 = "Dahua DVR/NVR"
        34567 = "Hikvision"
        9000 = "Hikvision Web"
        8000 = "Hikvision"
        3000 = "Axis Camera"
        22 = "SSH"
        23 = "Telnet"
        161 = "SNMP"
    }
    
    $deviceType = "Unknown"
    $manufacturer = "Unknown"
    
    foreach ($port in $commonPorts.Keys) {
        if (Test-Port -IP $IP -Port $port -Timeout 1000) {
            switch ($port) {
                { $_ -in @(554, 37777, 34567, 9000, 8000, 3000) } {
                    $deviceType = "IP Camera/NVR"
                    if ($port -eq 37777) { $manufacturer = "Likely Dahua" }
                    elseif ($port -in @(34567, 9000, 8000)) { $manufacturer = "Likely Hikvision" }
                    elseif ($port -eq 3000) { $manufacturer = "Likely Axis" }
                }
                { $_ -in @(80, 443, 8080) } {
                    if ($deviceType -eq "Unknown") { $deviceType = "Network Device" }
                }
                161 { $deviceType = "SNMP Device (Switch/Router)" }
            }
        }
    }
    
    return @{
        device_type = $deviceType
        manufacturer = $manufacturer
    }
}

function Get-OpenPorts {
    param([string]$IP)
    
    $commonPorts = @(21, 22, 23, 25, 53, 80, 110, 143, 443, 554, 993, 995, 3000, 8000, 8080, 9000, 34567, 37777)
    $openPorts = @()
    
    foreach ($port in $commonPorts) {
        if (Test-Port -IP $IP -Port $port -Timeout 500) {
            $openPorts += "$port"
        }
    }
    
    return $openPorts
}

function Test-Port {
    param([string]$IP, [int]$Port, [int]$Timeout = 1000)
    
    try {
        $tcpClient = New-Object System.Net.Sockets.TcpClient
        $connect = $tcpClient.BeginConnect($IP, $Port, $null, $null)
        $wait = $connect.AsyncWaitHandle.WaitOne($Timeout, $false)
        
        if ($wait) {
            try {
                $tcpClient.EndConnect($connect)
                $tcpClient.Close()
                return $true
            } catch {
                return $false
            }
        } else {
            $tcpClient.Close()
            return $false
        }
    } catch {
        return $false
    }
}

function Add-ManualDevice {
    Write-Host "`nManual Device Entry:" -ForegroundColor Yellow
    
    $device = @{
        device_id = Read-Host "Device ID/Label"
        device_type = Read-Host "Device Type (Camera/Panel/Intercom/etc)"
        manufacturer = Read-Host "Manufacturer"
        model = Read-Host "Model"
        ip = Read-Host "IP Address (if applicable)"
        location = @{
            zone = Read-Host "Zone/Area"
            position = Read-Host "Specific Position"
            mounting_height = Read-Host "Mounting Height"
        }
        connection = @{
            cable_type = Read-Host "Cable Type"
            cable_run = Read-Host "Cable Run ID"
            power_source = Read-Host "Power Source"
        }
        notes = Read-Host "Additional Notes"
        tech_added = $true
        add_date = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ssZ")
    }
    
    # Add camera-specific fields
    if ($device.device_type -like "*camera*") {
        $device.camera_details = @{
            resolution = Read-Host "Resolution"
            lens = Read-Host "Lens Details"
            horizon_description = Read-Host "What does this camera see?"
            night_vision = Read-Host "Night Vision Capability"
        }
    }
    
    $ScanResults.manual_entries += $device
    Write-Host "Device added successfully!" -ForegroundColor Green
}

function Export-Results {
    $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
    $siteName = $ScanResults.site_info.name -replace '[^\w\-_\.]', '_'
    if (!$siteName) { $siteName = "Unknown_Site" }
    $baseFilename = "${siteName}_${timestamp}"
    
    # JSON Export
    $jsonFile = Join-Path $OutputPath "$baseFilename.json"
    $ScanResults | ConvertTo-Json -Depth 10 | Out-File -FilePath $jsonFile -Encoding UTF8
    
    # CSV Export
    $csvFile = Join-Path $OutputPath "${baseFilename}_devices.csv"
    $allDevices = $ScanResults.devices + $ScanResults.manual_entries
    
    $csvData = $allDevices | ForEach-Object {
        [PSCustomObject]@{
            'Device Type' = $_.device_type
            'IP Address' = $_.ip
            'Hostname' = $_.hostname
            'Manufacturer' = $_.manufacturer
            'Model' = $_.model
            'Location' = if ($_.location.zone) { $_.location.zone } else { $_.location }
            'Status' = $_.status
            'Open Ports' = if ($_.open_ports) { $_.open_ports -join '; ' } else { '' }
            'Notes' = $_.notes
        }
    }
    
    $csvData | Export-Csv -Path $csvFile -NoTypeInformation -Encoding UTF8
    
    # HTML Report
    $htmlFile = Join-Path $OutputPath "${baseFilename}_report.html"
    Generate-HTMLReport -OutputFile $htmlFile -Data $ScanResults
    
    Write-Host "`nExports completed:" -ForegroundColor Green
    Write-Host "JSON: $jsonFile" -ForegroundColor Cyan
    Write-Host "CSV: $csvFile" -ForegroundColor Cyan
    Write-Host "HTML: $htmlFile" -ForegroundColor Cyan
}

function Generate-HTMLReport {
    param([string]$OutputFile, [hashtable]$Data)
    
    $allDevices = $Data.devices + $Data.manual_entries
    $siteInfo = $Data.site_info
    
    $html = @"
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Site Documentation - $($siteInfo.name)</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { background: #2196F3; color: white; padding: 20px; margin-bottom: 20px; border-radius: 5px; }
        .device { border: 1px solid #ddd; margin: 10px 0; padding: 15px; border-radius: 5px; }
        .device h3 { color: #2196F3; margin-top: 0; }
        .summary { background: #f5f5f5; padding: 15px; margin-bottom: 20px; border-radius: 5px; }
        @media print { .device { page-break-inside: avoid; } }
    </style>
</head>
<body>
    <div class="header">
        <h1>Site Documentation Report</h1>
        <p><strong>Site:</strong> $($siteInfo.name)</p>
        <p><strong>Address:</strong> $($siteInfo.address)</p>
        <p><strong>Technician:</strong> $($siteInfo.technician)</p>
        <p><strong>Generated:</strong> $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')</p>
    </div>
    
    <div class="summary">
        <h2>Summary</h2>
        <p><strong>Total Devices:</strong> $($allDevices.Count)</p>
        <p><strong>Network Scanned Devices:</strong> $($Data.devices.Count)</p>
        <p><strong>Manually Added Devices:</strong> $($Data.manual_entries.Count)</p>
        <p><strong>Local IP:</strong> $($Data.network_infrastructure.local_ip)</p>
        <p><strong>Public IP:</strong> $($Data.network_infrastructure.public_ip)</p>
    </div>
    
    <h2>Device Details</h2>
"@

    foreach ($device in $allDevices) {
        $html += @"
    <div class="device">
        <h3>$($device.device_type) - $($device.ip)</h3>
        <p><strong>Hostname:</strong> $($device.hostname)</p>
        <p><strong>Manufacturer:</strong> $($device.manufacturer)</p>
        <p><strong>Model:</strong> $($device.model)</p>
        <p><strong>Location:</strong> $(if ($device.location.zone) { $device.location.zone } else { $device.location })</p>
        $(if ($device.status) { "<p><strong>Status:</strong> $($device.status)</p>" })
        $(if ($device.open_ports) { "<p><strong>Open Ports:</strong> $($device.open_ports -join ', ')</p>" })
        $(if ($device.camera_details.horizon_description) { "<p><strong>Camera View:</strong> $($device.camera_details.horizon_description)</p>" })
        $(if ($device.notes) { "<p><strong>Notes:</strong> $($device.notes)</p>" })
    </div>
"@
    }
    
    $html += @"
</body>
</html>
"@
    
    $html | Out-File -FilePath $OutputFile -Encoding UTF8
}

# Main execution
Write-Banner

if (!$QuickScan) {
    Get-SiteInfo
}

Get-NetworkInfo

if (!$QuickScan) {
    Test-NetworkRange -Network $NetworkRange
    
    # Manual device entry loop
    do {
        $addMore = Read-Host "`nAdd manual device entry? (y/n)"
        if ($addMore -eq 'y') {
            Add-ManualDevice
        }
    } while ($addMore -eq 'y')
} else {
    Write-Host "Quick scan mode - skipping network discovery" -ForegroundColor Yellow
}

Write-Host "`nGenerating reports..." -ForegroundColor Yellow
Export-Results

Write-Host "`nScan complete! Check the output folder for results." -ForegroundColor Green
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")