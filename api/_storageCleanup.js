/**
 * Safe orphaned media cleanup for Supabase Storage (`images` and `videos` buckets).
 *
 * Safety invariants:
 * 1. Scans ALL referencing tables (`cardss`, `villas`, `commercials`, `commercial_pages`,
 *    `profiles`, `bot_pending_albums`) with full pagination.
 * 2. Aborts immediately without deleting ANY file if any DB read or Storage list fails.
 * 3. Only removes files older than `minAgeHours` (default 24h) so in-progress uploads
 *    are never touched.
 */

const PAGE_SIZE = 1000;
const REMOVE_BATCH_SIZE = 100;

export function extractStoragePath(rawUrl, bucket) {
    if (!rawUrl || typeof rawUrl !== "string") return null;
    const escapedBucket = String(bucket).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`/storage/v1/object/(?:public|sign)/${escapedBucket}/([^?#]+)`, "i");
    const match = rawUrl.match(re);
    if (!match) return null;
    try {
        return decodeURIComponent(match[1]).replace(/^\/+/, "");
    } catch {
        return match[1].replace(/^\/+/, "");
    }
}

async function fetchAllTableRows(supabase, table, columns) {
    const rows = [];
    for (let from = 0; ; from += PAGE_SIZE) {
        const { data, error } = await supabase
            .from(table)
            .select(columns)
            .order("id", { ascending: true })
            .range(from, from + PAGE_SIZE - 1);

        if (error) {
            throw new Error(`Failed to read ${table}: ${error.message}`);
        }
        if (!Array.isArray(data) || data.length === 0) break;
        rows.push(...data);
        if (data.length < PAGE_SIZE) break;
    }
    return rows;
}

function addUrlsToBucketSets(value, bucketSets) {
    if (!value) return;
    if (Array.isArray(value)) {
        for (const item of value) addUrlsToBucketSets(item, bucketSets);
        return;
    }
    if (typeof value !== "string") return;
    for (const [bucket, set] of bucketSets.entries()) {
        const path = extractStoragePath(value, bucket);
        if (path) set.add(path);
    }
}

export async function collectReferencedPaths(supabase, buckets = ["images", "videos"]) {
    const bucketSets = new Map(buckets.map((b) => [b, new Set()]));

    const sources = [
        { table: "cardss", columns: "id, image", fields: ["image"] },
        { table: "villas", columns: "id, images, video, videos", fields: ["images", "video", "videos"] },
        { table: "commercials", columns: "id, image", fields: ["image"] },
        { table: "commercial_pages", columns: "id, images, video, videos", fields: ["images", "video", "videos"] },
        { table: "profiles", columns: "id, avatar_url", fields: ["avatar_url"] },
        { table: "bot_pending_albums", columns: "id, images, video, videos", fields: ["images", "video", "videos"] },
    ];

    const results = await Promise.all(
        sources.map((src) => fetchAllTableRows(supabase, src.table, src.columns))
    );

    results.forEach((rows, idx) => {
        const { fields } = sources[idx];
        for (const row of rows) {
            for (const field of fields) {
                addUrlsToBucketSets(row[field], bucketSets);
            }
        }
    });

    return bucketSets;
}

export async function listBucketFiles(supabase, bucket, prefix = "") {
    const files = [];
    for (let offset = 0; ; offset += PAGE_SIZE) {
        const { data, error } = await supabase.storage
            .from(bucket)
            .list(prefix, { limit: PAGE_SIZE, offset });

        if (error) {
            throw new Error(`Failed to list storage ${bucket}/${prefix}: ${error.message}`);
        }
        if (!Array.isArray(data) || data.length === 0) break;

        for (const item of data) {
            if (!item?.name) continue;
            const fullPath = prefix ? `${prefix}/${item.name}` : item.name;
            if (item.id == null) {
                const nested = await listBucketFiles(supabase, bucket, fullPath);
                files.push(...nested);
            } else {
                files.push({
                    path: fullPath,
                    createdAt: item.created_at || item.updated_at || null,
                });
            }
        }

        if (data.length < PAGE_SIZE) break;
    }
    return files;
}

export async function cleanupOrphanedStorage({
    supabase,
    buckets = ["images", "videos"],
    minAgeHours = 24,
    dryRun = false,
    nowMs = Date.now(),
}) {
    const referencedByBucket = await collectReferencedPaths(supabase, buckets);
    const minAgeMs = Math.max(0, Number(minAgeHours) || 0) * 3600_000;

    const summary = {};

    for (const bucket of buckets) {
        const refSet = referencedByBucket.get(bucket) || new Set();
        const files = await listBucketFiles(supabase, bucket);

        const candidates = [];
        for (const file of files) {
            if (refSet.has(file.path)) continue;
            const ts = file.createdAt ? Date.parse(file.createdAt) : NaN;
            if (!Number.isFinite(ts)) continue;
            if (nowMs - ts < minAgeMs) continue;
            candidates.push(file.path);
        }

        let deleted = 0;
        if (!dryRun && candidates.length > 0) {
            for (let i = 0; i < candidates.length; i += REMOVE_BATCH_SIZE) {
                const batch = candidates.slice(i, i + REMOVE_BATCH_SIZE);
                const { error } = await supabase.storage.from(bucket).remove(batch);
                if (error) {
                    throw new Error(`Failed to remove batch in ${bucket}: ${error.message}`);
                }
                deleted += batch.length;
            }
        }

        summary[bucket] = {
            totalFiles: files.length,
            referencedCount: refSet.size,
            orphanedCount: candidates.length,
            deletedCount: deleted,
            sampleOrphans: candidates.slice(0, 20),
        };
    }

    return {
        ok: true,
        dryRun,
        minAgeHours,
        buckets: summary,
    };
}
