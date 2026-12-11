"use client";

import { useEffect, useRef, useState } from "react";

type TranscriptSentence = {
  start: number;
  end: number;
  text: string;
};

type AudioPlayerProps = {
  src: string;
  label: string;
  compact?: boolean;
};

export default function AudioPlayer({
  src,
  label,
  compact = false,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const [sentences, setSentences] = useState<TranscriptSentence[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [transcriptVisible, setTranscriptVisible] = useState(false);
  const [transcriptStatus, setTranscriptStatus] = useState<
    "idle" | "loading" | "loaded" | "error"
  >("idle");

  useEffect(() => {
    const controller = new AbortController();

    async function loadTranscript() {
      try {
        const transcriptUrl = src.replace(/\.[^/.]+$/, ".json");
        const response = await fetch(transcriptUrl, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Transcript request failed (${response.status}).`);
        }

        const data = (await response.json()) as unknown;
        if (
          !Array.isArray(data) ||
          !data.every(
            (sentence) =>
              typeof sentence === "object" &&
              sentence !== null &&
              "start" in sentence &&
              "end" in sentence &&
              "text" in sentence &&
              typeof sentence.start === "number" &&
              typeof sentence.end === "number" &&
              sentence.end >= sentence.start &&
              typeof sentence.text === "string",
          )
        ) {
          throw new Error("The transcript has an invalid format.");
        }

        setSentences(data as TranscriptSentence[]);
        setTranscriptStatus("loaded");
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error(`Unable to load transcript for ${src}`, error);
        setTranscriptStatus("error");
      }
    }

    void loadTranscript();
    return () => controller.abort();
  }, [src]);

  function updateHighlight(currentTime: number) {
    const nextIndex = sentences.findIndex(
      ({ start, end }) => currentTime >= start && currentTime < end,
    );
    setActiveIndex((current) => (current === nextIndex ? current : nextIndex));
  }

  function handlePlay() {
    document.querySelectorAll("audio").forEach((audio) => {
      if (audio !== audioRef.current && !audio.paused) {
        audio.pause();
      }
    });
    setTranscriptVisible(true);
  }

  function handleTimeUpdate() {
    if (audioRef.current) {
      updateHighlight(audioRef.current.currentTime);
    }
  }

  function handleEnded() {
    setTranscriptVisible(false);
  }

  return (
    <div className={`audio-player${compact ? " compact" : ""}`}>
      <audio
        ref={audioRef}
        controls
        preload="metadata"
        src={src}
        aria-label={label}
        onPlay={handlePlay}
        onTimeUpdate={handleTimeUpdate}
        onSeeked={handleTimeUpdate}
        onEnded={handleEnded}
      />
      {transcriptVisible && (
        <div
          ref={transcriptRef}
          className="karaoke-transcript"
          role="region"
          aria-label={`${label} transcript`}
          tabIndex={0}
        >
          {(transcriptStatus === "idle" || transcriptStatus === "loading") &&
            "Transcript loading…"}
          {transcriptStatus === "error" && "Transcript unavailable."}
          {transcriptStatus === "loaded" &&
            sentences.map((sentence, index) => (
              <span
                className={`transcript-sentence${activeIndex === index ? " active" : ""}`}
                key={`${sentence.start}-${sentence.end}-${sentence.text}`}
                aria-current={activeIndex === index ? "true" : undefined}
              >
                {sentence.text}
              </span>
            ))}
        </div>
      )}
    </div>
  );
}
