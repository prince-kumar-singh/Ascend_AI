"""
Text-to-Speech service using Piper TTS
Provides natural-sounding speech synthesis
"""
import base64
import subprocess
import tempfile
import os
import io
from typing import Optional

# Try importing piper
try:
    import piper
    PIPER_AVAILABLE = True
except ImportError:
    PIPER_AVAILABLE = False
    print("⚠️  piper-tts not installed. TTS will use fallback mode.")


class VoiceTTS:
    """Text-to-Speech using Piper TTS"""

    def __init__(self):
        self.voice = None
        self.model_path = None

        if PIPER_AVAILABLE:
            try:
                # Try to find locally downloaded model
                models_dir = os.path.join(os.path.dirname(__file__), "..", "..", "data", "piper_models")
                os.makedirs(models_dir, exist_ok=True)
                self.models_dir = models_dir
                print(f"✅ Piper TTS initialized. Models dir: {models_dir}")
            except Exception as e:
                print(f"⚠️  Failed to init Piper TTS: {e}")

    async def synthesize(self, text: str, voice: str = "default") -> Optional[str]:
        """
        Convert text to speech.
        Returns: base64-encoded WAV audio string, or None on failure
        """
        if not text or not text.strip():
            return None

        try:
            # Try using piper CLI (works if piper is installed via pip or system)
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as out_f:
                out_path = out_f.name

            try:
                # Use piper CLI
                process = subprocess.run(
                    [
                        "piper",
                        "--model", self._get_model_path(voice),
                        "--output_file", out_path,
                    ],
                    input=text.encode("utf-8"),
                    capture_output=True,
                    timeout=30,
                )

                if process.returncode == 0 and os.path.exists(out_path):
                    with open(out_path, "rb") as f:
                        audio_bytes = f.read()
                    return base64.b64encode(audio_bytes).decode("utf-8")
                else:
                    print(f"Piper CLI error: {process.stderr.decode()}")
                    return await self._fallback_tts(text)
            finally:
                if os.path.exists(out_path):
                    os.unlink(out_path)

        except FileNotFoundError:
            print("⚠️  Piper CLI not found, using fallback TTS")
            return await self._fallback_tts(text)
        except Exception as e:
            print(f"TTS Error: {e}")
            return await self._fallback_tts(text)

    def _get_model_path(self, voice: str = "default") -> str:
        """Get path to voice model"""
        # Default to en_US-lessac-medium if available
        default_model = os.path.join(
            self.models_dir if hasattr(self, 'models_dir') else ".",
            "en_US-lessac-medium.onnx"
        )
        if os.path.exists(default_model):
            return default_model
        return "en_US-lessac-medium"  # Let piper handle model resolution

    async def _fallback_tts(self, text: str) -> Optional[str]:
        """
        Fallback: Generate a simple WAV with silence.
        In production, replace with alternative TTS.
        The frontend will display the text instead.
        """
        print(f"⚠️  Using fallback TTS (text-only mode) for: {text[:50]}...")
        return None  # Frontend will use browser's SpeechSynthesis as fallback

    def is_available(self) -> bool:
        """Check if TTS service is available"""
        return PIPER_AVAILABLE


# Singleton instance
voice_tts = VoiceTTS()
