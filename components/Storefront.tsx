import Head from "next/head";
import { useState, useEffect, useRef, ReactNode } from "react";
import { useRouter } from "next/router";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Search,
  Menu,
  X,
  Phone,
  MapPin,
  Clock,
  MessageCircle,
  Navigation,
  ZoomIn,
  Coins,
  Sparkles,
  HeartHandshake,
  Gem,
  Flower2,
  Hammer,
  Sun,
  Languages,
} from "lucide-react";
import {
  Data,
  Product,
  brand,
  materials,
  categories,
  translate,
  kinds,
  kind,
  related,
  defaults,
  photoURL,
  currentRates,
} from "../model";
type Props = {
  data: Data;
  lang: string;
  path: string;
  base: string;
  wa: string;
  media: string;
  index: boolean;
};
const paths = ["", "catalogue", "about", "services", "contact"];
const ref = (id: number, w = 1600) => "/ref/" + id + "-" + w + ".webp";
function Ornament() {
  return (
    <span className="orn" aria-hidden="true">
      ✧
    </span>
  );
}
function Section({
  title,
  tag,
  children,
  action,
}: {
  title: string;
  tag?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="wrap section reveal">
      <div className="sectionHead">
        <div>
          {tag && <small>{tag}</small>}
          <h2>{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
export default function Storefront({
  data,
  lang,
  path,
  base,
  wa,
  media,
  index,
}: Props) {
  const router = useRouter(),
    te = lang === "te",
    L = (a: string, b: string) => (te ? b : a),
    T = (s: string) => (te ? translate[s] || s : s);
  const home = "/" + lang,
    shop = home + "/catalogue",
    s = { ...defaults(wa), ...data.settings },
    address = te ? s.addressTe : s.address,
    hours =
      (te ? s.hoursTe : "") ||
      s.hours ||
      L("Call to confirm hours", "సమయాలకు ఫోన్ చేయండి");
  const products = data.products,
    p = products.find((p) => "design/" + p.id === path),
    name = brand[+te],
    titleOf = (p: Product) => L(p.n, p.t);
  const nav = te
    ? ["ముఖపుట", "ఆభరణాలు", "మా గురించి", "సేవలు", "సంప్రదించండి"]
    : ["Home", "Catalogue", "About", "Services", "Contact"];
  const refSet = (id: number) =>
    ref(id, 480) + " 480w, " + ref(id, 1600) + " 1600w";
  const pageTitleMap: Record<string, string> = {
    "": L(
      "Gold, Silver & Diamond Jewellery in Wanaparthy",
      "వనపర్తిలో బంగారం, వెండి, వజ్ర ఆభరణాలు",
    ),
    catalogue: L(
      "Jewellery Catalogue — Gold, Silver, Diamond & Platinum",
      "ఆభరణాల జాబితా — బంగారం, వెండి, వజ్రం, ప్లాటినం",
    ),
    about: L(
      "About Our Craft in Wanaparthy",
      "మా గురించి — వనపర్తి నగల నైపుణ్యం",
    ),
    services: L(
      "Custom Jewellery, Repairs & Polishing Services",
      "ప్రత్యేక ఆభరణాలు, మరమ్మతులు, పాలిష్ సేవలు",
    ),
    contact: L(
      "Contact & Visit Us in Wanaparthy",
      "సంప్రదించండి — వనపర్తి చిరునామా",
    ),
  };
  const pageDescMap: Record<string, string> = {
    "": L(
      "Explore traditional gold, silver, diamond and platinum jewellery designs, daily metal rates and custom work at Srinivas Jewellery & Works in Wanaparthy, Telangana.",
      "వనపర్తి, తెలంగాణలోని శ్రీనివాస జ్యూవెల్లరి & వర్క్స్‌లో సంప్రదాయ బంగారం, వెండి, వజ్ర, ప్లాటినం ఆభరణాల నమూనాలు, రోజువారీ లోహాల ధరలు మరియు ప్రత్యేక తయారీ చూడండి.",
    ),
    catalogue: L(
      "Browse jewellery designs by material, category and type including temple necklaces, jhumkas, bangles, rings, chains and silver anklets. Enquire for availability.",
      "లోహం, విభాగం, రకం ప్రకారం ఆలయ హారాలు, బుట్టలు, గాజులు, ఉంగరాలు, గొలుసులు, వెండి పట్టీలు చూడండి. లభ్యత కోసం అడగండి.",
    ),
    about: L(
      "Learn about Srinivas Jewellery & Works in Wanaparthy — traditional motifs, gold and silver craftsmanship, and personalised custom jewellery discussions.",
      "వనపర్తిలోని శ్రీనివాస జ్యూవెల్లరి & వర్క్స్ గురించి తెలుసుకోండి — సంప్రదాయ నమూనాలు, బంగారం మరియు వెండి నైపుణ్యం, ప్రత్యేక డిజైన్లు.",
    ),
    services: L(
      "Custom jewellery design, traditional motifs, repairs and maintenance, cleaning and polishing, stone setting and silver anklets at Srinivas Jewellery & Works.",
      "శ్రీనివాస జ్యూవెల్లరి & వర్క్స్‌లో ప్రత్యేక ఆభరణాల తయారీ, సంప్రదాయ నమూనాలు, మరమ్మతులు, శుభ్రత-పాలిష్, రాళ్లు పొదగడం మరియు వెండి పట్టీల సేవలు.",
    ),
    contact: L(
      "Find Srinivas Jewellery & Works in Shankar Ganj, Wanaparthy, Telangana. Call, get directions or send a WhatsApp enquiry.",
      "శంకర్ గంజ్, వనపర్తి, తెలంగాణలోని శ్రీనివాస జ్యూవెల్లరి & వర్క్స్ చిరునామా, ఫోన్ నంబర్, దారి మరియు వాట్సాప్ వివరాలు.",
    ),
  };
  const title = p ? titleOf(p) : nav[paths.indexOf(path)],
    metaTitle = p
      ? `${titleOf(p)} — ${T(p.m)} ${T(kind(p))}`
      : pageTitleMap[path] || title,
    url = (l: string) => base + "/" + l + (path ? "/" + path : ""),
    desc = p ? L(p.d, p.u) : pageDescMap[path] || pageDescMap[""],
    metaDesc = p
      ? `${L(p.d, p.u)} ${T(p.m)} ${T(kind(p))} · ${L("Enquire at Srinivas Jewellery & Works, Wanaparthy.", "శ్రీనివాస జ్యూవెల్లరి & వర్క్స్, వనపర్తిలో వివరాలు అడగండి.")}`
      : pageDescMap[path] || pageDescMap[""];
  const src = (key: string, w = 1600) => photoURL(media, key, w);
  const ogImage = new URL(
    p ? src(p.photos[0].key) : ref(14),
    base,
  ).href;
  const crumbs = [
    { name: nav[0], item: base + home },
    ...(p
      ? [
          { name: nav[1], item: base + shop },
          { name: titleOf(p), item: url(lang) },
        ]
      : path
        ? [{ name: nav[paths.indexOf(path)], item: url(lang) }]
        : []),
  ];
  const orgId = base + "/#organization";
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": orgId,
      name: brand[0],
      url: base + "/en",
      logo: new URL("/logo.webp", base).href,
    },
    {
      "@type": "WebSite",
      name,
      url: base + home,
      description: desc,
      inLanguage: lang,
      publisher: { "@id": orgId },
    },
  ];
  if (path) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((crumb, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: crumb.name,
        item: crumb.item,
      })),
    });
  }
  if (p) {
    graph.push({
      "@type": "Product",
      name: titleOf(p),
      description:
        (p.status === "Reference" ? T("Reference") + " · " : "") + L(p.d, p.u),
      material: T(p.m),
      category: T(kind(p)),
      brand: { "@type": "Brand", name: brand[0] },
      image: p.photos.map((f) => new URL(src(f.key), base).href),
      url: url(lang),
      inLanguage: lang,
      ...(p.grams
        ? {
            weight: {
              "@type": "QuantitativeValue",
              value: p.grams,
              unitCode: "GRM",
            },
          }
        : {}),
    });
  } else if (path === "catalogue") {
    graph.push({
      "@type": "CollectionPage",
      name: title,
      url: url(lang),
      description: desc,
      inLanguage: lang,
    });
  } else if (path === "about") {
    graph.push({
      "@type": "AboutPage",
      name: title,
      url: url(lang),
      description: desc,
      inLanguage: lang,
    });
  } else if (path === "contact") {
    graph.push({
      "@type": "ContactPage",
      name: title,
      url: url(lang),
      description: desc,
      inLanguage: lang,
    });
  } else if (path === "services") {
    graph.push({
      "@type": "WebPage",
      name: title,
      url: url(lang),
      description: desc,
      inLanguage: lang,
    });
  }
  const q = (k: string) => String(router.query[k] || "");
  const [menu, setMenu] = useState(""),
    [slide, setSlide] = useState(0),
    [hovered, setHovered] = useState(false),
    [focused, setFocused] = useState(false),
    [reduced, setReduced] = useState(true),
    [hidden, setHidden] = useState(false),
    [photo, pick] = useState(0),
    [query, setQ] = useState(q("q")),
    [m, M] = useState(q("m")),
    [c, C] = useState(q("c")),
    [type, K] = useState(q("type")),
    [map, showMap] = useState(false),
    [loading, load] = useState(false);
  const zoom = useRef<HTMLDialogElement>(null),
    start = useRef(0),
    header = useRef<HTMLElement>(null);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") setMenu("");
    }
    function outside(e: PointerEvent) {
      if (!header.current?.contains(e.target as Node)) setMenu("");
    }
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    const io = new IntersectionObserver(
      (items) =>
        items.forEach((i) => {
          if (i.isIntersecting) {
            i.target.classList.add("arrive");
            io.unobserve(i.target);
          }
        }),
      { rootMargin: "50px" },
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    const clear = () => load(false);
    function clicking(e: MouseEvent) {
      if (
        !e.ctrlKey &&
        !e.metaKey &&
        (e.target as HTMLElement).closest('a[href^="/"]')
      )
        load(true);
    }
    document.addEventListener("click", clicking);
    window.addEventListener("pageshow", clear);
    return () => {
      io.disconnect();
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("click", clicking);
      window.removeEventListener("pageshow", clear);
    };
  }, []);
  useEffect(() => {
    if (path) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const onVis = () => setHidden(document.visibilityState === "hidden");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      mq.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [path]);
  useEffect(() => {
    if (path || reduced || hovered || focused || hidden) return;
    const timer = window.setInterval(() => {
      setSlide((curr) => (curr + 1) % 3);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [path, reduced, hovered, focused, hidden, slide]);
  const mapQuery = encodeURIComponent(s.address),
    directions =
      s.map || "https://www.google.com/maps/dir/?api=1&destination=" + mapQuery;
  const message = (text: string) =>
    "https://wa.me/" + s.whatsapp + "?text=" + encodeURIComponent(text);
  const intro =
    L("Hello, I’d like to enquire about ", "నమస్కారం, వివరాలు కావాలి ") +
    (p ? title + " · " + T(p.status) + " " + url(lang) : name);
  const ask = (
    <a className="btn" href={message(intro)}>
      <MessageCircle />
      {L("Enquire on WhatsApp", "వాట్సాప్‌లో అడగండి")}
    </a>
  );
  const dir = (
    <a className="lineLink" target="_blank" rel="noreferrer" href={directions}>
      <Navigation />
      {L("Get directions", "దారి చూడండి")}
    </a>
  );
  const more = (
    <a className="lineLink" href={shop}>
      {L("View all", "అన్నీ చూడండి")}
      <ArrowRight />
    </a>
  );
  const brandLink = (
    <a href={home} className="brand">
      <img width="41" height="41" src="/logo.webp" alt="" />
      <span>
        {L("Srinivas", "శ్రీనివాస")}
        <b>{L("Jewellery & Works", "జ్యూవెల్లరి & వర్క్స్")}</b>
      </span>
    </a>
  );
  const links = paths.map((v, i) => (
    <a
      key={v}
      href={home + (v ? "/" + v : "")}
      aria-current={v === path ? "page" : undefined}
    >
      {nav[i]}
    </a>
  ));
  const materialLinks = materials.map((v) => (
    <a key={v} href={shop + "?m=" + v}>
      {T(v)}
    </a>
  ));
  const designs = (list: Product[]) => (
    <div className="designs">
      {list.map((x) => {
        const f = x.photos[0],
          id = Number(f.key.split("/ref/")[1]),
          w = f.width || (id >= 15 ? 619 : 1254);
        return (
          <a className="design" key={x.id} href={home + "/design/" + x.id}>
            <div className="frame">
              <img
                loading="lazy"
                decoding="async"
                src={src(f.key)}
                srcSet={
                  w > 480
                    ? src(f.key, 480) + " 480w, " + src(f.key) + " " + w + "w"
                    : undefined
                }
                sizes="(max-width:650px) 46vw, (max-width:940px) 30vw, 282px"
                alt={titleOf(x)}
              />
              <span>
                <ArrowUpRight />
              </span>
            </div>
            <small>
              {T(x.m)} · {T(kind(x))}
            </small>
            <h3>{titleOf(x)}</h3>
            {x.status !== "Reference" && (
              <span className="muted">{T(x.status)}</span>
            )}
          </a>
        );
      })}
    </div>
  );
  const slides = [
    [
      14,
      L("Rooted in tradition,", "సంప్రదాయానికి"),
      L("worn with love.", "ప్రేమతో."),
      L(
        "Temple motifs, intricate gold and a touch of Wanaparthy.",
        "ఆలయ కళ, బంగారు సొగసు, వనపర్తి నైపుణ్యం.",
      ),
      "Gold",
      L(
        "Gold temple Lakshmi necklace on silk",
        "పట్టు వస్త్రంపై బంగారు ఆలయ లక్ష్మీ హారం",
      ),
    ],
    [
      12,
      L("A little rhythm", "వెండి మువ్వల"),
      L("in silver.", "సంగీతం."),
      L(
        "Discover ornate anklets and finely detailed silver designs.",
        "మువ్వల పట్టీలు, వెండి నగలు చూడండి.",
      ),
      "Silver",
      L(
        "Ornate silver bell anklets on dark cloth",
        "నల్ల వస్త్రంపై మువ్వల వెండి పట్టీలు",
      ),
    ],
    [
      10,
      L("A study in", "మెరిసే"),
      L("light.", "వజ్రాలు."),
      L(
        "Solitaire silhouettes and delicate floral settings.",
        "సొలిటైర్, పూల నమూనాలు చూడండి.",
      ),
      "Diamond",
      L(
        "Diamond solitaire ring and floral necklace",
        "వజ్రాల సాలిటైర్ ఉంగరం మరియు పూల హారం",
      ),
    ],
  ] as const;
  const slideData = slides[slide],
    step = (n: number) => setSlide((slide + 3 + n) % 3);
  const services = [
    [
      Gem,
      L("Custom jewellery", "ప్రత్యేక ఆభరణాలు"),
      L(
        "Bring a sketch or a favourite motif. Discuss the shape, finish and fit in gold or silver.",
        "మీకు నచ్చిన నమూనాతో బంగారం లేదా వెండిలో ఆకారం, కొలతలు నిర్ణయించండి.",
      ),
    ],
    [
      Flower2,
      L("Traditional designs", "సంప్రదాయ నమూనాలు"),
      L(
        "Explore lotus, peacock and temple patterns for necklaces, earrings and matching pieces.",
        "హారాలు, బుట్టలకు తామర, నెమలి, ఆలయ నమూనాలు ఎంచుకోండి.",
      ),
    ],
    [
      Hammer,
      L("Repairs & maintenance", "మరమ్మతులు"),
      L(
        "Bring loose clasps, worn links or damaged pieces for an assessment before repair.",
        "వదులైన హుక్కులు, తెగిన గొలుసులు చూపించి మరమ్మతు వివరాలు అడగండి.",
      ),
    ],
    [
      Sun,
      L("Cleaning & polishing", "శుభ్రత, పాలిష్"),
      L(
        "Ask which cleaning and polishing methods suit the metal, stones and existing finish.",
        "లోహం, రాళ్లకు తగిన శుభ్రత, పాలిష్ గురించి అడగండి.",
      ),
    ],
    [
      Sparkles,
      L("Stone setting", "రాళ్లు పొదగడం"),
      L(
        "Discuss a new setting or have a loose stone and its support checked together.",
        "కొత్త రాళ్లు పొదగడం లేదా వదులైన రాళ్ల తనిఖీ గురించి మాట్లాడండి.",
      ),
    ],
    [
      HeartHandshake,
      L("Silver ornaments & anklets", "వెండి నగలు, పట్టీలు"),
      L(
        "Choose the length, bell detail and pattern for a custom pair of silver anklets.",
        "వెండి పట్టీల పొడవు, మువ్వలు, డిజైన్ ఎంచుకోండి.",
      ),
    ],
  ] as const;
  const rate = currentRates(data);
  const updated = data.updated
    ? new Date(data.updated).toLocaleString(te ? "te-IN" : "en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      }) + " IST"
    : "—";
  const filters = products.filter(
    (x) =>
      (!m || m === x.m) &&
      (!c || c === x.c) &&
      (!type || kind(x) === type) &&
      [x.n, x.t, x.d, x.u, x.m, T(x.m), kind(x), T(kind(x))]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const toggle = (v: string) => () => setMenu(menu === v ? "" : v);
  const story = L(
    "From a tiny floral stud to a layered bridal necklace, a design begins with the way you want to wear it. At Srinivas Jewellery & Works in Wanaparthy, we work with gold and silver, traditional motifs and individual requests.",
    "చిన్న పూల ముక్కుపుడక నుంచి పెళ్లి హారం వరకు మీ అభిరుచే మా నమూనాకు ఆరంభం. వనపర్తిలో బంగారం, వెండితో సంప్రదాయ, ప్రత్యేక నగలపై పని చేస్తాం.",
  );
  const notice = L(
    "Design inspiration · Please enquire for availability and custom options.",
    "నమూనా డిజైన్లు · లభ్యత, మార్పుల కోసం అడగండి.",
  );
  const visit = (
    <section className="visit">
      <div className="wrap">
        <div>
          <small>✧　{address}</small>
          <h2>{L("Let’s find your design.", "మీ నమూనాను ఎంచుకుందాం.")}</h2>
        </div>
        {ask}
        <a href={home + "/contact"}>
          {L("Plan a visit", "చిరునామా")} <ArrowRight />
        </a>
      </div>
    </section>
  );
  const teaser = (
    <section className="wrap story reveal">
      <img
        src={ref(4)}
        srcSet={refSet(4)}
        sizes="(max-width:680px) 92vw, 48vw"
        loading="lazy"
        decoding="async"
        alt={L("Gold rope chain", "బంగారు గొలుసు")}
      />
      <div>
        <small>{L("Our story", "మా కథ")}</small>
        <h2>{L("Made personal in Wanaparthy", "వనపర్తిలో మీకోసం")}</h2>
        <p>{story}</p>
        <a className="lineLink" href={home + "/about"}>
          {nav[2]}
          <ArrowRight />
        </a>
      </div>
    </section>
  );
  const city = L("Wanaparthy", "వనపర్తి");
  const docTitle = metaTitle.includes(city)
    ? `${metaTitle} | ${name}`
    : `${metaTitle} | ${name} · ${city}`;
  return (
    <>
      <Head>
        <title>{docTitle}</title>
        <meta name="description" content={metaDesc} />
        <link rel="canonical" href={url(lang)} />
        <meta property="og:type" content={p ? "product" : "website"} />
        <meta property="og:title" content={metaTitle + " | " + name} />
        <meta property="og:description" content={metaDesc} />
        <meta property="og:url" content={url(lang)} />
        <meta property="og:site_name" content={name} />
        <meta property="og:locale" content={te ? "te_IN" : "en_IN"} />
        <meta property="og:locale:alternate" content={te ? "en_IN" : "te_IN"} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={metaTitle + " | " + name} />
        <meta name="twitter:description" content={metaDesc} />
        <meta name="twitter:image" content={ogImage} />
        {!path && (
          <link rel="preload" as="image" href={ref(14)} fetchPriority="high" />
        )}
        {["en", "te", "x-default"].map((l) => (
          <link
            key={l}
            rel="alternate"
            hrefLang={l}
            href={url(l === "x-default" ? "en" : l)}
          />
        ))}
        {!index && <meta name="robots" content="noindex" />}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": graph,
            }).replace(/</g, "\\u003c"),
          }}
        />
      </Head>
      {loading && <div role="progressbar" className="progress" />}
      <header
        ref={header}
        className="mast"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setMenu("");
        }}
      >
        {brandLink}
        <nav aria-label={L("Primary", "ప్రధాన మెనూ")}>
          {links.map((a, i) =>
            i === 1 ? (
              <div className="catalogLink" key="cat">
                {a}
                <button
                  aria-label={L("Collections", "సేకరణలు")}
                  aria-expanded={menu === "collections"}
                  onClick={toggle("collections")}
                >
                  <ChevronDown />
                </button>
              </div>
            ) : (
              a
            ),
          )}
        </nav>
        <div className="tools">
          <button aria-label={L("Search", "వెతకండి")} onClick={toggle("search")}>
            <Search />
          </button>
          <a href={"/" + (te ? "en" : "te") + (path ? "/" + path : "")}>
            <Languages />
            {te ? "English" : "తెలుగు"}
          </a>
          <button
            className="hamb"
            aria-label="Menu"
            aria-expanded={menu === "menu"}
            onClick={toggle("menu")}
          >
            {menu === "menu" ? <X /> : <Menu />}
          </button>
        </div>
        {menu && (
          <div className={"drop " + menu}>
            {menu === "menu" ? (
              links
            ) : menu === "search" ? (
              <form action={shop}>
                <input
                  autoFocus
                  name="q"
                  aria-label="Search designs"
                  placeholder={L("Search designs", "నమూనాలు వెతకండి")}
                />
                <button>
                  <Search />
                  {L("Search", "వెతకండి")}
                </button>
              </form>
            ) : (
              <>
                <div>
                  <small>{L("Material", "లోహం")}</small>
                  {materialLinks}
                </div>
                <div>
                  <small>{L("Jewellery", "ఆభరణాలు")}</small>
                  {kinds.slice(0, 7).map((v) => (
                    <a key={v} href={shop + "?type=" + v}>
                      {T(v)}
                    </a>
                  ))}
                </div>
                <img src={ref(9, 480)} alt="" />
              </>
            )}
          </div>
        )}
      </header>
      <main className="public">
        {!path && (
          <>
            <section
              aria-label={L("Collections", "సేకరణలు")}
              aria-roledescription="carousel"
              className="hero"
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setHovered(true);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") setHovered(false);
              }}
              onFocus={() => setFocused(true)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget))
                  setFocused(false);
              }}
              onTouchStart={(e) => (start.current = e.touches[0].clientX)}
              onTouchEnd={(e) => {
                const dx = e.changedTouches[0].clientX - start.current;
                if (Math.abs(dx) > 55) step(dx > 0 ? -1 : 1);
              }}
            >
              {slides.map((item, i) => (
                <img
                  key={item[0]}
                  className={
                    "heroPic" +
                    (i === 0 ? " firstSlide" : "") +
                    (i === slide ? " active" : "")
                  }
                  aria-hidden={i !== slide}
                  fetchPriority={i === 0 ? "high" : "low"}
                  decoding="async"
                  src={ref(item[0])}
                  alt={i === slide ? item[5] : ""}
                />
              ))}
              <div className="wrap">
                <div className="heroCopy" key={slide}>
                  <small>
                    <Ornament />
                    {L("The Wanaparthy collection", "వనపర్తి సేకరణ")}
                  </small>
                  <h1
                    aria-live={
                      reduced || hovered || focused || hidden ? "polite" : "off"
                    }
                  >
                    {slideData[1]}
                    <br />
                    <em>{slideData[2]}</em>
                  </h1>
                  <p>{slideData[3]}</p>
                  <a
                    href={slide ? shop + "?m=" + slideData[4] : shop}
                    className="btn"
                  >
                    {L("Explore collections", "సేకరణలు చూడండి")} <ArrowRight />
                  </a>
                </div>
              </div>
            </section>
            <aside
              className="wrap rates"
              aria-label={L("Today’s metal rates", "ఈ రోజు లోహాల ధరలు")}
            >
              <div>
                <Coins />
                <div>
                  <h2>{L("Today’s metal rates", "ఈ రోజు లోహాల ధరలు")}</h2>
                  <span>
                    {L("Updated", "చివరి మార్పు")} · {updated}
                  </span>
                </div>
              </div>
              {["22K " + T("Gold"), "24K " + T("Gold"), T("Silver")].map(
                (x, i) => (
                  <div key={x}>
                    <i />
                    <div>
                      <span>{x} · ₹/g</span>
                      <strong>
                        {rate[i] ? "₹" + rate[i] : L("Unavailable", "లభ్యం కాదు")}
                      </strong>
                    </div>
                  </div>
                ),
              )}
            </aside>
            <Section title={L("Shop by material", "లోహం ప్రకారం")} action={more}>
              <div className="tiles">
                {materials.map((x, i) => (
                  <a key={x} href={shop + "?m=" + x}>
                    <img
                      loading="lazy"
                      decoding="async"
                      src={ref([6, 12, 10, 11][i])}
                      srcSet={refSet([6, 12, 10, 11][i])}
                      sizes="(max-width:680px) 46vw, (max-width:1000px) 23vw, 280px"
                      alt=""
                    />
                    <span>
                      {T(x)} <ArrowUpRight />
                    </span>
                  </a>
                ))}
              </div>
            </Section>
            <Section title={L("Shop by category", "ఆభరణాల రకాలు")}>
              <div className="circles">
                {[0, 3, 4, 5, 1, 6, 2, 7].map((v, i) => (
                  <a
                    key={v}
                    href={shop + "?type=" + encodeURIComponent(kinds[v])}
                  >
                    <img
                      loading="lazy"
                      decoding="async"
                      src={ref([11, 15, 17, 7, 9, 12, 3, 2][i], 480)}
                      alt=""
                    />
                    {T(kinds[v])}
                  </a>
                ))}
              </div>
            </Section>
            {products.length > 0 && (
              <Section
                title={L("Featured designs", "ఎంచుకున్న నమూనాలు")}
                tag={L("The design edit", "ప్రత్యేక సేకరణ")}
                action={more}
              >
                {designs(products.slice(0, 4))}
                <p className="muted">{notice}</p>
              </Section>
            )}
            <section className="bridal reveal">
              <img
                loading="lazy"
                decoding="async"
                src={ref(8)}
                srcSet={refSet(8)}
                sizes="(max-width:680px) 100vw, 53vw"
                alt={L(
                  "Traditional gold bridal jewellery set",
                  "సంప్రదాయ బంగారు పెళ్లి ఆభరణాల సెట్",
                )}
              />
              <div>
                <small>✧　{L("The bridal edit", "పెళ్లి నగలు")}</small>
                <h2>{L("A celebration in gold", "పసిడి వేడుక")}</h2>
                <p>
                  {L(
                    "Layer a temple necklace with sculpted bangles and a pair of jhumkas.",
                    "ఆలయ హారానికి గాజులు, బుట్టలు జత చేయండి.",
                  )}
                </p>
                <a className="btn" href={shop + "?m=Gold"}>
                  {L("Discover gold", "బంగారం చూడండి")}
                  <ArrowRight />
                </a>
              </div>
            </section>
            {products.length > 4 && (
              <Section
                title={L("Recommended designs", "మరిన్ని నమూనాలు")}
                action={more}
              >
                {designs(
                  products
                    .filter((x, i) => i > 3)
                    .sort(
                      (a, b) => Number(a.m === "Gold") - Number(b.m === "Gold"),
                    )
                    .slice(0, 4),
                )}
              </Section>
            )}
            <Section
              title={L("At your service", "మా సేవలు")}
              action={
                <a className="lineLink" href={home + "/services"}>
                  {nav[3]}
                  <ArrowRight />
                </a>
              }
            >
              <div className="highlights">
                {[services[0], services[2], services[5]].map(
                  ([Icon, label]) => (
                    <a href={home + "/services"} key={label}>
                      <Icon />
                      {label}
                      <ChevronRight />
                    </a>
                  ),
                )}
              </div>
            </Section>
            {teaser}
            {visit}
          </>
        )}
        {path === "catalogue" && (
          <section className="wrap inner">
            <small>{L("The collection", "సేకరణ")}</small>
            <h1>{L("Jewellery catalogue", "ఆభరణాల జాబితా")}</h1>
            <p>{notice}</p>
            <div className="filters">
              <label>
                <Search />
                <input
                  aria-label={L("Search designs", "వెతకండి")}
                  value={query}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={L("Search designs", "వెతకండి")}
                />
              </label>
              {(
                [
                  [m, M, materials, L("All materials", "అన్ని లోహాలు")],
                  [c, C, categories, L("All categories", "అన్ని విభాగాలు")],
                  [type, K, kinds, L("All types", "అన్ని రకాలు")],
                ] as const
              ).map(([v, set, list, label]) => (
                <select
                  aria-label={label}
                  value={v}
                  key={label}
                  onChange={(e) => set(e.target.value)}
                >
                  <option value="">{label}</option>
                  {list.map((x) => (
                    <option value={x} key={x}>
                      {T(x)}
                    </option>
                  ))}
                </select>
              ))}
            </div>
            <div className="between count">
              <span aria-live="polite">
                {filters.length}{" "}
                {L(
                  filters.length === 1 ? "design" : "designs",
                  filters.length === 1 ? "నమూనా" : "నమూనాలు",
                )}
              </span>
              <a className="lineLink" href={shop}>
                {L("Clear filters", "ఫిల్టర్లు తీసేయండి")}
              </a>
            </div>
            {filters.length ? (
              designs(filters)
            ) : (
              <div className="empty">
                <Gem />
                <h2>{L("No matching designs", "సరిపోలే నమూనాలు లేవు")}</h2>
                <p>
                  {L(
                    "Try another material or a shorter search.",
                    "మరో లోహం లేదా చిన్న పదం ప్రయత్నించండి.",
                  )}
                </p>
                {more}
              </div>
            )}
          </section>
        )}
        {p && (
          <>
            <div className="wrap inner">
              <a href={shop} className="lineLink">
                <ChevronLeft />
                {nav[1]}
              </a>
              <section className="detail">
                <div className="gallery">
                  <button
                    className="lead"
                    aria-label="Zoom"
                    onClick={() => zoom.current?.showModal()}
                  >
                    <img
                      key={photo}
                      alt={title}
                      src={src(p.photos[photo].key)}
                    />
                    <ZoomIn />
                  </button>
                  {p.photos.length > 1 && (
                    <div className="thumbs">
                      {p.photos.map((f, i) => (
                        <button
                          key={i}
                          aria-label={"Photo " + (i + 1)}
                          aria-pressed={photo === i}
                          onClick={() => pick(i)}
                        >
                          <img src={src(f.key, 480)} alt="" />
                        </button>
                      ))}
                    </div>
                  )}
                  <dialog ref={zoom} onClick={() => zoom.current?.close()}>
                    <button aria-label="Close">
                      <X />
                    </button>
                    <img src={src(p.photos[photo].key)} alt={title} />
                  </dialog>
                </div>
                <article>
                  <small>
                    {T(p.m)}　/　{T(kind(p))}
                  </small>
                  <h1>{title}</h1>
                  <p>{desc}</p>
                  <dl>
                    {[
                      [L("Metal / material", "లోహం"), T(p.m)],
                      [
                        L("Category", "విభాగం"),
                        kind(p) === p.c ? T(p.c) : T(p.c) + " · " + T(kind(p)),
                      ],
                      [L("Weight", "బరువు"), p.grams && p.grams + " g"],
                      [L("Purity", "స్వచ్ఛత"), p.purity],
                      [L("Dimensions", "కొలతలు"), p.size],
                      [
                        L("Availability", "లభ్యత"),
                        p.status === "Reference"
                          ? L("Design inspiration", "నమూనా మాత్రమే")
                          : T(p.status),
                      ],
                    ]
                      .filter(([, v]) => v)
                      .map(([k, v]) => (
                        <div key={k}>
                          <dt>{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                  </dl>
                  {(!p.grams || !p.purity || !p.size) && (
                    <p className="specNote">
                      <Gem />
                      {L("Enquire about ", "వివరాలు అడగండి · ")}
                      {[
                        !p.grams && L("weight", "బరువు"),
                        !p.purity && L("purity", "స్వచ్ఛత"),
                        !p.size && L("dimensions", "కొలతలు"),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                  {p.s &&
                    p.s !== p.m + " · " + p.c &&
                    !materials.some((material) =>
                      categories.some(
                        (category) => p.s === material + " · " + category,
                      ),
                    ) && <p>{L(p.s, p.v)}</p>}
                  {ask}
                  <p className="muted">
                    {L(
                      "Your draft includes the design name and link.",
                      "సందేశంలో నమూనా పేరు, లింక్ ఉంటాయి.",
                    )}
                  </p>
                </article>
              </section>
            </div>
            {related(products, p).length > 0 && (
              <Section
                title={L("You may also like", "ఇవి కూడా చూడండి")}
                action={more}
              >
                {designs(related(products, p))}
              </Section>
            )}
          </>
        )}
        {path === "about" && (
          <>
            <section className="wrap inner about">
              <div>
                <small>
                  {nav[2]}　/　{L("Wanaparthy", "వనపర్తి")}
                </small>
                <h1>
                  {L("The hands behind", "నగ వెనుక")}{" "}
                  <em>{L("the details", "నైపుణ్యం")}</em>
                </h1>
                <p>{story}</p>
                <a className="lineLink" href={shop}>
                  {L("Browse our designs", "నమూనాలు చూడండి")}
                  <ArrowRight />
                </a>
              </div>
              <div className="collage">
                <img
                  decoding="async"
                  src={ref(3)}
                  srcSet={refSet(3)}
                  sizes="(max-width:680px) 78vw, 38vw"
                  alt={L("Peacock pendant", "నెమలి లాకెట్")}
                />
                <img
                  decoding="async"
                  src={ref(2)}
                  srcSet={refSet(2)}
                  sizes="(max-width:680px) 38vw, 18vw"
                  alt={L("Floral studs", "పూల ముక్కుపుడకలు")}
                />
              </div>
            </section>
            <section className="wrap story reveal">
              <img
                loading="lazy"
                decoding="async"
                src={ref(5)}
                srcSet={refSet(5)}
                sizes="(max-width:680px) 92vw, 48vw"
                alt={L(
                  "Sunburst gold mangalsutra with black beads",
                  "నల్లపూసల సూర్య కిరణాల బంగారు మంగళసూత్రం",
                )}
              />
              <div>
                <small>{L("Our approach", "మా విధానం")}</small>
                <h2>{L("From motif to finish", "నమూనా నుంచి మెరుపు వరకు")}</h2>
                <p>
                  {L(
                    "The spacing of black beads, the curve of a leaf, the way a pendant sits against the neck. These are the details to bring to a custom design conversation.",
                    "నల్లపూసల మధ్య దూరం, ఆకు వంపు, మెడపై లాకెట్ నిలిచే తీరు వంటి వివరాలు మీ అభిరుచికి అనుగుణంగా చర్చించండి.",
                  )}
                </p>
                <a className="lineLink" href={home + "/services"}>
                  {nav[3]}
                  <ArrowRight />
                </a>
              </div>
            </section>
            {visit}
          </>
        )}
        {path === "services" && (
          <>
            <section className="wrap inner">
              <div className="serviceTop">
                <div>
                  <small>{nav[3]}</small>
                  <h1>{L("Design & jewellery care", "నగల తయారీ, సంరక్షణ")}</h1>
                  <p>
                    {L(
                      "Start a new piece or bring in one that needs attention.",
                      "కొత్త నగ లేదా పాత ఆభరణం మరమ్మతు కోసం సంప్రదించండి.",
                    )}
                  </p>
                </div>
                <img
                  decoding="async"
                  src={ref(4)}
                  srcSet={refSet(4)}
                  sizes="(max-width:680px) 92vw, 38vw"
                  alt={L(
                    "Handcrafted gold rope chain",
                    "చేతితో తయారు చేసిన బంగారు గొలుసు",
                  )}
                />
              </div>
              <div className="services">
                {services.map(([Icon, k, v], i) => (
                  <article key={k}>
                    <div className="between">
                      <Icon />
                      <small>0{i + 1}</small>
                    </div>
                    <h2>{k}</h2>
                    <p>{v}</p>
                    <a className="lineLink" href={message(intro + " — " + k)}>
                      {L("Ask about this service", "వివరాలు అడగండి")}
                      <ArrowUpRight />
                    </a>
                  </article>
                ))}
              </div>
            </section>
            {visit}
          </>
        )}
        {path === "contact" && (
          <section className="wrap inner">
            <small>{nav[4]}</small>
            <h1>{L("Visit us in Wanaparthy", "వనపర్తిలో మమ్మల్ని కలవండి")}</h1>
            <div className="contact">
              <article>
                <h2>{name}</h2>
                <p>
                  <MapPin />
                  {address}
                </p>
                <p>
                  <Clock />
                  {hours}
                </p>
                <div className="actions">
                  <a href={"tel:+" + s.phone}>
                    <Phone />+{s.phone}
                  </a>
                  {dir}
                </div>
                <div className="map">
                  {map ? (
                    <iframe
                      title={L("Store area", "చిరునామా")}
                      referrerPolicy="no-referrer"
                      src={
                        "https://www.google.com/maps?q=" +
                        mapQuery +
                        "&output=embed"
                      }
                    />
                  ) : (
                    <button onClick={() => showMap(true)}>
                      <span>
                        <MapPin />
                        {L("Load Google Maps", "మ్యాప్ చూడండి")}
                      </span>
                    </button>
                  )}
                </div>
                <small>
                  {L(
                    "Address search · Confirm the exact location by phone",
                    "చిరునామా కోసం ఫోన్ చేయండి",
                  )}
                </small>
              </article>
              <form
                className="paper"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  location.assign(
                    message(
                      [
                        intro,
                        f.get("name"),
                        f.get("phone"),
                        f.get("message"),
                      ].join("\n"),
                    ),
                  );
                }}
              >
                <h2>{L("Send an enquiry", "వివరాలు అడగండి")}</h2>
                <label>
                  {L("Name", "పేరు")}
                  <input
                    name="name"
                    autoComplete="name"
                    required
                    pattern=".*\S.*"
                    maxLength={80}
                  />
                </label>
                <label>
                  {L("Phone", "ఫోన్")}
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    pattern="[+]?[0-9]{10,15}"
                    placeholder="+91…"
                  />
                </label>
                <label>
                  {L("Message", "సందేశం")}
                  <textarea
                    name="message"
                    required
                    maxLength={600}
                    rows={4}
                    onChange={(e) =>
                      e.currentTarget.setCustomValidity(
                        e.target.value.trim()
                          ? ""
                          : L("Enter a message", "సందేశం రాయండి"),
                      )
                    }
                  />
                </label>
                <button className="btn">
                  <MessageCircle />
                  {L("Open WhatsApp draft", "వాట్సాప్ సందేశం తెరవండి")}
                </button>
                <p className="muted">
                  {L(
                    "Review and send from WhatsApp. We don’t store this form.",
                    "వాట్సాప్‌లో చూసి పంపండి. వివరాలు ఇక్కడ నిల్వ చేయము.",
                  )}
                </p>
              </form>
            </div>
          </section>
        )}
      </main>
      <footer>
        <div className="wrap foot">
          <div>
            {brandLink}
            <p>
              {L(
                "Gold, silver and jewellery care in Wanaparthy, Telangana.",
                "వనపర్తిలో బంగారం, వెండి ఆభరణాలు, సంరక్షణ.",
              )}
            </p>
          </div>
          <div>
            <small>{L("Explore", "చూడండి")}</small>
            {links}
          </div>
          <div>
            <small>{L("Collections", "సేకరణలు")}</small>
            {materialLinks}
          </div>
          <div>
            <small>{L("Visit us", "చిరునామా")}</small>
            <span>{address}</span>
            <span>{hours}</span>
            <a href={"tel:+" + s.phone}>+{s.phone}</a>
            {dir}
            <a href={message(intro)}>WhatsApp ↗</a>
          </div>
        </div>
        <div className="wrap copyright">
          © {new Date().getFullYear()} {name}
        </div>
      </footer>
    </>
  );
}
