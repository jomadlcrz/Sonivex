@echo off
setlocal
set "TARGET=%~dp0start_silent.vbs"
set "WORKDIR=%~dp0"
set "LINK=%USERPROFILE%\Desktop\Sonivex Local.lnk"

powershell -NoProfile -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut('%LINK%'); $s.TargetPath = 'wscript.exe'; $s.Arguments = '\"%TARGET%\"'; $s.WorkingDirectory = '%WORKDIR%'; $s.Description = 'Sonivex Local YouTube to Audio'; $s.Save()"

echo Desktop shortcut created: %LINK%
pause
