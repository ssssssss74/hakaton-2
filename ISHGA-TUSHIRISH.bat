@echo off
chcp 65001 >nul
title E-Poligon server
cd /d "%~dp0"
echo.
echo  ===== E-Poligon: ishga tushirish =====
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo  [!] Node.js topilmadi. Hozir yuklab olish sahifasi ochiladi.
  echo      "LTS" tugmasini bosib o'rnating, keyin shu faylni qayta ishga tushiring.
  start https://nodejs.org/
  pause
  exit /b
)
for /f "delims=" %%v in ('node -v') do echo  Node.js: %%v
if not exist "node_modules" (
  echo.
  echo  [1/3] Kutubxonalar yuklanmoqda (bir marta, 2-5 daqiqa, internet kerak)...
  call npm install
  if errorlevel 1 ( echo  [!] npm install xato berdi. Internetni tekshiring. & pause & exit /b )
) else (
  echo  [1/3] Kutubxonalar allaqachon bor.
)
if not exist "dist\taqdimot\index.html" (
  echo.
  echo  [2/3] Sayt yig'ilmoqda...
  call npm run build
  if errorlevel 1 ( echo  [!] build xato berdi. & pause & exit /b )
) else (
  echo  [2/3] Sayt allaqachon yig'ilgan.
)
echo.
echo  [3/3] Server ishga tushmoqda. BU OYNANI YOPMANG!
echo        Taqdimot: http://localhost:3000/taqdimot/
echo.
start "" cmd /c "timeout /t 6 >nul & start chrome http://localhost:3000/taqdimot/ || start http://localhost:3000/taqdimot/"
set NODE_ENV=production
call npx tsx server.ts
pause
