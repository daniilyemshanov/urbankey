import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { cleanListingDescription, formatNumericRooms, buildTelegramPropertyHref } from "../src/utils/listingText.js";
import { buildOrganizationJsonLd, buildFaqJsonLd } from "../src/utils/structuredData.js";
import { YM_ID, trackGenerateLead } from "../src/analytics.js";
import { LEGAL_TEXTS } from "../src/legal/legalTexts.js";
import { classifyLead, CRM_DIRECTIONS } from "../api/_leadRouting.js";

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
