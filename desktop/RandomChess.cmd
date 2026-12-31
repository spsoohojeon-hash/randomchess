@echo off
setlocal
set "URL=https://randomchess.sp-soohojeon.workers.dev/"
for %%D in ("%ProgramFiles(x86)%" "%ProgramFiles%" "%LocalAppData%") do (
  if exist "%%~D\Microsoft\Edge\Application\msedge.exe" (
    start "" "%%~D\Microsoft\Edge\Application\msedge.exe" --app=%URL%
    exit /b
  )
)
for %%D in ("%ProgramFiles(x86)%" "%ProgramFiles%" "%LocalAppData%") do (
  if exist "%%~D\Google\Chrome\Application\chrome.exe" (
    start "" "%%~D\Google\Chrome\Application\chrome.exe" --app=%URL%
    exit /b
  )
)
start "" "%URL%"
