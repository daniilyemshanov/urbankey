import { createHash, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { cleanupOrphanedStorage } from "./_storageCleanup.js";

const SUPABASE_TIMEOUT_MS = 10000;

function secretsMatch(provided, expected) {
    const a = createHash("sha256").update(String(provided)).digest();
    const b = createHash("sha256").update(String(expected)).digest();
    return timingSafeEqual(a, b);
}

function isAuthorized(req, secret) {
    const header = req.headers?.authorization;
    if (typeof header !== "string") return false;
    const match = header.match(/^Bearer\s+(.+)$/i);
    return Boolean(match) && secretsMatch(match[1].trim(), secret);
}

function getServiceClient() {
    const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_KEY;
    if (!url || !key) return null;

    return createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: {
            fetch: (input, init = {}) =>
                fetch(input, { ...init, signal: AbortSignal.timeout(SUPABASE_TIMEOUT_MS) }),
        },
    });
}

export default async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "GET" && req.method !== "POST") {
        res.setHeader("Allow", "GET, POST");
        return res.status(405).json({ error: "Method not allowed" });
    }

    const secret = process.env.CRON_SECRET;
    if (!secret) {
        return res.status(503).json({ error: "Endpoint is not configured" });
    }

    if (!isAuthorized(req, secret)) {
        return res.status(401).json({ error: "Unauthorized" });
    }

    const supabase = getServiceClient();
    if (!supabase) {
        return res.status(503).json({ ok: false, error: "Supabase service key not configured" });
    }

    const dryRun = req.query?.dryRun === "1" || req.query?.dryRun === "true";
    const parsedAge = Number(req.query?.minAgeHours);
    const minAgeHours =
        Number.isFinite(parsedAge) && parsedAge >= 1 && parsedAge <= 720 ? parsedAge : 24;

    try {
        const result = await cleanupOrphanedStorage({
            supabase,
            buckets: ["images", "videos"],
            minAgeHours,
            dryRun,
        });
        return res.status(200).json(result);
    } catch (err) {
        console.error("Storage cleanup error:", err?.message || err);
        return res.status(500).json({ ok: false, error: String(err?.message || err) });
    }
}
