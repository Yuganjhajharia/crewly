# Crewly Dev Startup Script
# Starts both backend (port 3001) and frontend (port 3000) in separate windows

Write-Host "Starting Crewly Dev Servers..." -ForegroundColor Cyan

# Start backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; Write-Host 'BACKEND - http://localhost:3001' -ForegroundColor Green; npm run dev" -WindowStyle Normal

# Start frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; Write-Host 'FRONTEND - http://localhost:3000' -ForegroundColor Blue; npm run dev" -WindowStyle Normal

Write-Host ""
Write-Host "Both servers starting!" -ForegroundColor Green
Write-Host "  Frontend: http://localhost:3000" -ForegroundColor Blue
Write-Host "  Backend:  http://localhost:3001" -ForegroundColor Yellow
Write-Host ""
Write-Host "Wait 5-10 seconds then open http://localhost:3000 in your browser." -ForegroundColor White
