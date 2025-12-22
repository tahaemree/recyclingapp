@echo off
echo ================================================
echo   Recycling App - Backend Baslangic
echo ================================================
echo.

cd backend

echo [1/4] Virtual environment kontrol ediliyor...
if not exist "venv\" (
    echo Virtual environment bulunamadi. Olusturuluyor...
    python -m venv venv
    echo Virtual environment olusturuldu.
) else (
    echo Virtual environment mevcut.
)
echo.

echo [2/4] Virtual environment aktive ediliyor...
call venv\Scripts\activate.bat
echo.

echo [3/4] Bagimliliklarin yuklu olup olmadigini kontrol ediliyor...
pip show ultralytics >nul 2>&1
if errorlevel 1 (
    echo Bagimlilliklar yuklenecek...
    pip install -r requirements.txt
) else (
    echo Bagimlilliklar yuklu.
)
echo.

echo [4/4] Model dosyasi kontrol ediliyor...
if not exist "best.pt" (
    echo UYARI: best.pt model dosyasi bulunamadi!
    echo Lutfen best.pt dosyasini backend\ klasorune kopyalayin.
    echo.
    pause
    exit /b 1
)
echo Model dosyasi bulundu.
echo.

echo ================================================
echo   Backend server baslatiliyor...
echo ================================================
echo.
echo Backend API: http://localhost:8000
echo Health Check: http://localhost:8000/health
echo.
echo CTRL+C ile durdurun
echo ================================================
echo.

python main.py
