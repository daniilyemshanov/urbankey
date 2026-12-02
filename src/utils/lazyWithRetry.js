import { lazy } from "react";

const RELOAD_KEY = "uk_chunk_reload_at";
const RELOAD_COOLDOWN_MS = 15000;

export const isChunkLoadError = (err) => {
    const msg = String(err?.message || err || "");
    const name = String(err?.name || "");
    return (
        name === "ChunkLoadError" ||
        /Failed to fetch dynamically imported module/i.test(msg) ||
        /Importing a module script failed/i.test(msg) ||
        /error loading dynamically imported module/i.test(msg) ||
        /Loading chunk [\w-]+ failed/i.test(msg)
    );
};

export const tryReloadForStaleChunk = () => {
    if (typeof window === "undefined") return false;
    try {
        const prev = Number(window.sessionStorage.getItem(RELOAD_KEY) || "0");
        const now = Date.now();
        if (prev && now - prev < RELOAD_COOLDOWN_MS) {
            return false;
        }
        window.sessionStorage.setItem(RELOAD_KEY, String(now));
        window.location.reload();
        return true;
    } catch {
        return false;
    }
};

export const lazyWithRetry = (importer) =>
    lazy(() =>
        importer().catch((err) => {
            if (isChunkLoadError(err) && tryReloadForStaleChunk()) {
                return new Promise(() => {});
            }
            throw err;
        })
    );
