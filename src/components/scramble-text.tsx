"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { onVisited } from "@/lib/visit";
import { cn } from "@/lib/utils";

const CODE_CHARS = "<>/{}[]()=+*#$%&;_!?";
const FRAME_MS = 45;
const FRAMES_PER_CHAR = 2;

const randomCodeChar = () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];

const scramble = (text: string, revealedLength: number) =>
  text.slice(0, revealedLength) + text.slice(revealedLength).replace(/\S/g, randomCodeChar);

interface ScrambleTextProps {
  text: string;
  className?: string;
}

export function ScrambleText({ text, className }: ScrambleTextProps) {
  const shouldReduceMotion = useReducedMotion();
  const [displayedText, setDisplayedText] = useState(text);

  useEffect(() => {
    if (shouldReduceMotion) return;

    let interval: ReturnType<typeof setInterval>;
    const unsubscribe = onVisited(() => {
      let frame = 0;
      interval = setInterval(() => {
        const revealedLength = Math.floor(frame++ / FRAMES_PER_CHAR);
        setDisplayedText(scramble(text, revealedLength));
        if (revealedLength >= text.length) clearInterval(interval);
      }, FRAME_MS);
    });

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [text, shouldReduceMotion]);

  // Fonte monoespaçada: a troca de caracteres não altera a largura do texto.
  return (
    <span className={cn("font-mono", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{displayedText}</span>
    </span>
  );
}
