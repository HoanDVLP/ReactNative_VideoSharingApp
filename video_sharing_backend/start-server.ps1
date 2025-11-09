# Kill any existing node processes on port 3000
$process = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
if ($process) {
    Stop-Process -Id $process -Force -ErrorAction SilentlyContinue
    Write-Host "Killed process on port 3000"
}

# Start the development server
cd F:\REACTNAVITE\video_sharing_backend
npm run dev
