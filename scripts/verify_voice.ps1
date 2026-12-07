$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
New-Item -ItemType Directory -Path .aga -Force | Out-Null
Add-Type -AssemblyName System.Speech
$speech = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
    $speech.SetOutputToWaveFile((Join-Path $PWD '.aga/wake-test.wav'))
    $speech.Speak('Hey Aga. Open Notepad.')
} finally { $speech.Dispose() }
& ./.venv/Scripts/python.exe -m pytest tests/test_voice_integration.py -q
if ($LASTEXITCODE -ne 0) { throw 'Synthetic wake-phrase regression failed.' }
