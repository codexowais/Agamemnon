import io
import threading
from pathlib import Path


def decode_recording(audio):
    """Decode incrementally to bound memory and avoid deprecated PyAV options."""
    import av
    import numpy as np
    chunks, samples = [], 0
    try:
        with av.open(io.BytesIO(audio), mode='r') as container:
            resampler = av.AudioResampler(format='fltp', layout='mono', rate=16000)
            for frame in container.decode(audio=0):
                for converted in resampler.resample(frame):
                    samples += converted.samples
                    if samples > 90 * 16000:
                        raise ValueError('Recording exceeds 90 seconds')
                    chunks.append(converted.to_ndarray().reshape(-1).copy())
            for converted in resampler.resample(None):
                samples += converted.samples
                if samples > 90 * 16000:
                    raise ValueError('Recording exceeds 90 seconds')
                chunks.append(converted.to_ndarray().reshape(-1).copy())
    except ValueError:
        raise
    except Exception as exc:
        raise ValueError('Invalid or unsupported audio recording') from exc
    if not chunks:
        raise ValueError('Recording contains no audio samples')
    return np.concatenate(chunks).astype('float32', copy=False)


class Voice:
    def __init__(self, model_path):
        self.path = Path(model_path)
        self.model = None
        self.lock = threading.Lock()

    def transcribe(self, audio):
        if not (self.path / 'model.bin').exists():
            raise ValueError('Speech model missing. Run setup.ps1 to download it once.')
        if not self.lock.acquire(blocking=False):
            raise ValueError('Voice engine is busy; try again shortly')
        try:
            from faster_whisper import WhisperModel
            if self.model is None:
                self.model = WhisperModel(str(self.path), device='cpu', compute_type='int8', local_files_only=True, cpu_threads=4)
            decoded = decode_recording(audio)
            segments, _ = self.model.transcribe(decoded, beam_size=1, vad_filter=True, initial_prompt='The assistant is named Aga, short for Agamemnon.')
            return ' '.join(segment.text.strip() for segment in segments).strip()
        finally:
            self.lock.release()
