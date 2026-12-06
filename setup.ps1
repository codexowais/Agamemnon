$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not (Test-Path '.venv/Scripts/python.exe')) {
    python -m venv .venv
    if ($LASTEXITCODE -ne 0) { throw 'Python 3.11 or newer is required.' }
}
& ./.venv/Scripts/python.exe -m pip install -r requirements.txt
if ($LASTEXITCODE -ne 0) { throw 'Dependency installation failed.' }
& ./.venv/Scripts/python.exe scripts/download_voice.py
if ($LASTEXITCODE -ne 0) { throw 'Speech model download failed. Run setup again when online.' }
Write-Host 'Aga is installed. Start Ollama and make sure qwen3:4b is available (ollama pull qwen3:4b).'
Write-Host 'Run ./start.ps1 to launch Agamemnon.'
