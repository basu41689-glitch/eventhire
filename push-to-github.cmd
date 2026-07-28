@echo off
setlocal
cd /d "%~dp0"
if "%~1"=="" (
  set MESSAGE=Update project
) else (
  set MESSAGE=%*
)
git add .
git commit -m "%MESSAGE%"
git push origin main
