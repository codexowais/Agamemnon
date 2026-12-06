"""Download the open-source base speech model once, then load it offline."""
from pathlib import Path
import os

os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
from faster_whisper import WhisperModel
from faster_whisper.utils import download_model

destination = Path(__file__).resolve().parent.parent / '.aga' / 'models' / 'whisper-base'
destination.mkdir(parents=True, exist_ok=True)
download_model('base', output_dir=str(destination))
WhisperModel(str(destination), device='cpu', compute_type='int8', local_files_only=True)
print('Offline speech model downloaded and loaded successfully.')
