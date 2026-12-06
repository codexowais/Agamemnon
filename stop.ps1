$ErrorActionPreference = 'Stop'
$pidFile = Join-Path $PSScriptRoot '.aga/server.pid'
if (-not (Test-Path -LiteralPath $pidFile)) { Write-Host 'No Aga server PID found. Stop its terminal with Ctrl+C.'; exit }
$agaProcessId = [int](Get-Content -LiteralPath $pidFile)
$process = Get-CimInstance Win32_Process -Filter "ProcessId = $agaProcessId"
$expectedPython = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '.venv/Scripts/python.exe'))
$expectedCommand = '"' + $expectedPython + '" -m aga.launch'
if ($process -and $process.Name -eq 'python.exe' -and $process.CommandLine.StartsWith($expectedCommand, [StringComparison]::OrdinalIgnoreCase)) {
    Stop-Process -Id $agaProcessId
    Write-Host 'Aga stopped.'
} elseif ($process) {
    throw 'PID belongs to another process. Refusing to stop it.'
} else { Write-Host 'Aga is already stopped.' }
Remove-Item -LiteralPath $pidFile
