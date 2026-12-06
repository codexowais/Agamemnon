import io
import wave

import pytest

from aga.voice import decode_recording


def wav(seconds, rate=8000):
    buffer = io.BytesIO()
    with wave.open(buffer, 'wb') as output:
        output.setnchannels(1)
        output.setsampwidth(2)
        output.setframerate(rate)
        output.writeframes(b'\0\0' * (seconds * rate))
    return buffer.getvalue()


def test_decode_resamples_audio_without_deprecated_av_arguments():
    samples = decode_recording(wav(1))
    assert len(samples) == 16000
    assert str(samples.dtype) == 'float32'


def test_decode_enforces_duration_limit_while_decoding():
    with pytest.raises(ValueError, match='90 seconds'):
        decode_recording(wav(91))


def test_invalid_audio_rejected():
    with pytest.raises(ValueError):
        decode_recording(b'not audio')
