"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, Image as ImageIcon, QrCode, Share2, X } from "lucide-react";
import type { CountryRecord } from "@/types/country";
import { renderQrPngDataUrl, renderQrSvgString, triggerDownload } from "@/lib/qr";

export function ProfileQrActions({ country }: { country: CountryRecord }) {
  const [copied, setCopied] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [shareNote, setShareNote] = useState<string | null>(null);

  const profileUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/country/${country.slug}`
      : `https://atlasqr.app/country/${country.slug}`;

  useEffect(() => {
    if (!showQrModal) return;
    let cancelled = false;
    renderQrPngDataUrl({
      url: profileUrl,
      size: 640,
      includeFlagBadge: true,
      flagUrl: country.flagUrl,
    }).then((dataUrl) => {
      if (!cancelled) setQrDataUrl(dataUrl);
    });
    return () => {
      cancelled = true;
    };
  }, [showQrModal, profileUrl, country.flagUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${country.name} — Country Profile | AtlasQR`,
          text: country.tagline,
          url: profileUrl,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }
    await handleCopy();
    setShareNote("Copied URL");
    setTimeout(() => setShareNote(null), 2000);
  };

  const downloadPng = async () => {
    const dataUrl = await renderQrPngDataUrl({
      url: profileUrl,
      size: 1200,
      includeFlagBadge: true,
      flagUrl: country.flagUrl,
    });
    triggerDownload(`${country.slug}-qr-code.png`, dataUrl);
  };

  const downloadSvg = async () => {
    const svg = await renderQrSvgString({
      url: profileUrl,
      includeFlagBadge: true,
      flagUrl: country.flagUrl,
    });
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    triggerDownload(`${country.slug}-qr-code.svg`, url);
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
        <button
          type="button"
          onClick={() => setShowQrModal(true)}
          className="col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 sm:col-span-1 cursor-pointer"
        >
          <QrCode className="h-4 w-4 shrink-0" />
          <span>Download This QR</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-2xs transition hover:bg-[var(--bg-subtle)] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="truncate">Copied Link</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Copy URL</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-2xs transition hover:bg-[var(--bg-subtle)] cursor-pointer"
        >
          <Share2 className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{shareNote || "Share"}</span>
        </button>

        <Link
          href={`/?country=${country.slug}#generator`}
          className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 px-3.5 py-2.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] sm:col-span-1"
        >
          Open in QR Studio
        </Link>
      </div>

      {showQrModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`QR code for ${country.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              aria-label="Close QR dialog"
              className="absolute top-4 right-4 rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="space-y-1 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                Direct Country QR
              </p>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">{country.name}</h3>
            </div>

            <div className="mx-auto mt-5 w-full max-w-[230px] rounded-2xl border border-slate-200 bg-white p-3 shadow-md sm:max-w-[240px] sm:p-3.5">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt={`QR Code for ${country.name}`}
                  className="aspect-square w-full rounded-lg object-contain"
                />
              ) : (
                <div className="aspect-square w-full animate-pulse rounded-lg bg-slate-100" />
              )}
            </div>

            <p className="mt-3 w-full truncate text-center font-mono text-[11px] text-[var(--text-secondary)]">
              {profileUrl}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-2 min-[340px]:grid-cols-2 sm:gap-2.5">
              <button
                type="button"
                onClick={downloadPng}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
              >
                <ImageIcon className="h-4 w-4" />
                Save PNG
              </button>
              <button
                type="button"
                onClick={downloadSvg}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Save SVG
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
