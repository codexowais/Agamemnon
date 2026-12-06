param([switch]$Lan, [int]$Port = 8765, [switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not (Test-Path '.venv/Scripts/python.exe')) { throw 'Run ./setup.ps1 first.' }
$argsList = @('-m', 'aga.launch', '--port', "$Port")
if ($Lan) { $argsList += '--lan' }
if ($NoBrowser) { $argsList += '--no-browser' }
& ./.venv/Scripts/python.exe @argsList
