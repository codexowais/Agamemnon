"""Optional real-model regression. Generate local fixtures with verify_voice.ps1."""
from pathlib import Path

import pytest

from aga.voice import Voice

ROOT = Path(__file__).resolve().parent.parent
MODEL = ROOT / '.aga/models/whisper-base'
AUDIO = ROOT / '.aga/wake-test.wav'


@pytest.mark.skipif(not (MODEL / 'model.bin').exists() or not AUDIO.exists(), reason='Local speech model and synthetic fixture are required')
def test_real_transcription_preserves_wake_phrase():
    result = Voice(MODEL).transcribe(AUDIO.read_bytes()).lower()
    assert result.startswith('hey aga'), result
    assert 'open notepad' in result, result
