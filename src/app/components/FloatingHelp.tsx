"use client";

import { useEffect, useState } from "react";
import { Bot, MessageSquareWarning } from "lucide-react";
import { useTranslations } from "next-intl";
import ChatPanel from "./ChatPanel";
import FeedbackPanel from "./FeedbackPanel";

type Panel = "chat" | "feedback";

// Two independent circles in the corner, one per thing a person can do. At rest each is just its
// icon; with the pointer over it (or keyboard focus) it unfolds to the left into its full name, so
// the corner stays quiet but nothing is ever an unlabelled icon for someone who goes to use it.
// The assistant is the main call to action (filled), feedback the secondary one (outlined).
const BASE =
  "group inline-flex h-12 items-center rounded-full shadow-lg transition-colors " +
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";
const PRIMARY = `${BASE} bg-brand-700 text-white hover:bg-brand-800 focus-visible:bg-brand-800`;
const SECONDARY = `${BASE} border border-brand-200 bg-white text-brand-800 hover:bg-brand-50 focus-visible:bg-brand-50`;

// The label has no width until the circle is hovered or focused; then it grows (to the left, since
// the circles sit against the right edge) and the circle becomes a pill.
const LABEL =
  "max-w-0 overflow-hidden whitespace-nowrap pl-0 text-sm font-semibold opacity-0 transition-all duration-200 " +
  "group-hover:max-w-[12rem] group-hover:pl-4 group-hover:opacity-100 " +
  "group-focus-visible:max-w-[12rem] group-focus-visible:pl-4 group-focus-visible:opacity-100";

/**
 * The floating controls of the site: ask the AI assistant, or send feedback. Each opens its panel
 * in the same corner and, while a panel is open, the circles step aside (the panel has its own
 * close button, and Escape closes it). Both panels stay mounted so a conversation or a
 * half-written message is not lost when the panel is closed.
 */
export default function FloatingHelp() {
  const tc = useTranslations("chat");
  const tf = useTranslations("feedback");

  const [active, setActive] = useState<Panel | null>(null);

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active]);

  const close = () => setActive(null);

  return (
    <>
      <ChatPanel open={active === "chat"} onClose={close} />
      <FeedbackPanel open={active === "feedback"} onClose={close} />

      <div
        className={`fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 ${active ? "invisible" : "visible"}`}
      >
        <button type="button" className={SECONDARY} onClick={() => setActive("feedback")} aria-label={tf("button")}>
          <span className={LABEL}>{tf("button")}</span>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center">
            <MessageSquareWarning className="h-5 w-5" aria-hidden />
          </span>
        </button>
        <button type="button" className={PRIMARY} onClick={() => setActive("chat")} aria-label={tc("title")}>
          <span className={LABEL}>{tc("title")}</span>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center">
            <Bot className="h-5 w-5" aria-hidden />
          </span>
        </button>
      </div>
    </>
  );
}
