"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import type { CountryRecord } from "@/types/country";
import { formatPopulation } from "@/lib/countries";
import { renderQrPngDataUrl, renderQrSvgString, triggerDownload } from "@/lib/qr";

interface QrGeneratorCardProps {
  country: CountryRecord;
}

const emptySubscribe = () => () => {};

interface QrRenderState {
  key: string;
  dataUrl: string;
  errorMsg: string | null;
}

export function QrGeneratorCard({ country }: QrGeneratorCardProps) {
  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => ""
  );
  const [lanIp, setLanIp] = useState<string | null>(null);
  const [urlMode, setUrlMode] = useState<"origin" | "lan" | "custom">("origin");
  const [customBaseUrl, setCustomBaseUrl] = useState<string>("");
  const [showUrlEditor, setShowUrlEditor] = useState(false);

  const [includeFlagBadge, setIncludeFlagBadge] = useState(true);
  const [qrState, setQrState] = useState<QrRenderState>({
    key: "",
    dataUrl: "",
    errorMsg: null,
  });

  const [copied, setCopied] = useState(false);
  const [sharedStatus, setSharedStatus] = useState<string | null>(null);
  const [downloadingType, setDownloadingType] = useState<"png" | "svg" | null>(null);

  useEffect(() => {
    if (!origin) return;
    const host = new URL(origin).hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      fetch("/api/network-info")
        .then((r) => r.json())
        .then((data: { lanIp?: string | null }) => {
          if (data.lanIp) setLanIp(data.lanIp);
        })
        .catch(() => {});
    }
  }, [origin]);

  const isLocalhost = useMemo(() => {
    if (!origin) return false;
    return origin.includes("localhost") || origin.includes("127.0.0.1");
  }, [origin]);

  const activeBaseUrl = useMemo(() => {
    if (urlMode === "custom" && customBaseUrl.trim()) {
      return customBaseUrl.trim().replace(/\/+$/, "");
    }
    if (urlMode === "lan" && lanIp && typeof window !== "undefined") {
      const port = window.location.port ? `:${window.location.port}` : "";
      return `${window.location.protocol}//${lanIp}${port}`;
    }
    return origin || "https://atlasqr.app";
  }, [urlMode, customBaseUrl, lanIp, origin]);

  const targetUrl = `${activeBaseUrl}/country/${country.slug}`;
  const relativePath = `/country/${country.slug}`;
  const currentQrKey = `${targetUrl}|${includeFlagBadge}|${country.flagUrl}`;
  const isGenerating = qrState.key !== currentQrKey;
  const qrDataUrl = qrState.dataUrl;
  const errorMsg = qrState.errorMsg;

  useEffect(() => {
    let cancelled = false;

    renderQrPngDataUrl({
      url: targetUrl,
      size: 640,
      includeFlagBadge,
      flagUrl: country.flagUrl,
    })
      .then((dataUrl) => {
        if (!cancelled) {
          setQrState({ key: currentQrKey, dataUrl, errorMsg: null });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setQrState({
            key: currentQrKey,
            dataUrl: "",
            errorMsg: "Unable to render QR preview. Try switching to Standard QR mode.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [currentQrKey, targetUrl, includeFlagBadge, country.flagUrl]);

  const handleDownloadPng = async () => {
    setDownloadingType("png");
    try {
      const highResPng = await renderQrPngDataUrl({
        url: targetUrl,
        size: 1200,
        includeFlagBadge,
        flagUrl: country.flagUrl,
      });
      triggerDownload(`${country.slug}-qr-code.png`, highResPng);
    } finally {
      setDownloadingType(null);
    }
  };

  const handleDownloadSvg = async () => {
    setDownloadingType("svg");
    try {
      const svgString = await renderQrSvgString({
        url: targetUrl,
        includeFlagBadge,
        flagUrl: country.flagUrl,
      });
      const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);
      triggerDownload(`${country.slug}-qr-code.svg`, blobUrl);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
    } finally {
      setDownloadingType(null);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy method
      const input = document.createElement("input");
      input.value = targetUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${country.name} — Country Profile | AtlasQR`,
          text: `Scan or open ${country.name}'s digital country profile (${country.tagline}).`,
          url: targetUrl,
        });
        setSharedStatus("Shared");
        setTimeout(() => setSharedStatus(null), 2000);
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }
    await handleCopyLink();
    setSharedStatus("Link copied");
    setTimeout(() => setSharedStatus(null), 2000);
  };

  return (
    <section
      id="generator"
      aria-label="Live Country QR Code Generator"
      className="relative scroll-mt-20 overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl shadow-slate-900/5 dark:shadow-black/35"
    >
      {/* Subtle country flag palette top accent bar */}
      <div
        className="h-1.5 w-full"
        style={{
          background: `linear-gradient(90deg, ${country.palette.primary}, ${country.palette.secondary}, ${country.palette.accent})`,
        }}
      />

      <div className="grid grid-cols-1 gap-6 p-4 sm:gap-8 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-10">
        {/* Left: Selected Country Preview Details */}
        <div className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
              <Sparkles className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              Active QR Target • {country.continent}
            </span>
            <span className="font-mono text-xs font-medium text-[var(--text-secondary)]">
              ISO {country.cca2} / {country.cca3}
            </span>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
            <div className="relative w-32 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-slate-100 shadow-md dark:bg-slate-800 sm:w-40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={country.flagUrl}
                alt={`Official flag of ${country.name}`}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="min-w-0 space-y-1.5">
              <p className="text-xs font-semibold tracking-wider uppercase text-sky-700 dark:text-sky-400">
                {country.subregion}
              </p>
              <h2 className="break-words text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                {country.name}
              </h2>
              <p className="break-words text-sm text-[var(--text-secondary)]">
                {country.officialName}
                {country.nativeName !== country.name ? ` · ${country.nativeName}` : ""}
              </p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
            {country.description}
          </p>

          {/* Compact Key Stats Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 p-3">
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">Capital</p>
              <p className="mt-0.5 truncate text-sm font-semibold text-[var(--text-primary)]">
                {country.capital.join(", ")}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 p-3">
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">Population</p>
              <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                {formatPopulation(country.population)}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 p-3">
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">Currency</p>
              <p className="mt-0.5 truncate text-sm font-semibold text-[var(--text-primary)]">
                {country.currencies[0]
                  ? `${country.currencies[0].code} (${country.currencies[0].symbol})`
                  : "—"}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 p-3">
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">Languages</p>
              <p className="mt-0.5 truncate text-sm font-semibold text-[var(--text-primary)]">
                {country.languages.slice(0, 2).join(", ")}
              </p>
            </div>
          </div>

          {/* Profile Link CTA + Localhost Scan Helper */}
          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <Link
              href={relativePath}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 sm:w-auto"
            >
              Open Live Country Profile
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <a
              href="#explorer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)] sm:w-auto"
            >
              Switch Country
            </a>
          </div>

          {/* Smart Base URL / Mobile Scan Helper for localhost or custom deployment URL */}
          {(isLocalhost || showUrlEditor) && (
            <div className="rounded-2xl border border-amber-500/25 bg-amber-500/8 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-medium text-amber-800 dark:text-amber-300">
                  <Smartphone className="h-4 w-4 shrink-0" />
                  <span>
                    {isLocalhost
                      ? "Scanning from a smartphone on Wi-Fi?"
                      : "Target Base URL Settings"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {lanIp && (
                    <button
                      type="button"
                      onClick={() => setUrlMode(urlMode === "lan" ? "origin" : "lan")}
                      className={`rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer ${
                        urlMode === "lan"
                          ? "bg-amber-600 text-white"
                          : "bg-white/80 text-amber-900 hover:bg-white dark:bg-slate-800 dark:text-amber-200"
                      }`}
                    >
                      {urlMode === "lan" ? `Using Wi-Fi IP (${lanIp})` : `Use Wi-Fi IP (${lanIp})`}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowUrlEditor((v) => !v)}
                    className="rounded-lg bg-white/80 px-2.5 py-1 font-medium text-slate-700 hover:bg-white dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    {showUrlEditor ? "Hide Custom URL" : "Custom URL"}
                  </button>
                </div>
              </div>

              {showUrlEditor && (
                <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="url"
                    value={customBaseUrl}
                    onChange={(e) => {
                      setCustomBaseUrl(e.target.value);
                      setUrlMode(e.target.value.trim() ? "custom" : "origin");
                    }}
                    placeholder="https://your-public-domain.com"
                    className="min-w-0 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)] outline-none focus:border-sky-500"
                  />
                  {urlMode === "custom" && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomBaseUrl("");
                        setUrlMode("origin");
                      }}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Scannable QR Preview Studio */}
        <div
          id="qr-preview"
          className="flex min-w-0 scroll-mt-20 flex-col items-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-3.5 sm:p-6 lg:col-span-5"
        >
          {/* Style Toggle */}
          <div className="mb-4 flex w-full flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{includeFlagBadge ? "ECC-H • Flag Emblem" : "ECC-M • Classic Matrix"}</span>
            </span>
            <button
              type="button"
              onClick={() => setIncludeFlagBadge((v) => !v)}
              className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)] shadow-2xs transition hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              {includeFlagBadge ? "Switch to Pure QR" : "Add Flag Emblem"}
            </button>
          </div>

          {/* High-Contrast Scannable White QR Surface */}
          <div className="relative flex w-full max-w-[260px] flex-col items-center rounded-2xl border border-slate-200 bg-white p-3 shadow-lg sm:max-w-[280px] sm:p-4">
            <div className="relative w-full overflow-hidden rounded-xl bg-white">
              {isGenerating && !qrDataUrl ? (
                <div className="flex aspect-square w-full animate-pulse items-center justify-center rounded-xl bg-slate-100 text-xs font-medium text-slate-400">
                  Generating QR...
                </div>
              ) : errorMsg ? (
                <div className="flex aspect-square w-full items-center justify-center p-4 text-center text-xs text-rose-600">
                  {errorMsg}
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt={`Scannable QR code for ${country.name} country profile`}
                  className={`block aspect-square w-full object-contain transition-opacity duration-200 ${
                    isGenerating ? "opacity-60" : "opacity-100"
                  }`}
                />
              )}
            </div>

            <div className="mt-2.5 flex w-full items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
              <div className="flex min-w-0 items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={country.flagUrl}
                  alt=""
                  className="h-4 w-5.5 shrink-0 rounded-xs border border-slate-200 object-cover"
                />
                <span className="truncate text-xs font-bold text-slate-900">
                  {country.name}
                </span>
              </div>
              <span className="shrink-0 text-[10px] font-semibold tracking-wider uppercase text-slate-400">
                Scan Me
              </span>
            </div>
          </div>

          {/* Target URL Preview Bar */}
          <div className="mt-4 flex w-full min-w-0 items-center gap-2 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
            <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
            <span
              title={targetUrl}
              className="min-w-0 flex-1 truncate font-mono text-[11px] text-[var(--text-secondary)]"
            >
              {targetUrl}
            </span>
            <Link
              href={relativePath}
              title="Open profile in app"
              className="shrink-0 text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Primary Actions: Download PNG, Download SVG, Copy Link, Share */}
          <div className="mt-4 grid w-full grid-cols-1 gap-2 min-[340px]:grid-cols-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={isGenerating || downloadingType !== null}
              className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
            >
              <ImageIcon className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {downloadingType === "png" ? "Saving..." : "Download PNG"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleDownloadSvg}
              disabled={isGenerating || downloadingType !== null}
              className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-2xs transition hover:bg-[var(--bg-subtle)] disabled:opacity-60 cursor-pointer"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {downloadingType === "svg" ? "Saving..." : "Download SVG"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-2xs transition hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span className="truncate text-emerald-700 dark:text-emerald-300">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0" />
                  <span className="truncate">Copy Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-2xs transition hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <Share2 className="h-4 w-4 shrink-0" />
              <span className="truncate">{sharedStatus || "Share Profile"}</span>
            </button>
          </div>

          {!isLocalhost && !showUrlEditor && (
            <button
              type="button"
              onClick={() => setShowUrlEditor(true)}
              className="mt-3 text-[11px] font-medium text-[var(--text-secondary)] underline-offset-2 hover:text-[var(--text-primary)] hover:underline cursor-pointer"
            >
              Customize target domain
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
