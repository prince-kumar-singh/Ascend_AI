"""
Speech-to-Text service using faster-whisper
Provides real-time transcription of audio chunks
"""
import io
import base64
import tempfile
import os
import subprocess
from typing import Tuple

# Try importing faster_whisper, provide fallback
try:
    from faster_whisper import WhisperModel
    WHISPER_AVAILABLE = True
except ImportError:
    WHISPER_AVAILABLE = False
    print("⚠️  faster-whisper not installed. STT will use fallback mode.")

# Try importing numpy
try:
    import numpy as np
    NUMPY_AVAILABLE = True
except ImportError:
    NUMPY_AVAILABLE = False


class VoiceSTT:
    """Speech-to-Text using faster-whisper"""

    def __init__(self):
        self.model = None
        if WHISPER_AVAILABLE:
            try:
                # Use 'base' model for faster performance, 'small' for better accuracy
                self.model = WhisperModel(
                    "base",
                    device="cpu",
                    compute_type="int8",
                )
                print("✅ Whisper STT model loaded (base, cpu, int8)")
            except Exception as e:
                print(f"⚠️  Failed to load Whisper model: {e}")

    def _detect_suffix(self, audio_bytes: bytes) -> str:
        """Detect audio format from magic bytes."""
        if len(audio_bytes) >= 4:
            if audio_bytes[:4] == b'\x1a\x45\xdf\xa3':
                return ".webm"   # EBML/WebM header
            if audio_bytes[:4] == b'OggS':
                return ".ogg"    # Ogg container
            if audio_bytes[:4] == b'RIFF':
                return ".wav"    # WAV/RIFF
            if audio_bytes[:3] == b'ID3' or audio_bytes[:2] in (b'\xff\xfb', b'\xff\xf3', b'\xff\xf2'):
                return ".mp3"
        return ".webm"           # default — most browsers send WebM

    def _convert_to_wav(self, src_path: str) -> str:
        """
        Use ffmpeg to convert any audio format to 16kHz mono WAV.
        Returns path to the WAV file (caller must delete it).
        Raises FileNotFoundError if ffmpeg is not installed.
        """
        wav_path = src_path + "_converted.wav"
        subprocess.run(
            [
                "ffmpeg", "-y",
                "-i", src_path,
                "-ar", "16000",   # 16 kHz — optimal for Whisper
                "-ac", "1",       # mono
                "-c:a", "pcm_s16le",
                wav_path,
            ],
            capture_output=True,
            check=True,
            timeout=30,
        )
        return wav_path

    async def transcribe(self, audio_data_b64: str) -> Tuple[str, float]:
        """
        Transcribe base64-encoded audio to text.
        Returns: (transcribed_text, confidence)
        """
        if not self.model:
            return "STT model not available. Please install faster-whisper.", 0.0

        try:
            # Decode base64 audio
            audio_bytes = base64.b64decode(audio_data_b64)

            # Write to temp file with the CORRECT extension
            suffix = self._detect_suffix(audio_bytes)
            with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as f:
                f.write(audio_bytes)
                temp_path = f.name

            wav_path = None
            transcribe_path = temp_path

            try:
                # If not already WAV, convert via ffmpeg so Whisper gets clean PCM
                if suffix != ".wav":
                    try:
                        wav_path = self._convert_to_wav(temp_path)
                        transcribe_path = wav_path
                    except (FileNotFoundError, subprocess.CalledProcessError) as e:
                        print(f"⚠️  ffmpeg conversion failed ({e}), passing original file to Whisper")
                        transcribe_path = temp_path

                # Transcribe
                segments, info = self.model.transcribe(
                    transcribe_path,
                    beam_size=5,
                    language="en",
                    vad_filter=True,
                )

                # Collect all segments
                full_text = ""
                total_confidence = 0.0
                seg_count = 0

                for segment in segments:
                    full_text += segment.text + " "
                    total_confidence += getattr(segment, "avg_log_prob", 0.0)
                    seg_count += 1

                avg_confidence = (
                    min(1.0, max(0.0, 1.0 + (total_confidence / max(seg_count, 1))))
                    if seg_count > 0
                    else 0.0
                )

                return full_text.strip(), avg_confidence

            finally:
                if os.path.exists(temp_path):
                    os.unlink(temp_path)
                if wav_path and os.path.exists(wav_path):
                    os.unlink(wav_path)

        except Exception as e:
            print(f"STT Error: {e}")
            return f"Transcription error: {str(e)}", 0.0

    def is_available(self) -> bool:
        """Check if STT service is available"""
        return self.model is not None


# Singleton instance
voice_stt = VoiceSTT()
