@echo off
chcp 65001 >nul
title E-Poligon - Vercel
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto nonode
if not exist "dist\index.html" goto nodist
echo.
echo [1/3] Fayllar tayyorlanmoqda...
robocopy "dist" "e-poligon" /MIR /XD .vercel /NFL /NDL /NJH /NJS /NP >nul
copy /y "public\vercel.json" "e-poligon\vercel.json" >nul
cd "e-poligon"
echo.
echo [2/3] Vercel hisobiga kirish. Brauzer ochiladi, o‘zingiz kiring.
echo        (Agar oldin kirgan bo‘lsangiz, bu qadam o‘tib ketadi.)
call npx --yes vercel@latest whoami
if errorlevel 1 call npx --yes vercel@latest login
echo.
echo [3/3] Sayt internetga yuklanmoqda...
call npx --yes vercel@latest deploy --prod --yes
if errorlevel 1 goto err
echo.
echo TAYYOR. Yuqoridagi "Production:" yoki "Aliased:" qatoridagi https:// manzil - saytingiz.
echo Taqdimot: shu manzil oxiriga /taqdimot/ qo‘shing.
pause
exit /b 0
:nonode
echo Node.js topilmadi. https://nodejs.org dan o‘rnating.
pause
exit /b 1
:nodist
echo dist papkasi topilmadi. Avval ISHGA-TUSHIRISH ni bir marta ishga tushiring.
pause
exit /b 1
:err
echo Xatolik yuz berdi. Yuqoridagi xabarni skrinshot qilib yuboring.
pause
exit /b 1
