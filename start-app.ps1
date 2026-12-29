$backendPath = 'D:\ai-ecommerce-platform\backend\EcommerceApi'
$frontendPath = 'D:\ai-ecommerce-platform\frontend'
$agentPath = 'D:\ai-ecommerce-platform\agent'
$wtArgs = @('-w', '0')

function Test-PortInUse {
    param([int]$Port)

    return $null -ne (Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue | Select-Object -First 1)
}

if (Test-PortInUse -Port 5047) {
    Write-Host 'Backend already running on http://localhost:5047'
} else {
    $wtArgs += @('new-tab', '--title', 'Ecommerce API', '-d', $backendPath, 'powershell.exe', '-NoExit', '-Command', 'dotnet run --launch-profile http')
}

if (Test-PortInUse -Port 5173) {
    Write-Host 'Frontend already running on http://localhost:5173'
} else {
    if ($wtArgs.Count -gt 1) {
        $wtArgs += ';'
    }

    $wtArgs += @('new-tab', '--title', 'Ecommerce Frontend', '-d', $frontendPath, 'powershell.exe', '-NoExit', '-Command', 'npm run dev')
}

if (Test-PortInUse -Port 8000) {
    Write-Host 'Agent server already running on http://localhost:8000'
} else {
    if ($wtArgs.Count -gt 1) {
        $wtArgs += ';'
    }

    $wtArgs += @('new-tab', '--title', 'Agent Server', '-d', $agentPath, 'powershell.exe', '-NoExit', '-Command', '& .\.venv\Scripts\uvicorn.exe main:server --port 8000 --reload')
}

if ($wtArgs.Count -gt 1) {
    wt.exe @wtArgs
}