"use client";

import React, { useRef, useEffect } from "react";
import Link from "next/link";
import lightGallery from 'lightgallery';
import lgZoom from 'lightgallery/plugins/zoom';
import 'lightgallery/css/lightgallery.css';
import 'lightgallery/css/lg-zoom.css';
import { Place } from "../../../types/index";
import { useTheme } from "../../../contexts/ThemeContext";
import { useLanguage } from "../../../contexts/LanguageContext";
import LanguageSwitcher from "../../../components/LanguageSwitcher";
import { fetchApi } from "../../../lib/api";
import { InstagramIcon } from "../../../components/icons/SocialIcons";

function formatPhoneNumber(phone: string): string {
  return phone.replace(
    /^(\+33)(\d)(\d{2})(\d{2})(\d{2})(\d{2})$/,
    "$1 $2 $3 $4 $5 $6",
  );
}

function getPhoneNumber(phone: string | { type: string; number: string }) {
  return typeof phone === "string"
    ? { type: "", number: phone }
    : phone;
}

function getWhatsAppLink(phone: string): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}`;
}

interface PlaceDetailViewProps {
  place: Place;
}

export default function PlaceDetailView({
  place,
}: PlaceDetailViewProps) {
  const { theme } = useTheme();
  const { language, t } = useLanguage();
  const [displayedPlace, setDisplayedPlace] = React.useState(place);
  const [contentError, setContentError] = React.useState<string | null>(null);
  const isDark = theme === "dark";

  useEffect(() => {
    let active = true;
    const loadLocalizedPlace = async () => {
      try {
        const localizedPlace = await fetchApi<Place>(
          `/api/places/${encodeURIComponent(place.id)}?lang=${language}`
        );
        if (active) {
          setDisplayedPlace(localizedPlace);
          setContentError(null);
        }
      } catch (error) {
        if (active) {
          setContentError(
            error instanceof Error ? error.message : "Unable to load this location."
          );
        }
      }
    };
    loadLocalizedPlace();
    return () => {
      active = false;
    };
  }, [place.id, language]);

  const localizedPlace = displayedPlace;
  const pageBg = isDark
    ? "bg-gradient-to-b from-[#1f2937] to-[#111827] text-white"
    : "bg-gradient-to-b from-amber-50 to-white text-neutral-900";
  const cardBg = isDark
    ? "bg-[#18181b] border-neutral-800"
    : "bg-white border-neutral-200";
  const cardBgSoft = isDark ? "bg-[#1f2937]" : "bg-neutral-50";
  const heading = isDark ? "text-white" : "text-neutral-900";
  const textMuted = isDark ? "text-[#6b7280]" : "text-neutral-500";
  const backLink = isDark ? "text-[#fbbf24] hover:text-amber-300" : "text-amber-700 hover:text-amber-800";
  const buttonBg = isDark
    ? "bg-[#f59e0b] hover:bg-[#fbbf24] text-black"
    : "bg-amber-600 hover:bg-amber-700 text-white";

  const availableGroomers = localizedPlace.groomers;
  const photos = localizedPlace.photos ?? [];
  const phoneNumbers = localizedPlace.phone_number ?? [];

  const galleryRef = useRef<HTMLDivElement>(null);
  const lightGalleryInstance = useRef<ReturnType<typeof lightGallery> | null>(null);

  useEffect(() => {
    const galleryElement = galleryRef.current;

    if (galleryElement && !lightGalleryInstance.current) {
      const gallery = lightGallery(galleryElement, {
        plugins: [lgZoom],
        speed: 500,
        download: false,
        zoomFromOrigin: false,
        addClass: "place-gallery",
      });
      lightGalleryInstance.current = gallery;

      return () => {
        gallery.destroy();
        lightGalleryInstance.current = null;
      };
    }
  }, []);

  return (
    <main className={`min-h-screen ${pageBg}`}>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/"
            className={`inline-flex items-center gap-2 text-sm font-medium ${backLink} transition`}
          >
            <span aria-hidden>←</span>
            <span>{t("common.back")}</span>
          </Link>
          <LanguageSwitcher />
        </div>

        <div className="text-center mb-8">
          <h1 className={`text-5xl font-serif font-bold mb-4 ${heading}`}>
            {localizedPlace.title}
          </h1>
        </div>
        {contentError && (
          <p role="alert" className="mb-4 text-center text-red-600">
            {contentError}
          </p>
        )}

        {/* Header image */}
        <div className="relative h-100 rounded-3xl overflow-hidden shadow-xl mb-12">
          {photos.length > 0 && (
            <img
              src={photos[0]}
              alt={localizedPlace.title}
              className="w-full h-full object-cover"
            />
          )}
        </div>
        {localizedPlace.bookingLink && (
          <div className="mt-4 mb-12 flex justify-center">
            <a
              href={localizedPlace.bookingLink}
              className={`inline-flex w-full items-center justify-center gap-2 px-6 py-2.5 ${buttonBg} rounded-lg text-sm font-semibold transition`}
            >
              {t("navbar.bookVisit")}
            </a>
          </div>
        )}
        {/* Details */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="space-y-4">
            <div
              className={`flex items-start space-x-4 p-4 rounded-xl shadow-sm border ${cardBg}`}
            >
              <span className="text-2xl">📍</span>
              <div className="w-full">
                <div>
                  <p className={`text-sm font-medium ${textMuted}`}>{t("common.address")}</p>
                  <p className={heading}>{localizedPlace.address}</p>
                </div>
                {localizedPlace.addressLink && (
                  <a
                    href={localizedPlace.addressLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-3 ml-auto flex w-fit items-center justify-center gap-2 px-4 py-2 ${buttonBg} rounded-lg text-sm font-medium transition`}
                  >
                    <span>🗺️</span>
                    <span>{t("common.viewMaps")}</span>
                  </a>
                )}
              </div>
            </div>

            <div
              className={`flex items-start space-x-4 p-4 rounded-xl shadow-sm border ${cardBg}`}
            >
              <span className="text-2xl">📞</span>
              <div className="w-full">
                <p className={`text-sm font-medium ${textMuted}`}>{t("common.contact")}</p>
                <div className="mt-2 flex flex-col gap-2">
                  {phoneNumbers.map((phone) => {
                    const { type, number } = getPhoneNumber(phone);
                    const displayNumber = formatPhoneNumber(number);
                    const isWhatsApp = type.toLowerCase() === "whatsapp";

                    return (
                      <div
                        key={`${type}-${number}`}
                        className="flex flex-wrap items-center gap-3"
                      >
                        <a
                          href={
                            isWhatsApp
                              ? getWhatsAppLink(number)
                              : `tel:${number}`
                          }
                          aria-label={
                            isWhatsApp
                              ? `Start a WhatsApp conversation with ${displayNumber}`
                              : `Call ${displayNumber}`
                          }
                          className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 font-medium transition ${
                            isWhatsApp
                              ? "bg-[#25D366] text-white hover:bg-[#1DA851]"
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
                          <span>{displayNumber}</span>
                        </a>
                        {isWhatsApp && (
                          <span className={textMuted}>
                            {t("locations.communication")}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {localizedPlace.placesCalled && (
              <div
                className={`flex items-start space-x-4 p-4 rounded-xl shadow-sm border ${cardBg}`}
              >
                <span className="text-2xl">🌟</span>
                <div>
                  <p className={`text-sm font-medium ${textMuted}`}>{t("common.knownFor")}</p>
                  <p className={`italic ${heading}`}>
                    &quot;{localizedPlace.placesCalled}&quot;
                  </p>
                </div>
              </div>
            )}
            {/* Available groomers */}
            <div
              className={`rounded-3xl p-8 shadow-sm border ${cardBg}`}
            >
              <h2
                className={`text-3xl font-serif font-bold text-center mb-8 ${heading}`}
              >
                {t("common.groomers")}
              </h2>
              {availableGroomers.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {availableGroomers.map((groomer) => (
                    <div
                      key={groomer.id}
                      className={`flex items-center space-x-4 p-4 rounded-xl ${cardBgSoft}`}
                    >
                      {groomer.photo && (
                        <img
                          src={groomer.photo}
                          alt={groomer.name}
                          className="w-16 h-16 rounded-full object-cover border-2 border-amber-300"
                        />
                      )}
                      <div>
                        <h3 className={`font-semibold ${heading}`}>{groomer.name}</h3>
                        <p className={`text-xs mt-1 ${textMuted}`}>
                          {t("common.worksAt")} {groomer.placesIds.length}{" "}
                          {groomer.placesIds.length === 1 ? t("common.location_one") : t("common.location_many")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={`text-center ${textMuted}`}>
                  {t("common.noGroomers")}
                </p>
              )}
            </div>
            {localizedPlace.instagramCollaboration?.url && (
              <section className={`rounded-3xl p-8 shadow-sm border ${cardBg}`}>
                <h2 className={`text-2xl font-serif font-bold text-center mb-6 ${heading}`}>
                  {t("common.collaboration")}
                </h2>
                <a
                  href={localizedPlace.instagramCollaboration.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-4 p-4 rounded-xl ${cardBgSoft} transition hover:ring-2 hover:ring-amber-400`}
                >
                  {localizedPlace.instagramCollaboration.avatarUrl && (
                    <img
                      src={localizedPlace.instagramCollaboration.avatarUrl}
                      alt={localizedPlace.instagramCollaboration.name ?? ""}
                      className="w-16 h-16 rounded-full object-cover border-2 border-amber-300"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className={`font-semibold ${heading}`}>
                      {localizedPlace.instagramCollaboration.name}
                    </h3>
                    <span className="mt-1 inline-flex items-center gap-2 text-sm text-amber-600 hover:underline">
                      <InstagramIcon className="h-4 w-4 shrink-0" />
                      {t("common.viewInstagram")}
                    </span>
                  </div>
                </a>
              </section>
            )}
          </div>

          {/* Gallery */}
          <div
            className={`p-4 rounded-xl shadow-sm border ${cardBg}`}
          >
            <h3
              className={`text-sm font-semibold uppercase mb-4 ${textMuted}`}
            >
              {t("gallery.title")}
            </h3>
            <div ref={galleryRef} className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {photos.map((photo) => (
                <a
                  key={photo}
                  href={photo}
                  className="block overflow-hidden rounded-lg aspect-square"
                >
                  <img
                    src={photo}
                    alt={place.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
