import test from "node:test";
import assert from "node:assert/strict";
import { extractStoragePath, cleanupOrphanedStorage } from "../api/_storageCleanup.js";

test("extractStoragePath корректно парсит public/sign URL и игнорирует чужие бакеты", () => {
    assert.equal(
        extractStoragePath(
            "https://abc.supabase.co/storage/v1/object/public/images/folder/flat%201.jpg?width=800",
            "images"
        ),
        "folder/flat 1.jpg"
    );
    assert.equal(
        extractStoragePath(
            "https://abc.supabase.co/storage/v1/object/sign/videos/tour.mp4?token=xyz",
            "videos"
        ),
        "tour.mp4"
    );
    assert.equal(
        extractStoragePath("https://abc.supabase.co/storage/v1/object/public/videos/tour.mp4", "images"),
        null
    );
});

const makeMockSupabase = ({ tables = {}, storage = {}, failTable = null } = {}) => {
    const removed = [];
    return {
        removed,
        from(table) {
            return {
                select() { return this; },
                order() { return this; },
                async range() {
                    if (failTable === table) {
                        return { data: null, error: { message: `db error on ${table}` } };
                    }
                    return { data: tables[table] || [], error: null };
                },
            };
        },
        storage: {
            from(bucket) {
                return {
                    async list(prefix) {
                        const key = prefix ? `${bucket}/${prefix}` : bucket;
                        return { data: storage[key] || [], error: null };
                    },
                    async remove(paths) {
                        removed.push({ bucket, paths });
                        return { error: null };
                    },
                };
            },
        },
    };
};

test("cleanupOrphanedStorage удаляет только старые осиротевшие файлы, сохраняя активные и свежие", async () => {
    const nowMs = Date.parse("2026-12-03T12:00:00Z");
    const oldTs = "2026-12-01T10:00:00Z";
    const freshTs = "2026-12-03T11:30:00Z";

    const supabase = makeMockSupabase({
        tables: {
            cardss: [{ id: 1, image: "https://x.supabase.co/storage/v1/object/public/images/active-card.jpg" }],
            villas: [{ id: 1, images: ["https://x.supabase.co/storage/v1/object/public/images/nested/villa.jpg"], video: null, videos: [] }],
            commercials: [],
            commercial_pages: [{ id: 1, images: [], video: "https://x.supabase.co/storage/v1/object/public/videos/active.mp4", videos: [] }],
            profiles: [{ id: "u1", avatar_url: "https://x.supabase.co/storage/v1/object/public/images/avatar.png" }],
            bot_pending_albums: [{ id: 1, images: ["https://x.supabase.co/storage/v1/object/public/images/pending.jpg"], video: null, videos: [] }],
        },
        storage: {
            images: [
                { id: "1", name: "active-card.jpg", created_at: oldTs },
                { id: "2", name: "avatar.png", created_at: oldTs },
                { id: "3", name: "pending.jpg", created_at: oldTs },
                { id: "4", name: "fresh-orphan.jpg", created_at: freshTs },
                { id: "5", name: "old-orphan.jpg", created_at: oldTs },
                { id: null, name: "nested" },
            ],
            "images/nested": [
                { id: "6", name: "villa.jpg", created_at: oldTs },
                { id: "7", name: "old-nested-orphan.jpg", created_at: oldTs },
            ],
            videos: [
                { id: "8", name: "active.mp4", created_at: oldTs },
                { id: "9", name: "orphan.mp4", created_at: oldTs },
            ],
        },
    });

    const dry = await cleanupOrphanedStorage({ supabase, dryRun: true, nowMs });
    assert.equal(dry.buckets.images.orphanedCount, 2);
    assert.equal(dry.buckets.images.deletedCount, 0);
    assert.equal(supabase.removed.length, 0);

    const res = await cleanupOrphanedStorage({ supabase, dryRun: false, nowMs });
    assert.equal(res.buckets.images.deletedCount, 2);
    assert.equal(res.buckets.videos.deletedCount, 1);
    assert.deepEqual(supabase.removed, [
        { bucket: "images", paths: ["old-orphan.jpg", "nested/old-nested-orphan.jpg"] },
        { bucket: "videos", paths: ["orphan.mp4"] },
    ]);
});

test("cleanupOrphanedStorage не удаляет ничего при ошибке чтения любой таблицы", async () => {
    const supabase = makeMockSupabase({
        failTable: "villas",
        storage: {
            images: [{ id: "1", name: "old-orphan.jpg", created_at: "2026-12-01T10:00:00Z" }],
        },
    });

    await assert.rejects(() => cleanupOrphanedStorage({ supabase, dryRun: false }), /Failed to read villas/);
    assert.equal(supabase.removed.length, 0);
});
