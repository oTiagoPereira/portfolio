"use client";

import * as React from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import styles from "./logo-slider.module.css";

export interface LogoSliderProps {
  logos: React.ReactNode[];
  speed?: number;
  direction?: "left" | "right";
  className?: string;
  pauseLabel: string;
  playLabel: string;
}

export const LogoSlider = ({
  logos,
  speed = 40,
  direction = "left",
  className,
  pauseLabel,
  playLabel,
}: LogoSliderProps) => {
  const [isPaused, setIsPaused] = React.useState(false);
  // Triplicate to ensure smooth infinite loop even on ultra-wide screens
  const displayLogos = [...logos, ...logos, ...logos];

  return (
    <div className="relative">
    <div
      aria-hidden="true"
      className={cn(styles.sliderContainer, className)}
      style={{ "--speed": `${speed}s` } as React.CSSProperties}
    >
      <div
        className={cn(
          styles.sliderTrack,
          direction === "right" && styles.slideRight,
          isPaused && styles.paused
        )}
      >
        {displayLogos.map((logo, index) => (
          <div
            key={index}
            className="flex h-20 w-[120px] shrink-0 items-center justify-center sm:w-[140px] lg:w-[160px]"
          >
            <div className="flex h-full w-full items-center justify-center [&>svg]:h-[65%] [&>svg]:w-auto [&>svg]:fill-zinc-800 dark:[&>svg]:fill-zinc-200 [&>img]:h-[65%] [&>img]:w-auto [&>img]:object-contain [&>img]:grayscale [&>img]:brightness-50 dark:[&>img]:brightness-125">
              {logo}
            </div>
          </div>
        ))}
      </div>
    </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsPaused((paused) => !paused)}
        aria-label={isPaused ? playLabel : pauseLabel}
        className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground active:not-aria-[haspopup]:-translate-y-1/2 motion-reduce:hidden"
      >
        {isPaused ? <Play /> : <Pause />}
      </Button>
    </div>
  );
};

LogoSlider.displayName = "LogoSlider";
export default LogoSlider;
