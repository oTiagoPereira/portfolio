"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { hasVisited, markVisited } from "@/lib/visit";
import { useTranslations } from "next-intl";

type Phase = "logo" | "welcome" | "exit" | "done";

const NEXT_PHASE: Record<Exclude<Phase, "done">, { phase: Phase; delay: number }> = {
  logo: { phase: "welcome", delay: 2000 },
  welcome: { phase: "exit", delay: 2500 },
  exit: { phase: "done", delay: 800 },
};

export function TerminalLoader() {
  const t = useTranslations("TerminalLoader");
  const [phase, setPhase] = useState<Phase>("logo");
  const isOpen = phase !== "done";
  const isExiting = phase === "exit";

  useEffect(() => {
    if (hasVisited() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPhase("done");
    }
  }, []);

  useEffect(() => {
    if (phase === "done") {
      markVisited();
      return;
    }

    const next = NEXT_PHASE[phase];
    const timer = setTimeout(() => setPhase(next.phase), next.delay);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (!isOpen) return;

    const page = document.querySelectorAll<HTMLElement>("[data-page-content]");
    const skipOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPhase("exit");
    };

    document.body.style.overflow = "hidden";
    page.forEach((element) => (element.inert = true));
    window.addEventListener("keydown", skipOnEscape);

    return () => {
      document.body.style.overflow = "";
      page.forEach((element) => (element.inert = false));
      window.removeEventListener("keydown", skipOnEscape);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      id="terminal-loader"
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        zIndex: 99999,
        backgroundColor: 'var(--background)'
      }}
      className={`flex flex-col items-center justify-center p-4 overflow-hidden transition-all duration-[800ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        isExiting ? "-translate-y-full pointer-events-none" : "translate-y-0"
      }`}
    >
      <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
            className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-primary/10 rounded-full blur-[120px]"
          />
          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{ repeat: Infinity, duration: 10, ease: "linear", delay: 1 }}
            className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-accent/10 rounded-full blur-[120px]"
          />

          <div className="relative flex flex-col items-center gap-12">
            <div className="flex gap-8">
              <motion.div
                initial={{ y: 40, opacity: 0, scale: 0.5 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{
                  duration: 0.8,
                  delay: 0.2,
                  type: "spring",
                  stiffness: 100
                }}
              >
                <div className="p-4 rounded-2xl bg-card border border-border shadow-xl">
                  <GitHubIcon className="size-12 text-foreground" />
                </div>
              </motion.div>

              <motion.div
                initial={{ y: 40, opacity: 0, scale: 0.5 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{
                  duration: 0.8,
                  delay: 0.4,
                  type: "spring",
                  stiffness: 100
                }}
              >
                <div className="p-4 rounded-2xl bg-primary shadow-xl shadow-primary/20">
                  <LinkedInIcon className="size-12 text-primary-foreground" />
                </div>
              </motion.div>

              <motion.div
                initial={{ y: 40, opacity: 0, scale: 0.5 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{
                  duration: 0.8,
                  delay: 0.6,
                  type: "spring",
                  stiffness: 100
                }}
              >
                <div className="p-4 rounded-2xl bg-card border border-border shadow-xl">
                  <Mail size={48} className="text-foreground" />
                </div>
              </motion.div>
            </div>

            {/* Welcome Text */}
            <div className="flex flex-col items-center text-center">
              <div className="overflow-hidden">
                <motion.p
                  initial={{ y: "100%" }}
                  animate={phase !== "logo" ? { y: 0 } : { y: "100%" }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="text-4xl md:text-6xl font-bold tracking-tighter"
                >
                  {t("dev").split(" ").map((word, i) => (
                    <span key={i} className={i === 1 ? "text-primary" : ""}>
                      {word}{" "}
                    </span>
                  ))}
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={phase !== "logo" ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 1, delay: 0.5 }}
                className="mt-4 flex flex-col items-center gap-6"
              >
                <p className="text-xl md:text-2xl text-muted-foreground font-medium">
                  {t("welcome")}
                </p>

                {/* Loading Bar */}
                <div className="w-48 h-1 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={phase !== "logo" ? { x: "100%" } : { x: "-100%" }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="w-full h-full bg-primary"
                  />
                </div>
              </motion.div>
            </div>
          </div>

          {/* Progress Indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute bottom-12 flex items-center gap-2 text-xs font-mono tracking-widest text-muted-foreground uppercase"
          >
            <span>{t("loading")}</span>
            <motion.span
              animate={{ opacity: [0, 1, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              ...
            </motion.span>
          </motion.div>
      <Button
        variant="outline"
        onClick={() => setPhase("exit")}
        className="absolute right-6 top-6"
      >
        {t("skip")}
      </Button>
    </div>
  );
}
