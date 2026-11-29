"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";
import { fetchApi } from "../lib/api";
import type { GroomingIntro as GroomingIntroContent } from "../types";

export default function GroomingIntro(): React.JSX.Element {
  const { theme } = useTheme();
  const { language, t } = useLanguage();
  const isDark = theme === "dark";
  const [content, setContent] = useState<GroomingIntroContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadContent = async () => {
      try {
        const data = await fetchApi<GroomingIntroContent>(
          `/api/grooming-intro?lang=${language}`
        );
        if (active) {
          setContent(data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : t("common.loadingGroomingIntro")
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadContent();
    return () => {
      active = false;
    };
  }, [language, t]);

  return (
    <section
      id="grooming-intro"
      aria-labelledby={content ? "grooming-intro-heading" : undefined}
      aria-busy={loading}
      className={`px-4 py-14 md:py-20 ${
        isDark ? "bg-[#0a0a0a]" : "bg-[#faf8f4]"
      }`}
    >
      <div
        className={`relative mx-auto max-w-5xl overflow-hidden rounded-3xl border px-6 py-10 shadow-sm md:px-12 md:py-14 ${
          isDark
            ? "border-neutral-800 bg-[#111827]"
            : "border-amber-100 bg-white"
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl"
        />
        {loading && (
          <div className="animate-pulse space-y-5" aria-hidden="true">
            <div className="mx-auto h-4 w-40 rounded bg-neutral-300/50" />
            <div className="mx-auto h-9 max-w-xl rounded bg-neutral-300/50" />
            <div className="mx-auto h-5 max-w-md rounded bg-neutral-300/50" />
            <div className="mx-auto mt-10 h-24 max-w-3xl rounded bg-neutral-300/30" />
          </div>
        )}
        {error && <p className="text-center text-red-600">{error}</p>}
        {!loading && !error && content && (
          <div className="relative">
            <header className="mx-auto max-w-3xl text-center">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-amber-600">
                Ambiance Canine
              </p>
              <h2
                id="grooming-intro-heading"
                className={`font-serif text-3xl font-bold leading-tight md:text-5xl ${
                  isDark ? "text-[#f3f4f6]" : "text-neutral-900"
                }`}
              >
                {content.title}
              </h2>
              <p
                className={`mt-5 font-serif text-lg italic md:text-xl ${
                  isDark ? "text-amber-200" : "text-amber-800"
                }`}
              >
                {content.tagline}
              </p>
            </header>

            <div
              className={`mx-auto mt-9 max-w-3xl space-y-4 text-base leading-7 md:text-lg ${
                isDark ? "text-neutral-300" : "text-neutral-600"
              }`}
            >
              {content.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div
              className={`mt-10 rounded-2xl p-6 md:p-8 ${
                isDark ? "bg-[#0a0a0a]/60" : "bg-amber-50/80"
              }`}
            >
              <h3
                className={`mb-5 font-serif text-xl font-bold md:text-2xl ${
                  isDark ? "text-[#f3f4f6]" : "text-neutral-900"
                }`}
              >
                {content.specialtiesHeading}
              </h3>
              <ul className="grid gap-x-8 gap-y-4 md:grid-cols-2">
                {content.specialties.map((specialty) => (
                  <li
                    key={specialty}
                    className={`flex items-start gap-3 leading-6 ${
                      isDark ? "text-neutral-300" : "text-neutral-700"
                    }`}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      className="mt-1 h-5 w-5 shrink-0 text-amber-600"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.7-9.3a1 1 0 0 0-1.4-1.4L9 10.6 7.7 9.3a1 1 0 0 0-1.4 1.4l2 2a1 1 0 0 0 1.4 0l4-4Z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>{specialty}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p
              className={`mx-auto mt-9 max-w-3xl border-l-2 border-amber-500 pl-5 font-serif text-lg italic leading-7 ${
                isDark ? "text-neutral-200" : "text-neutral-700"
              }`}
            >
              {content.philosophy}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
