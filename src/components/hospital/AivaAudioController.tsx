"use client";

import * as React from "react";
import { useHospital3DStore } from "@/store/useHospital3DStore";

export function AivaAudioController() {
  const audioEnabled = useHospital3DStore((s) => s.audioEnabled);
  const aivaMessage = useHospital3DStore((s) => s.aivaMessage);
  const aivaSpeechNonce = useHospital3DStore((s) => s.aivaSpeechNonce);

  React.useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    const synth = window.speechSynthesis;

    if (!audioEnabled) {
      synth.cancel();
      return;
    }

    try {
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(aivaMessage);
      utterance.rate = 1.0;
      utterance.pitch = 1.04;

      const voices = synth.getVoices?.() ?? [];
      const englishVoice =
        voices.find((v) => v.lang.startsWith("en-IN")) ??
        voices.find((v) => v.lang.startsWith("en"));
      if (englishVoice) {
        utterance.voice = englishVoice;
      }

      synth.speak(utterance);
    } catch {
      // Ignore browser speech synthesis playback errors gracefully
    }

    return () => {
      try {
        synth.cancel();
      } catch {
        // Ignore cleanup cancel errors
      }
    };
  }, [audioEnabled, aivaMessage, aivaSpeechNonce]);

  return null;
}
