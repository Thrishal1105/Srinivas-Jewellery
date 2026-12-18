import http from "k6/http";
import { check, sleep } from "k6";
import { Counter, Rate } from "k6/metrics";

const targetVUs = Number(__ENV.TARGET_VUS || "10");
const duration = __ENV.TARGET_DURATION || "20s";
const baseUrl = (__ENV.TARGET_BASE_URL || "http://127.0.0.1:3100").replace(/\/$/, "");

export const unexpectedErrors = new Rate("unexpected_errors");
export const rateLimitedCount = new Counter("http_429_rate_limited");

export const options = {
  scenarios: {
    weighted_browsing: {
      executor: "ramping-vus",
      startVUs: Math.min(2, targetVUs),
      stages: [
        { duration: "10s", target: targetVUs },
        { duration, target: targetVUs },
        { duration: "5s", target: 0 },
      ],
      gracefulRampDown: "5s",
    },
  },
  thresholds: {
    unexpected_errors: [
      { threshold: "rate<0.01" },
      { threshold: "rate<0.05", abortOnFail: true, delayAbortEval: "15s" },
    ],
    http_req_duration: ["p(95)<500"],
  },
};

const SEARCH_TERMS = ["gold", "haram", "necklace", "bangle", "ring", "earring", "silver", "platinum"];
const PRODUCT_SLUGS = [
  "lakshmi-temple-gold-haram",
  "royal-kasu-mala-necklace",
  "wanaparthy-rope-gold-chain",
  "tulsi-leaf-gold-ring",
  "beaded-festive-bangles-set",
];
const MATERIALS = ["gold", "silver", "platinum", "diamond", "artificial"];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function browsingScenario() {
  const roll = Math.random();
  let res;

  if (roll < 0.35) {
    // 35%: English / Telugu Homepage
    const locale = Math.random() < 0.75 ? "en" : "te";
    res = http.get(`${baseUrl}/${locale}`, { tags: { endpoint: "homepage" } });
  } else if (roll < 0.65) {
    // 30%: Catalogue / Filtered API
    if (Math.random() < 0.5) {
      const mat = pick(MATERIALS);
      res = http.get(`${baseUrl}/api/products?material=${mat}&page=1&limit=24`, {
        tags: { endpoint: "api_products_filtered" },
      });
    } else {
      res = http.get(`${baseUrl}/en/jewellery?material=${pick(MATERIALS)}`, {
        tags: { endpoint: "catalogue_page" },
      });
    }
  } else if (roll < 0.85) {
    // 20%: Product Detail Page
    res = http.get(`${baseUrl}/en/product/${pick(PRODUCT_SLUGS)}`, {
      tags: { endpoint: "pdp" },
    });
  } else {
    // 15%: Search API & Metal Rates
    if (Math.random() < 0.7) {
      res = http.get(
        `${baseUrl}/api/search?q=${encodeURIComponent(pick(SEARCH_TERMS))}&page=1`,
        { tags: { endpoint: "api_search" } },
      );
    } else {
      res = http.get(`${baseUrl}/api/metal-rates`, {
        tags: { endpoint: "api_metal_rates" },
      });
    }
  }

  if (res.status === 429) {
    rateLimitedCount.add(1);
    unexpectedErrors.add(false);
  } else {
    const ok = res.status >= 200 && res.status < 300;
    unexpectedErrors.add(!ok);
    check(res, {
      "status is 2xx": (r) => r.status >= 200 && r.status < 300,
    });
  }

  sleep(0.5 + Math.random() * 1.0);
}
