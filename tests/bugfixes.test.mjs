import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { cleanListingDescription, formatNumericRooms, buildTelegramPropertyHref, handleMobileCardClick, sanitizePostgrestSearch } from "../src/utils/listingText.js";
import { buildOrganizationJsonLd, buildFaqJsonLd } from "../src/utils/structuredData.js";
import { YM_ID, trackGenerateLead } from "../src/analytics.js";
import { LEGAL_TEXTS } from "../src/legal/legalTexts.js";
import { classifyLead, CRM_DIRECTIONS } from "../api/_leadRouting.js";
import sitemapHandler from "../api/sitemap.js";
import { secretsMatch } from "../api/_auth.js";

test("cleanListingDescription убирает шаблонные хвосты Telegram/ИИ и лишние точки", () => {
    assert.equal(
        cleanListingDescription("Просторная квартира (ор-р Узбум).... Наш Сайт: urbankey.uz"),
        "Просторная квартира (ор-р Узбум)..."
    );
    assert.equal(
        cleanListingDescription("Офис в центре.\nЕсть готовый клиент на долгосрочную аренду по 2500$"),
        "Офис в центре."
    );
    assert.equal(
        cleanListingDescription("https://urbankey.uz\nОтличная локация"),
        "Отличная локация"
    );
    assert.equal(cleanListingDescription(null), "");
});

test("RealEstateAgent включает телефон, город и не содержит вымышленного уличного адреса", () => {
    const org = buildOrganizationJsonLd();
    assert.equal(org.telephone, "+998 78 707 04 47");
    assert.equal(org.address.addressLocality, "Tashkent");
    assert.equal(org.address.addressCountry, "UZ");
    assert.equal("streetAddress" in org.address, false);
});

test("FAQPage JSON-LD генерируется на трёх языках", () => {
    for (const lang of ["ru", "en", "uz"]) {
        const faq = buildFaqJsonLd(lang);
        assert.equal(faq["@type"], "FAQPage");
        assert.equal(faq.mainEntity.length, 7);
    }
});

test("robots.txt разрешает ИИ-ботов и указывает llms.txt и sitemap.xml", () => {
    const robots = fs.readFileSync(new URL("../public/robots.txt", import.meta.url), "utf8");
    assert.match(robots, /User-agent:\s*GPTBot[\s\S]*Allow:\s*\//);
    assert.match(robots, /User-agent:\s*OAI-SearchBot[\s\S]*Allow:\s*\//);
    assert.match(robots, /Allow:\s*\/llms\.txt/);
    assert.match(robots, /Sitemap:\s*https:\/\/urbankey\.uz\/sitemap\.xml/);
    assert.ok(fs.existsSync(new URL("../public/llms.txt", import.meta.url)));
});

test("Яндекс Метрика: YM_ID задан и reachGoal срабатывает на generate_lead", () => {
    assert.equal(YM_ID, 114836612);
    const ymCalls = [];
    const gaCalls = [];
    globalThis.window = {
        dataLayer: [],
        gtag: (...args) => gaCalls.push(args),
        ym: (...args) => ymCalls.push(args),
        location: { href: "https://urbankey.uz/ru", pathname: "/ru", origin: "https://urbankey.uz", search: "" },
    };
    trackGenerateLead({ source: "Connect" });
    assert.equal(gaCalls.length, 1);
    assert.deepEqual(ymCalls, [[114836612, "reachGoal", "generate_lead"]]);
});

test("formatNumericRooms форматирует голые числа и сохраняет текстовые значения", () => {
    assert.equal(formatNumericRooms("1", "ru"), "1 комната");
    assert.equal(formatNumericRooms("3", "ru"), "3 комнаты");
    assert.equal(formatNumericRooms("5", "ru"), "5 комнат");
    assert.equal(formatNumericRooms("1", "en"), "1 room");
    assert.equal(formatNumericRooms("3", "en"), "3 rooms");
    assert.equal(formatNumericRooms("3", "uz"), "3 xona");
    assert.equal(formatNumericRooms("3 комнаты", "ru"), "3 комнаты");
    assert.equal(formatNumericRooms("", "ru"), "");
});

test("buildTelegramPropertyHref формирует ссылку со свёрстанным объектом", () => {
    const href = buildTelegramPropertyHref({
        prefix: "Здравствуйте! Интересует объект:",
        title: "Квартира в центре",
        pageUrl: "https://urbankey.uz/ru/property/69",
    });
    assert.ok(href.startsWith("https://t.me/VladislavBroker?text="));
    const decoded = decodeURIComponent(href.split("?text=")[1]);
    assert.match(decoded, /Квартира в центре/);
    assert.match(decoded, /https:\/\/urbankey\.uz\/ru\/property\/69/);
});

test("Политика конфиденциальности упоминает Яндекс.Метрику на всех языках", () => {
    assert.match(LEGAL_TEXTS.privacy.ru.sections[4].p[0], /Яндекс\.Метрика/);
    assert.match(LEGAL_TEXTS.privacy.en.sections[4].p[0], /Yandex Metrica/);
    assert.match(LEGAL_TEXTS.privacy.uz.sections[4].p[0], /Yandex Metrika/);
});

test("Connect_one с property_category=apartment маршрутизируется как жилая, а не коммерция", () => {
    const sellApt = classifyLead({
        source: "Connect_one",
        data: { firstname: "Алишер", phone: "901234567", inquiry_key: "sell", property_category: "apartment" },
    });
    assert.equal(sellApt.propertyType, "apartment");
    assert.equal(sellApt.direction.key, CRM_DIRECTIONS.APARTMENT_OWNERS.key);
});

test("sitemap выводит lastmod по seo_lastmod для квартир и откатывается при отсутствии колонки", async () => {
    const prevUrl = process.env.VITE_SUPABASE_URL;
    const prevKey = process.env.VITE_SUPABASE_KEY;
    const prevFetch = globalThis.fetch;

    process.env.VITE_SUPABASE_URL = "https://fake.supabase.co";
    process.env.VITE_SUPABASE_KEY = "anon-key";

    globalThis.fetch = async (url) => {
        const u = String(url);
        if (u.includes("/cardss_public") && u.includes("seo_lastmod")) {
            return new Response(JSON.stringify([{ id: 186, title_ru: "Кв", title_en: "", title_uz: "", seo_lastmod: "2026-12-02T10:15:00Z" }]), { status: 200 });
        }
        if (u.includes("/villas")) {
            return new Response(JSON.stringify([{ id: 1, card_id: 186 }]), { status: 200 });
        }
        if (u.includes("/commercials_public") && u.includes("seo_lastmod")) {
            return new Response(JSON.stringify({ message: "column commercials_public.seo_lastmod does not exist" }), { status: 400 });
        }
        if (u.includes("/commercials_public")) {
            return new Response(JSON.stringify([{ id: 145, title_ru: "Офис", title_en: "", title_uz: "", delivery_date: "2026-12-01" }]), { status: 200 });
        }
        return new Response("[]", { status: 200 });
    };

    try {
        const out = { headers: {}, statusCode: 200, body: "" };
        await sitemapHandler(
            { headers: {} },
            { setHeader: (k, v) => { out.headers[k] = v; }, status: (c) => { out.statusCode = c; return { send: (b) => { out.body = b; } }; } }
        );
        assert.equal(out.statusCode, 200);
        assert.match(out.body, /<loc>https:\/\/urbankey\.uz\/ru\/property\/186<\/loc>\s*<lastmod>2026-12-02<\/lastmod>/);
        assert.match(out.body, /<loc>https:\/\/urbankey\.uz\/ru\/commercial\/145<\/loc>\s*<lastmod>2026-12-01<\/lastmod>/);
    } finally {
        globalThis.fetch = prevFetch;
        if (prevUrl === undefined) delete process.env.VITE_SUPABASE_URL;
        else process.env.VITE_SUPABASE_URL = prevUrl;
        if (prevKey === undefined) delete process.env.VITE_SUPABASE_KEY;
        else process.env.VITE_SUPABASE_KEY = prevKey;
    }
});

test("handleMobileCardClick открывает карточку только на мобильном и игнорирует внутренние кнопки", () => {
    const prevWin = globalThis.window;
    let navigated = [];
    let marked = 0;

    try {
        // Desktop (>768px): tap on card body does nothing
        globalThis.window = { matchMedia: () => ({ matches: false }) };
        handleMobileCardClick(
            { target: { closest: () => null } },
            (to) => navigated.push(to),
            "/ru/property/1",
            () => { marked += 1; }
        );
        assert.deepEqual(navigated, []);
        assert.equal(marked, 0);

        // Mobile (<=768px): tap on inner button/link does not hijack click
        globalThis.window = { matchMedia: () => ({ matches: true }) };
        handleMobileCardClick(
            { target: { closest: () => ({}) } },
            (to) => navigated.push(to),
            "/ru/property/1",
            () => { marked += 1; }
        );
        assert.deepEqual(navigated, []);
        assert.equal(marked, 0);

        // Mobile (<=768px): tap on card body navigates and marks viewed
        handleMobileCardClick(
            { target: { closest: () => null } },
            (to) => navigated.push(to),
            "/ru/property/1",
            () => { marked += 1; }
        );
        assert.deepEqual(navigated, ["/ru/property/1"]);
        assert.equal(marked, 1);
    } finally {
        globalThis.window = prevWin;
    }
});

test("sanitizePostgrestSearch удаляет управляющие символы PostgREST и SQL-инъекций", () => {
    assert.equal(sanitizePostgrestSearch("'; DROP TABLE profiles; --"), "DROP TABLE profiles --");
    assert.equal(sanitizePostgrestSearch("Иван,role.eq.admin)"), "Иван role eq admin");
    assert.equal(sanitizePostgrestSearch("  Азиз_100%  "), "Азиз 100");
});

test("secretsMatch использует безопасное сравнение секретов", () => {
    assert.equal(secretsMatch("abc-123", "abc-123"), true);
    assert.equal(secretsMatch("abc-123", "abc-124"), false);
    assert.equal(secretsMatch("", "abc-123"), false);
    assert.equal(secretsMatch(undefined, "abc-123"), false);
});

test("isChunkLoadError распознаёт ошибки устаревших Vite-чанков и не путает обычные ошибки", async () => {
    const { isChunkLoadError } = await import("../src/utils/lazyWithRetry.js");
    assert.equal(
        isChunkLoadError(new TypeError("Failed to fetch dynamically imported module: https://urbankey.uz/assets/HomeSections-Ct-CY4t4.js")),
        true
    );
    assert.equal(isChunkLoadError(new Error("Importing a module script failed")), true);
    assert.equal(isChunkLoadError(new Error("Network error")), false);
});
