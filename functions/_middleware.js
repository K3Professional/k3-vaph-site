// Philippines-only gate (Cloudflare Pages Function).
//
// Visitors in the Philippines see the site normally. Everyone else is sent to
// /outside-ph, which offers "I'm a Filipino working abroad" (a 90-day cookie)
// or the US K3 site. This is a friendly filter, not security: a VPN gets around
// it. The real protection is peso checkout with Philippine payment methods.
//
// Local testing (wrangler pages dev): add ?k3_country=PH or ?k3_country=US to
// any address, or send the header "x-k3-country: US". This only works on
// localhost, never on the live site.

const ALLOWED_COUNTRIES = new Set(["PH"]);

const OFW_COOKIE = "k3_ofw";
const OFW_MAX_AGE = 60 * 60 * 24 * 90; // 90 days

// Never gated: the certificate check (US businesses use it), the gate page
// itself, files the pages need, and pages every visitor must be able to read.
const OPEN_EXACT = new Set([
  "/verify", "/verify.html",
  "/outside-ph", "/outside-ph.html",
  "/privacy", "/privacy.html",
  "/terms", "/terms.html",
  "/robots.txt", "/sitemap.xml", "/favicon.ico",
  "/data/certificates.json",
]);
const OPEN_PREFIXES = ["/css/", "/fonts/", "/images/"];

// Link-preview and search crawlers come from outside the Philippines. Let them
// through, or Facebook previews and Google listings break.
const CRAWLERS = /facebookexternalhit|facebot|googlebot|google-inspectiontool|bingbot|linkedinbot|twitterbot|tiktokspider/i;

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);
  const path = url.pathname;

  // "I'm a Filipino working abroad": remember it, then continue.
  if (path === "/abroad") {
    return new Response(null, {
      status: 302,
      headers: {
        Location: safeNext(url.searchParams.get("next")),
        "Set-Cookie": `${OFW_COOKIE}=1; Max-Age=${OFW_MAX_AGE}; Path=/; SameSite=Lax${url.protocol === "https:" ? "; Secure" : ""}`,
        "Cache-Control": "no-store",
      },
    });
  }

  if (OPEN_EXACT.has(path) || OPEN_PREFIXES.some((p) => path.startsWith(p))) {
    return next();
  }

  const ua = request.headers.get("user-agent") || "";
  if (CRAWLERS.test(ua)) return next();

  if (hasCookie(request, OFW_COOKIE, "1")) return next();

  const country = countryOf(request, url);
  // Unknown country (no Cloudflare data): let them in rather than block.
  if (!country || ALLOWED_COUNTRIES.has(country)) return next();

  const target = new URL("/outside-ph", url);
  target.searchParams.set("next", path + url.search);
  return new Response(null, {
    status: 302,
    headers: { Location: target.pathname + target.search, "Cache-Control": "no-store" },
  });
}

function countryOf(request, url) {
  if (LOCAL_HOSTS.has(url.hostname)) {
    const fake = url.searchParams.get("k3_country") || request.headers.get("x-k3-country");
    if (fake) return fake.toUpperCase();
  }
  const c = request.cf && request.cf.country;
  return c ? String(c).toUpperCase() : null;
}

function hasCookie(request, name, value) {
  const header = request.headers.get("cookie") || "";
  return header.split(";").some((part) => {
    const [k, ...v] = part.trim().split("=");
    return k === name && v.join("=") === value;
  });
}

// Only ever send people to a page on this site.
function safeNext(next) {
  if (next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")) return next;
  return "/";
}
