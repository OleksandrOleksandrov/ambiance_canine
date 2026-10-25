"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Place } from "../types";
import { fetchApi } from "../lib/api";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";
import { PlaceCardSkeleton } from "./Skeleton";

interface PlaceItemProps {
  place: Place;
}

function formatPhoneNumber(phone: string): string {
  return phone.replace(
    /^(\+33)(\d)(\d{2})(\d{2})(\d{2})(\d{2})$/,
    "$1 $2 $3 $4 $5 $6",
  );
}

const PlaceItem: React.FC<PlaceItemProps> = ({ place }) => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === "dark";
  const cardBg = isDark
    ? "bg-[#18181b] border-neutral-800"
    : "bg-white border-neutral-200";
  const iconBg = isDark ? "bg-[#27272a]" : "bg-amber-50";
  const iconText = isDark ? "text-[#d1d5db]" : "text-amber-600";
  const labelStrong = isDark
    ? "text-[#d1d5db] font-semibold"
    : "text-neutral-900 font-semibold";
  const cardTitle = isDark ? "text-[#f3f4f6]" : "text-neutral-900";
  const buttonBg = isDark
    ? "bg-[#f59e0b] hover:bg-[#fbbf24] text-black"
    : "bg-neutral-900 hover:bg-amber-600 text-white";
  const placeholderBg = isDark
    ? "bg-[#1f2937] border-neutral-700 text-white"
    : "bg-neutral-800 border-neutral-600 text-neutral-400";
  const placeholderText = isDark
    ? "text-[#6b7280] text-xs"
    : "text-neutral-400 text-5xl";
  const textPrimary = isDark ? "text-[#d1d5db]" : "text-neutral-600";
  const coverPhoto = place.photos?.[0];
  const phoneNumbers = (place.phone_number ?? []).map((phone) =>
    typeof phone === "string" ? { type: "", number: phone } : phone,
  );

  return (
    <div
      className={`group relative w-full ${cardBg} rounded-3xl overflow-hidden shadow-xl border transition-all duration-500 hover:shadow-2xl`}
    >
      <Link
        href={`/places/${place.id}`}
        aria-label={`${t("locations.view")}: ${place.title}`}
        className={`absolute inset-0 z-10 rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${isDark ? "focus-visible:ring-amber-400" : "focus-visible:ring-amber-600"
          }`}
      />
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[300px]">
        <div className="relative md:col-span-5 min-h-[240px] md:min-h-full overflow-hidden">
          {coverPhoto ? (
            <img
              src={coverPhoto}
              alt={place.title}
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 absolute inset-0"
              loading="lazy"
            />
          ) : (
            <div
              className={`${placeholderBg} flex items-center justify-center min-h-[240px] h-full`}
            >
              <span className={placeholderText}>📸</span>
            </div>
          )}
        </div>
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <h3 className="text-2xl sm:text-3xl font-serif font-bold">
              <span className={cardTitle}>{place.title}</span>
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <span
                  className={`flex items-center justify-center w-8 h-8 rounded-full ${iconBg} ${iconText} text-sm shrink-0`}
                >
                  📍
                </span>
                <span className={textPrimary}>{place.address || place.place}</span>
              </div>
              {phoneNumbers.map(({ number, type }) => {
                const isWhatsApp = type.toLowerCase() === "whatsapp";
                const formattedNumber = formatPhoneNumber(number);

                return (
                  <div
                    key={`${type}-${number}`}
                    className={`relative z-20 flex items-center gap-3 ${textPrimary}`}
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={
                          isWhatsApp
                            ? `https://wa.me/${number.replace(/\D/g, "")}`
                            : `tel:${number}`
                        }
                        aria-label={
                          isWhatsApp
                            ? `Start a WhatsApp conversation with ${formattedNumber}`
                            : `Call ${formattedNumber}`
                        }
                        className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 font-medium text-white transition ${
                          isWhatsApp
                            ? "bg-[#25D366] hover:bg-[#1DA851]"
                            : buttonBg
                        }`}
                      >
                        {isWhatsApp ? (
                          <svg
                            aria-hidden="true"
                            className="h-5 w-5"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M12 2a9.8 9.8 0 0 0-8.43 14.8L2 22l5.35-1.4A9.9 9.9 0 1 0 12 2Zm0 17.9a8 8 0 0 1-4.08-1.12l-.29-.17-3.17.83.85-3.09-.19-.31A8 8 0 1 1 12 19.9Zm4.39-5.99c-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.42-1.34-1.66-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.4-.54-.41h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.15 1.51.09.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
                          </svg>
                        ) : (
                          <span aria-hidden="true">📞</span>
                        )}
                        <span>{formattedNumber}</span>
                      </a>
                      {isWhatsApp && (
                        <span>{t("locations.communication")}</span>
                      )}
                    </div>
                  </div>
                );
              })}
              {place.groomers.length > 0 && (
                <div className={`flex items-center gap-3 ${textPrimary}`}>
                  <span
                    className={`flex items-center justify-center w-8 h-8 rounded-full ${iconBg} text-sm shrink-0`}
                  >
                    👨‍🔧
                  </span>
                  <span>
                    <strong className={labelStrong}>{t("locations.team")}</strong>{" "}
                    {place.groomers.map((groomer) => groomer.name).join(", ")}
                  </span>
                </div>
              )}
              {place.placesCalled && (
                <div className={`flex items-center gap-3 ${textPrimary}`}>
                  <span
                    className={`flex items-center justify-center w-8 h-8 rounded-full ${iconBg} ${iconText} text-sm shrink-0`}
                  >
                    🌟
                  </span>
                  <span className={labelStrong}>
                    &quot;{place.placesCalled}&quot;
                  </span>
                </div>
              )}
            </div>
          </div>
          <div
            className={`flex flex-wrap items-center gap-3 ${isDark ? "mt-8" : "mt-6"
              } relative z-20`}
          >
            <a
              href={place.addressLink || undefined}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 px-5 py-2.5 ${buttonBg} transition-colors text-xs font-semibold rounded-xl`}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span>{t("locations.view")}</span>
            </a>
            {place.bookingLink && (
              <a
                href={place.bookingLink}
                className={`inline-flex items-center gap-2 px-5 py-2.5 ${buttonBg} transition-colors text-xs font-semibold rounded-xl`}
              >
                <span>{t("navbar.bookVisit")}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function PlaceSelect() {
  const { theme } = useTheme();
  const { language, t } = useLanguage();
  const isDark = theme === "dark";
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadPlaces = async () => {
      try {
        const data = await fetchApi<{ places: Place[] }>(`/api/places?lang=${language}`);
        if (active) setPlaces(data.places);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : t("common.loadingLocations"));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadPlaces();
    return () => {
      active = false;
    };
  }, [language, t]);

  return (
    <section
      id="locations"
      className={
        isDark
          ? "py-12 bg-gradient-to-b from-[#1f2937] to-[#111827] min-h-screen text-white"
          : "py-12 bg-gradient-to-b from-white to-neutral-50 min-h-screen text-neutral-900"
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-6">
          <h2
            className={`text-4xl md:text-5xl font-serif font-bold tracking-tight ${isDark ? "text-white" : "text-neutral-900"
              }`}
          >
            {t("locations.title")}
          </h2>
          <p
            className={`mt-4 text-lg md:text-xl ${isDark ? "text-neutral-400" : "text-neutral-500"
              }`}
          >
            {t("locations.subtitle")}
          </p>
        </div>
        <div className="flex flex-col gap-8 md:gap-10">
          {loading && (
            <>
              <PlaceCardSkeleton />
              <PlaceCardSkeleton />
              <PlaceCardSkeleton />
            </>
          )}
          {error && <p className="text-center text-red-600">{error}</p>}
          {!loading && !error && places.map((place) => <PlaceItem key={place.id} place={place} />)}
        </div>
      </div>
    </section>
  );
}
