import { createHash, timingSafeEqual } from "node:crypto";

export function secretsMatch(provided, expected) {
    if (typeof provided !== "string" || typeof expected !== "string" || !provided || !expected) {
        return false;
    }
    const a = createHash("sha256").update(provided).digest();
    const b = createHash("sha256").update(expected).digest();
    return timingSafeEqual(a, b);
}

export function isAuthorized(req, secret) {
    const header = req.headers?.authorization;
    if (typeof header !== "string") return false;
    const match = header.match(/^Bearer\s+(.+)$/i);
    return Boolean(match) && secretsMatch(match[1].trim(), secret);
}
