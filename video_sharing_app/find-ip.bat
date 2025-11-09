@echo off
echo Finding your local IP address...
echo.
ipconfig | findstr "IPv4"
echo.
echo Copy one of the IPv4 addresses above (usually 192.168.x.x or 10.x.x.x)
echo Then update: src/config/api.ts
echo Change: http://192.168.1.100:3000/api
echo To:     http://YOUR_IP:3000/api
echo.
pause
