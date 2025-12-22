@echo off
echo ================================================
echo   IP Adresi Yapılandırma Yardımcısı
echo ================================================
echo.

echo Bilgisayarınızın IP adresleri:
echo.
ipconfig | findstr /i "IPv4"
echo.
echo ================================================
echo.

echo Yukarıdaki IP adreslerinden birini seçin ve
echo src\services\objectDetection.ts dosyasını açın.
echo.
echo Degistirmeniz gereken satir:
echo   private modelUrl: string = 'http://192.168.1.100:8000/detect/base64';
echo                                     ^^^^^^^^^^^^^^
echo                                     BURAYA IP'NIZI YAZIN
echo.

set /p ip="Kullanmak istediginiz IP adresini yapistiriniz: "
echo.

echo Dosya otomatik olarak guncellenecek...
echo.

powershell -Command "(Get-Content 'src\services\objectDetection.ts') -replace 'http://192.168.1.100:8000', 'http://%ip%:8000' | Set-Content 'src\services\objectDetection.ts'"

if %errorlevel% equ 0 (
    echo.
    echo ✓ IP adresi basariyla guncellendi!
    echo   Yeni URL: http://%ip%:8000/detect/base64
) else (
    echo.
    echo × Dosya guncellenemedi. Manuel olarak duzenleyin.
)

echo.
pause
