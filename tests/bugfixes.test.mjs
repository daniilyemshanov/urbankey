import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { cleanListingDescription } from "../src/utils/listingText.js";
import { buildOrganizationJsonLd, buildFaqJsonLd } from "../src/utils/structuredData.js";
import { YM_ID, trackGenerateLead } from "../src/analytics.js";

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
