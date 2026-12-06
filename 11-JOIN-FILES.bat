@echo off
cd /d "%~dp0"
echo Joining the 4 parts into one zip...
copy /b PABLOX-Cashier-Windows.000.zip.part + PABLOX-Cashier-Windows.001.zip.part + PABLOX-Cashier-Windows.002.zip.part + PABLOX-Cashier-Windows.003.zip.part PABLOX-Cashier-Windows.zip
echo.
echo Done. Right-click PABLOX-Cashier-Windows.zip - Extract All - then open the folder and double-click PABLOX.exe
pause
