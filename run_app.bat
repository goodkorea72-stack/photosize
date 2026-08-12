@echo off
chcp 65001 > nul
echo ===================================================
echo   Photo Compress Master (사진 용량 축소 웹 앱)
echo ===================================================
echo.
echo 로컬 웹 서버를 실행합니다... (http://localhost:5050)
echo.

cd /d "%~dp0"
start "" "http://localhost:5050"
python -m http.server 5050 --directory "%~dp0"
pause
