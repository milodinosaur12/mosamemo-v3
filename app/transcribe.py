import json
import sys
from pathlib import Path
from faster_whisper import WhisperModel

# Model options: "tiny", "base", "small", "medium", "large-v3"
# "small" with int8 is a great speed/accuracy sweet spot on CPU / Mac.
MODEL_SIZE = "small"
LANGUAGE = "en"  # Set to None for auto-detect, or "ja", "vi", etc.

def transcribe_file(model: WhisperModel, mp3_path: Path):
    print(f"Transcribing: {mp3_path.name}...")
    segments, info = model.transcribe(
        str(mp3_path),
        language=LANGUAGE,
        beam_size=5,
        vad_filter=True,  # Skips silence for faster processing & cleaner timestamps
    )

    output = [
        {
            "start": round(seg.start, 2),
            "end": round(seg.end, 2),
            "text": seg.text.strip(),
        }
        for seg in segments
        if seg.text.strip()
    ]

    out_path = mp3_path.with_suffix(".json")
    out_path.write_text(json.dumps(output, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"  -> Saved {len(output)} segments to {out_path.name}")

def main():
    if len(sys.argv) < 2:
        print("Usage: python transcribe.py <file.mp3 | folder_of_mp3s>")
        sys.exit(1)

    target = Path(sys.argv[1])
    files = [target] if target.is_file() else sorted(target.glob("*.mp3"))

    if not files:
        print("No .mp3 files found.")
        sys.exit(1)

    files_to_transcribe = [
        mp3 for mp3 in files
        if not mp3.with_suffix(".json").exists()
    ]
    if not files_to_transcribe:
        print("All audio files already have JSON transcripts.")
        return

    skipped_count = len(files) - len(files_to_transcribe)
    if skipped_count:
        print(f"Skipping {skipped_count} file(s) with existing JSON transcripts.")

    # Use device="cuda", compute_type="float16" if you have an NVIDIA GPU
    model = WhisperModel(MODEL_SIZE, device="cpu", compute_type="int8")

    for mp3 in files_to_transcribe:
        transcribe_file(model, mp3)

if __name__ == "__main__":
    main()
