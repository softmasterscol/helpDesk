@echo off
echo ========================================
echo Desplegando Firebase Functions
echo ========================================
echo.

echo Verificando proyecto activo...
firebase use
echo.

echo Desplegando functions...
firebase deploy --only functions --debug
echo.

echo ========================================
echo Deployment completado
echo ========================================
pause
