import { useState, useEffect, useRef, ReactNode } from "react";
import {
  Product,
  Data,
  Photo,
  materials,
  categories,
  statuses,
  kinds,
  kind,
  assets,
  defaults,
  currentRates,
  photoURL,
  Settings,
} from "./model";
import {
  LayoutDashboard,
  Gem,
  Images,
  Coins,
  Store,
  ArrowUpRight,
  LogOut,
  ChevronRight,
  ArrowLeft,
  Upload,
  Search,
  ImagePlus,
  Plus,
  Pencil,
  Trash2,
  Eye,
  X,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  CheckCircle,
  RefreshCw,
  Menu,
  Phone,
  MapPin,
  MessageCircle,
  Clock,
} from "lucide-react";
import {
  MAX_PHOTOS_PER_PRODUCT,
  SAFE_TOTAL_BYTES,
  SERVER_TOTAL_BYTES,
  estimateDecodedBytes,
  formatBytes,
  prepareImageForUpload,
  rebalancePhotosForBudget,
} from "./image-prep";
const tabs = [
  "Overview",
  "Products",
  "Media Library",
  "Daily Rates",
  "Store Settings",
];
const icons = [LayoutDashboard, Gem, Images, Coins, Store];
const rateNames = ["22K Gold", "24K Gold", "Silver"];
type FilePhoto = {
  key?: string;
  file?: string;
  mime?: string;
  bytes?: number;
  width?: number;
  height?: number;
  originalBytes?: number;
  originalWidth?: number;
  originalHeight?: number;
  optimized?: boolean;
};
type Draft = Omit<Product, "photos"> & { photos: FilePhoto[] };
const blank: Draft = {
  id: "",
  m: "Gold",
  c: "Neck",
  kind: "Necklaces",
  status: "Reference",
  n: "",
  t: "",
  d: "",
  u: "",
  s: "",
  v: "",
  photos: [],
};
const route = (tab: number) => "/admin?section=" + tab;
function Dialog({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog className="modal" ref={ref} aria-label={title} onCancel={close}>
      <div className="between">
        <h2>{title}</h2>
        <button type="button" aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function select(
  name: string,
  value: string,
  list: string[],
  change: (v: string) => void,
  all = false,
) {
  return (
    <select
      aria-label={name}
      value={value}
      onChange={(e) => change(e.target.value)}
    >
      {all && <option value="">{name}</option>}
      {list.map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );
}
export default function Admin({
  data,
  rev,
  media,
  fixture,
  wa,
}: {
  data: Data | null;
  rev: number;
  media: string;
  fixture: boolean;
  wa: string;
}) {
  const [tab, jump] = useState(0),
    [hash, reset] = useState(""),
    [forgot, forget] = useState(false),
    [busy, wait] = useState(false),
    [progressText, setProgressText] = useState(""),
    [msg, say] = useState(""),
    [p, set] = useState<Draft | null>(null),
    [q, search] = useState(""),
    [m, M] = useState(""),
    [filter, F] = useState(""),
    [open, expand] = useState(false),
    [lang, toggle] = useState(false),
    [picker, choose] = useState(false);
  const [confirm, ask] = useState<{ text: string; done: () => void } | null>(
      null,
    ),
    [preview, view] = useState(""),
    [file, stage] = useState<{
      file: string;
      name: string;
      mime: string;
      key?: string;
      bytes?: number;
      width?: number;
      height?: number;
      originalBytes?: number;
      originalWidth?: number;
      originalHeight?: number;
      optimized?: boolean;
    } | null>(null);
  const cancelRef = useRef<AbortController | null>(null);
  useEffect(() => {
    if (msg === "Changes saved") {
      const timer = setTimeout(() => say(""), 2400);
      return () => clearTimeout(timer);
    }
  }, [msg]);
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (e.key === "Escape") expand(false);
    }
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, []);
  const logo = (
    <div className="brand">
      <img src="/logo.webp" width="40" height="40" alt="" />
      <span>
        Srinivas<b>Jewellery & Works</b>
      </span>
    </div>
  );
  useEffect(() => {
    const section = Number(new URLSearchParams(location.search).get("section"));
    if (tabs[section]) jump(section);
    reset(location.hash.slice(1));
    say(sessionStorage.getItem("saved") || "");
    sessionStorage.removeItem("saved");
  }, []);
  async function send(action: string, fields: object = {}) {
    wait(true);
    say("");
    try {
      const res = await fetch("/api/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, rev, hash, ...fields }),
      });
      if (!res.ok) {
        say(
          (
            {
              409: "Changes may conflict. Refresh to check the latest version.",
              401: "Sign in again or check your credentials.",
              422: "This image is still used by a product.",
              413: "Reduce image sizes and retry.",
            } as Record<number, string>
          )[res.status] ||
            "Could not save. Check fields, photo limits and storage configuration.",
        );
        return;
      }
      if (action === "forgot") {
        say("Check the registered inbox for a reset link.");
        return;
      }
      const exit = ["logout", "login", "reset"].includes(action);
      if (!exit) sessionStorage.setItem("saved", "Changes saved");
      location.replace(exit ? "/admin" : route(tab));
    } catch {
      say("Connection lost. Refresh before retrying.");
    } finally {
      wait(false);
    }
  }
  const feedback = (
    <>
      {busy && <div className="progress" role="progressbar" />}
      {(msg || busy) && (
        <div className="toast" role="status">
          {busy ? progressText || "Working…" : msg}
          {busy && cancelRef.current && (
            <button
              type="button"
              onClick={() => cancelRef.current?.abort()}
            >
              Cancel
            </button>
          )}
          {!busy && (
            <button type="button" onClick={() => say("")} aria-label="Dismiss">
              <X />
            </button>
          )}
        </div>
      )}
    </>
  );
  if (!data || hash)
    return (
      <main className="admin login">
        <div className="loginArt">
          {logo}
          <div>
            <small>Wanaparthy · Telangana</small>
            <h2>Jewellery studio</h2>
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(
              hash ? "reset" : forgot ? "forgot" : "login",
              Object.fromEntries(new FormData(e.currentTarget)),
            );
          }}
        >
          {logo}
          <small>
            <ShieldCheck /> Owner access
          </small>
          <h1>
            {hash
              ? "Choose a password"
              : forgot
                ? "Reset password"
                : "Welcome back"}
          </h1>
          <p>
            {forgot
              ? "Use your registered email for the recovery link."
              : "Manage your catalogue, photos and daily rates."}
          </p>
          {!hash && (
            <label>
              Email
              <input
                type="email"
                required
                name="email"
                autoComplete="username"
              />
            </label>
          )}
          {!forgot && (
            <label>
              Password
              <input
                type="password"
                name="password"
                autoComplete={hash ? "new-password" : "current-password"}
                minLength={hash ? 12 : 1}
                required
              />
            </label>
          )}
          <button className="btn" disabled={busy}>
            {hash ? "Set password" : forgot ? "Send recovery link" : "Sign in"}
            <ChevronRight />
          </button>
          {!hash && !fixture && (
            <button
              type="button"
              onClick={() => {
                forget(!forgot);
                say("");
              }}
            >
              {forgot ? "Back to sign in" : "Forgot password?"}
            </button>
          )}
          <a href="/en">
            View website <ArrowUpRight />
          </a>
        </form>
        {feedback}
      </main>
    );
  const library = assets(data),
    products = data.products,
    settings = { ...defaults(wa), ...data.settings },
    rates = currentRates(data);
  const src = (key: string, w = 480) => photoURL(media, key, w);
  const uses = (key: string) =>
    products.filter((x) => x.photos.some((f) => f.key === key));
  const libraryItems = [
    ...library,
    ...Array.from({ length: 26 }, (_, i) => ({
      key: "/ref/" + (i + 1),
      name:
        products.find((x) => x.photos.some((f) => f.key === "/ref/" + (i + 1)))
          ?.n ||
        [
          "Silver puja set",
          "Nose studs",
          "Peacock pendant",
          "Rope chain",
          "Mangalsutra",
          "Bangles",
          "Temple earrings",
          "Bridal set",
          "Kundan choker",
          "Diamond set",
          "Platinum chain",
          "Anklets",
          "Lakshmi necklace",
          "Temple bridal necklace",
        ][i] ||
        "Design " + (i + 1),
    })),
  ];
  const filtered = products.filter(
    (x) =>
      (!m || x.m === m) &&
      (!filter || x.status === filter) &&
      [x.n, x.t, x.m, kind(x)]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  );
  const matches = libraryItems.filter(
    (x) =>
      x.name.toLowerCase().includes(q.trim().toLowerCase()) &&
      (!filter || (filter === "Uploads") === x.key.startsWith("media/")),
  );
  function edit(item: Draft | null) {
    if (
      item &&
      materials.some((m) => categories.some((c) => item?.s === m + " · " + c))
    )
      item = { ...item, s: "", v: "" };
    set(item);
    toggle(false);
    choose(false);
    window.scrollTo(0, 0);
  }
  function change(i: number) {
    say("");
    jump(i);
    edit(null);
    search("");
    M("");
    F("");
    expand(false);
    say("");
    history.replaceState(null, "", route(i));
  }
  function leave(fn: () => void) {
    if (p) ask({ text: "Discard your unsaved product changes?", done: fn });
    else fn();
  }
  function update(fields: Partial<Draft>) {
    if (p) set({ ...p, ...fields });
  }
  async function handleFiles(
    selected: File[],
    key?: string,
    pos?: number,
  ) {
    if (!selected.length) return;
    const isAddMultiple = Boolean(p && pos !== undefined && pos === p.photos.length);
    const maxCount = isAddMultiple && p ? MAX_PHOTOS_PER_PRODUCT - p.photos.length : 1;
    if (isAddMultiple && maxCount <= 0) {
      return say("Maximum 6 photos per product.");
    }
    const queue = selected.slice(0, maxCount);
    const truncated = selected.length > queue.length;

    const controller = new AbortController();
    cancelRef.current = controller;
    wait(true);
    say("");
    setProgressText(
      queue.length > 1
        ? `Optimizing photo 1 of ${queue.length}…`
        : "Optimizing photo…",
    );
    try {
      const prepared = [];
      for (let i = 0; i < queue.length; i++) {
        if (queue.length > 1) {
          setProgressText(`Optimizing photo ${i + 1} of ${queue.length}…`);
        }
        const item = await prepareImageForUpload(queue[i], {
          targetBytes: SAFE_TOTAL_BYTES,
          signal: controller.signal,
        });
        prepared.push({ ...item, name: queue[i].name.slice(0, 145) });
      }
      if (p && pos !== undefined) {
        const photos = p.photos.slice();
        if (isAddMultiple) {
          photos.push(
            ...prepared.map(({ name: _name, ...photo }) => photo),
          );
        } else {
          const { name: _name, ...photo } = prepared[0];
          photos[pos] = photo;
        }
        setProgressText("Checking combined upload size…");
        const balanced = await rebalancePhotosForBudget(
          photos,
          SAFE_TOTAL_BYTES,
          controller.signal,
        );
        update({ photos: balanced });
        const optimizedCount = prepared.filter((x) => x.optimized).length;
        if (truncated) {
          say(`Added ${queue.length} photo(s); maximum 6 per product.`);
        } else if (optimizedCount > 0) {
          say(
            prepared.length === 1
              ? `Ready: ${formatBytes(prepared[0].originalBytes)} → ${formatBytes(prepared[0].bytes)} (${prepared[0].width} × ${prepared[0].height})`
              : `Optimized ${optimizedCount} of ${prepared.length} photos for upload.`,
          );
        }
      } else {
        stage({ key, ...prepared[0] });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        say("Image processing cancelled.");
      } else {
        say(
          err instanceof Error && err.message
            ? err.message
            : "Unable to process photo.",
        );
      }
    } finally {
      cancelRef.current = null;
      setProgressText("");
      wait(false);
    }
  }
  function uploadLabel(text: string, key?: string, pos?: number) {
    const allowMultiple = Boolean(
      p && pos !== undefined && pos === p.photos.length,
    );
    return (
      <label className="upload">
        {pos === undefined && !key ? <Upload /> : <RefreshCw />}
        {text}
        <input
          aria-label={text}
          type="file"
          multiple={allowMultiple}
          disabled={busy}
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const list = e.target.files ? Array.from(e.target.files) : [];
            e.target.value = "";
            void handleFiles(list, key, pos);
          }}
        />
      </label>
    );
  }
  const searchBox = (
    <label className="find">
      <Search />
      <input
        aria-label="Search"
        placeholder={tab === 1 ? "Search jewellery…" : "Search media…"}
        value={q}
        onChange={(e) => search(e.target.value)}
      />
    </label>
  );
  const newButton = (
    <button
      className="btn"
      onClick={() => {
        change(1);
        edit({ ...blank });
      }}
    >
      <Plus />
      Add product
    </button>
  );
  const heading = (
    <div className="between adminHeading">
      <div>
        <small>Workspace　/　{tabs[tab]}</small>
        <h1>{p ? (p.id ? "Edit product" : "New product") : tabs[tab]}</h1>
      </div>
      {tab < 2 && !p
        ? newButton
        : tab === 2
          ? uploadLabel("Upload photo")
          : null}
    </div>
  );
  const table = (rows: Product[]) => (
    <div className="tableWrap">
      <table>
        <thead>
          <tr>
            {["Product", "Material", "Type", "Status", "Actions"].map((k) => (
              <th key={k}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((x) => (
            <tr key={x.id}>
              <td>
                <button
                  className="productName"
                  onClick={() => {
                    change(1);
                    edit({ ...x, kind: kind(x) });
                  }}
                >
                  <img src={src(x.photos[0].key)} alt="" />
                  <span>
                    {x.n}
                    <i>{x.t}</i>
                  </span>
                </button>
              </td>
              <td>{x.m}</td>
              <td>{kind(x)}</td>
              <td>
                <span className={"pill " + x.status}>{x.status}</span>
              </td>
              <td>
                <button
                  title="Edit"
                  aria-label={"Edit " + x.n}
                  onClick={() => {
                    change(1);
                    edit({ ...x, kind: kind(x) });
                  }}
                >
                  <Pencil />
                </button>
                <button
                  title="Delete"
                  aria-label={"Delete " + x.n}
                  onClick={() =>
                    ask({
                      text:
                        "Delete “" +
                        x.n +
                        "” from the catalogue? Uploaded images stay in Media Library.",
                      done: () => send("delete", { id: x.id }),
                    })
                  }
                >
                  <Trash2 />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="empty">No matching products.</p>}
    </div>
  );
  const ratePanel = (
    <div className="panel">
      <div className="between">
        <h2>Metal rates</h2>
        <Coins />
      </div>
      {rates.map((r, i) => (
        <div className="rateRow between" key={i}>
          <span>{rateNames[i]}</span>
          <strong>{r ? "₹" + r + " / g" : "Unavailable"}</strong>
        </div>
      ))}
      <p className="muted">
        {data.updated
          ? "Last update · " +
            new Date(data.updated).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            }) +
            " IST"
          : "Awaiting today’s update"}
      </p>
      {tab === 0 && (
        <button className="lineLink" onClick={() => change(3)}>
          Update rates <ChevronRight />
        </button>
      )}
    </div>
  );
  return (
    <main className="admin">
      <div className="adminMobile">
        {logo}
        <button aria-label="Navigation" onClick={() => expand(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <aside className={"rail " + (open ? "open" : "")}>
        {logo}
        <small>Store management</small>
        {tabs.map((x, i) => {
          const Icon = icons[i];
          return (
            <button
              key={x}
              aria-current={tab === i ? "page" : undefined}
              onClick={() => leave(() => change(i))}
            >
              <Icon />
              {x}
            </button>
          );
        })}
        <div className="railBottom">
          <a href="/en" target="_blank" rel="noreferrer">
            <ArrowUpRight />
            View website
          </a>
          <button onClick={() => leave(() => send("logout"))}>
            <LogOut />
            Sign out
          </button>
        </div>
      </aside>
      <div className="workspace">
        <div className="between utility">
          <span>
            <ShieldCheck /> Owner workspace
          </span>
          <a target="_blank" rel="noreferrer" href="/en">
            Open storefront <ArrowUpRight />
          </a>
        </div>
        {heading}
        {tab === 0 && (
          <>
            <div className="stats">
              {[
                ["Total products", products.length, Gem, 1],
                [
                  "Available",
                  products.filter((x) => x.status === "Available").length,
                  CheckCircle,
                  1,
                ],
                [
                  "Reference designs",
                  products.filter((x) => x.status === "Reference").length,
                  Spark,
                  1,
                ],
                ["Uploaded photos", library.length, Images, 2],
              ].map(([label, count, Icon, i]: any) => (
                <button
                  key={label}
                  onClick={() => {
                    change(i);
                    if (label === "Available") F(label);
                    if (label === "Reference designs") F("Reference");
                    if (i === 2) F("Uploads");
                  }}
                >
                  <Icon />
                  <span>
                    {label}
                    <strong>{count}</strong>
                  </span>
                </button>
              ))}
            </div>
            <div className="overview">
              <div className="panel">
                <div className="between">
                  <h2>Catalogue preview</h2>
                  <button className="lineLink" onClick={() => change(1)}>
                    All products <ChevronRight />
                  </button>
                </div>
                {products.slice(0, 5).map((x) => (
                  <button
                    className="quick"
                    key={x.id}
                    onClick={() => {
                      change(1);
                      edit({ ...x, kind: kind(x) });
                    }}
                  >
                    <img src={src(x.photos[0].key)} alt="" />
                    <span>
                      {x.n}
                      <i>
                        {x.m} · {kind(x)}
                      </i>
                    </span>
                    <span className={"pill " + x.status}>{x.status}</span>
                    <ChevronRight />
                  </button>
                ))}
                {!products.length && <p>Add your first design.</p>}
              </div>
              <div>
                {ratePanel}
                <div className="panel">
                  <h2>Quick actions</h2>
                  {[2, 4].map((i) => (
                    <button key={i} className="quick" onClick={() => change(i)}>
                      {i === 2 ? <Images /> : <Store />}
                      {tabs[i]}
                      <ChevronRight />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
        {tab === 1 && !p && (
          <div className="panel">
            <div className="toolbar">
              {searchBox}
              {select("All materials", m, materials, M, true)}
              {select("All statuses", filter, statuses, F, true)}
              <span>{filtered.length} products</span>
            </div>
            {table(filtered)}
          </div>
        )}
        {tab === 1 && p && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!p.n.trim() || !p.d.trim() || !p.t.trim() || !p.u.trim()) {
                toggle(!!p.n.trim() && !!p.d.trim());
                return say("Complete name and description in both languages.");
              }
              if (!p.photos.length) return say("Add a product photo.");
              const payload = {
                ...p,
                photos: p.photos.map(({ key, file, mime }) =>
                  key ? { key } : { file, mime },
                ),
              };
              send("save", { id: p.id, product: payload });
            }}
          >
            <button
              type="button"
              className="lineLink"
              onClick={() => leave(() => edit(null))}
            >
              <ArrowLeft /> Products
            </button>
            <div className="editor">
              <div>
                <section className="panel">
                  <div className="between">
                    <h2>Product details</h2>
                    <div className="switch">
                      {["English", "తెలుగు"].map((l, i) => (
                        <button
                          type="button"
                          key={l}
                          aria-pressed={+lang === i}
                          onClick={() => toggle(!!i)}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label>
                    {lang ? "పేరు" : "Product name"}
                    <input
                      required
                      value={lang ? p.t : p.n}
                      onChange={(e) =>
                        update({ [lang ? "t" : "n"]: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    {lang ? "వివరణ" : "Description"}
                    <textarea
                      required
                      rows={3}
                      value={lang ? p.u : p.d}
                      onChange={(e) =>
                        update({ [lang ? "u" : "d"]: e.target.value })
                      }
                    />
                  </label>
                  {(p.s || p.v) && p.s !== p.m + " · " + p.c && (
                    <label>
                      Existing notes
                      <textarea
                        value={lang ? p.v : p.s}
                        onChange={(e) =>
                          update({ [lang ? "v" : "s"]: e.target.value })
                        }
                      />
                    </label>
                  )}
                </section>
                <section className="panel">
                  <h2>Classification & specifications</h2>
                  <div className="fields">
                    {(
                      [
                        ["Material", "m", materials],
                        ["Category", "c", categories],
                        ["Type", "kind", kinds],
                        ["Availability", "status", statuses],
                      ] as const
                    ).map(([label, k, list]) => (
                      <label key={k}>
                        {label}
                        {select(label, p[k] || "", list, (v) =>
                          update({ [k]: v }),
                        )}
                      </label>
                    ))}
                    {(
                      [
                        ["Weight (g)", "grams"],
                        ["Purity", "purity"],
                        ["Dimensions", "size"],
                      ] as const
                    ).map(([label, k]) => (
                      <label key={k}>
                        {label}
                        <input
                          placeholder="Optional"
                          value={p[k] || ""}
                          inputMode={k === "grams" ? "decimal" : "text"}
                          onChange={(e) => update({ [k]: e.target.value })}
                        />
                      </label>
                    ))}
                  </div>
                </section>
              </div>
              <section className="panel">
                <div className="between">
                  <h2>Product photos</h2>
                  <span>
                    {p.photos.length} / {MAX_PHOTOS_PER_PRODUCT}
                  </span>
                </div>
                <p className="muted">
                  The first image is the cover. Original JPEG, PNG or still WebP
                  photos are resized automatically when needed to stay under the{" "}
                  {formatBytes(SERVER_TOTAL_BYTES)} save limit (200 px minimum).
                </p>
                {p.photos.some((x) => x.file) && (
                  <p className="muted">
                    New uploads:{" "}
                    {formatBytes(
                      p.photos.reduce(
                        (sum, x) =>
                          sum +
                          (x.file
                            ? x.bytes ?? estimateDecodedBytes(x.file)
                            : 0),
                        0,
                      ),
                    )}{" "}
                    / {formatBytes(SERVER_TOTAL_BYTES)}
                  </p>
                )}
                {p.photos.map((x, i) => (
                  <div className="photoRow" key={i}>
                    <button
                      type="button"
                      onClick={() =>
                        view(
                          x.key
                            ? src(x.key, 1600)
                            : "data:" + x.mime + ";base64," + x.file,
                        )
                      }
                    >
                      <img
                        alt={"Photo " + (i + 1)}
                        src={
                          x.key
                            ? src(x.key)
                            : "data:" + x.mime + ";base64," + x.file
                        }
                      />
                    </button>
                    <div>
                      {i ? "Photo " + (i + 1) : "Cover"}
                      {x.file && x.bytes !== undefined && (
                        <i>
                          {x.optimized && x.originalBytes !== undefined
                            ? `${formatBytes(x.originalBytes)} → ${formatBytes(x.bytes)}`
                            : `Original · ${formatBytes(x.bytes)}`}
                          {x.width && x.height
                            ? ` · ${x.width}×${x.height}`
                            : ""}
                        </i>
                      )}
                      {uploadLabel("Replace", undefined, i)}
                    </div>
                    {[-1, 1].map((n) => (
                      <button
                        key={n}
                        aria-label={n < 0 ? "Move up" : "Move down"}
                        type="button"
                        disabled={!p.photos[i + n]}
                        onClick={() => {
                          const a = p.photos.slice();
                          a[i] = a[i + n];
                          a[i + n] = x;
                          update({ photos: a });
                        }}
                      >
                        {n < 0 ? <ArrowUp /> : <ArrowDown />}
                      </button>
                    ))}
                    <button
                      aria-label="Remove"
                      type="button"
                      onClick={() =>
                        update({ photos: p.photos.filter((_, j) => i !== j) })
                      }
                    >
                      <X />
                    </button>
                  </div>
                ))}
                {p.photos.length < 6 && (
                  <>
                    <div className="pick">
                      {uploadLabel("Add photo", undefined, p.photos.length)}
                      <button type="button" onClick={() => choose(true)}>
                        <Images />
                        Choose from library
                      </button>
                    </div>
                  </>
                )}
                {p.photos.some((f) => f.key?.startsWith("/ref/")) && (
                  <p>
                    Reference artwork. Replace all reference images before
                    changing availability.
                  </p>
                )}
              </section>
            </div>
            <div className="savebar">
              <button type="button" onClick={() => leave(() => edit(null))}>
                Cancel
              </button>
              <button className="btn" disabled={busy}>
                Save product
              </button>
            </div>
          </form>
        )}
        {tab === 2 && (
          <>
            <div className="toolbar">
              {searchBox}
              {select("All media", filter, ["Uploads", "References"], F, true)}
              <span>{matches.length} photos</span>
            </div>
            <div className="library">
              {matches.map((f) => {
                const refs = uses(f.key),
                  locked = f.key.startsWith("/");
                return (
                  <div className="asset" key={f.key}>
                    <button onClick={() => view(src(f.key, 1600))}>
                      <img loading="lazy" src={src(f.key)} alt={f.name} />
                    </button>
                    <div>
                      <strong title={f.name}>{f.name}</strong>
                      <i>
                        {locked ? "Reference · " : "Upload · "}
                        {refs.length} products
                      </i>
                      {!locked && (
                        <div className="between">
                          {uploadLabel("Replace", f.key)}
                          <button
                            disabled={!!refs.length}
                            title={
                              refs.length
                                ? "Detach from products first"
                                : "Delete photo"
                            }
                            aria-label="Delete photo"
                            onClick={() =>
                              ask({
                                text: "Delete this unused image and both sizes permanently?",
                                done: () => send("removeMedia", { key: f.key }),
                              })
                            }
                          >
                            <Trash2 />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            {!matches.length && <p className="empty">No matching images.</p>}
          </>
        )}
        {tab === 3 && (
          <div className="overview">
            <form
              className="panel"
              onSubmit={(e) => {
                e.preventDefault();
                const values = Object.fromEntries(
                  new FormData(e.currentTarget),
                );
                ask({
                  text: "Publish these three rates for today? Blank entries will be unavailable.",
                  done: () =>
                    send("rates", { rates: rateNames.map((n) => values[n]) }),
                });
              }}
            >
              <h2>Update daily rates</h2>
              <p>Indian rupees per gram · India Standard Time</p>
              {rateNames.map((n, i) => (
                <label key={n}>
                  {n} ₹/g
                  <input
                    name={n}
                    defaultValue={rates[i]}
                    type="number"
                    min="0.01"
                    max="99999999.99"
                    step=".01"
                    placeholder="Unavailable"
                  />
                </label>
              ))}
              <p className="muted">
                Confirm every value. Rates expire at midnight in India.
              </p>
              <button className="btn" disabled={busy}>
                Update rates
              </button>
            </form>
            {ratePanel}
          </div>
        )}
        {tab === 4 && (
          <div className="overview">
            <form
              className="panel"
              onSubmit={(e) => {
                e.preventDefault();
                send("settings", {
                  settings: Object.fromEntries(new FormData(e.currentTarget)),
                });
              }}
            >
              <h2>Location & contact</h2>
              <p>Updates appear across the store on the next page load.</p>
              <div className="fields">
                {(Object.keys(settings) as (keyof Settings)[]).map((k) => (
                  <label
                    className={
                      k === "map" || k.startsWith("address") ? "wide" : ""
                    }
                    key={k}
                  >
                    {
                      {
                        address: "Address",
                        addressTe: "Address · తెలుగు",
                        hours: "Opening hours",
                        hoursTe: "Hours · తెలుగు",
                        phone: "Phone",
                        whatsapp: "WhatsApp",
                        map: "Google Maps link",
                      }[k]
                    }
                    <input
                      name={k}
                      defaultValue={settings[k]}
                      required={[
                        "address",
                        "addressTe",
                        "phone",
                        "whatsapp",
                      ].includes(k)}
                      type={k === "map" ? "url" : "text"}
                      pattern={
                        ["phone", "whatsapp"].includes(k)
                          ? "[1-9][0-9]{8,14}"
                          : undefined
                      }
                    />
                  </label>
                ))}
              </div>
              <p className="muted">
                Include country codes without +. Leave hours blank to request a
                call. Directions default to the address.
              </p>
              <button className="btn" disabled={busy}>
                Save settings
              </button>
            </form>
            <div className="panel summary">
              <h2>Store details</h2>
              <p>
                <MapPin />
                {settings.address}
              </p>
              <p>
                <Clock />
                {settings.hours || "Call to confirm hours"}
              </p>
              <p>
                <Phone />+{settings.phone}
              </p>
              <p>
                <MessageCircle />+{settings.whatsapp}
              </p>
            </div>
          </div>
        )}
      </div>
      {picker && p && (
        <Dialog title="Select an uploaded photo" close={() => choose(false)}>
          <div className="picker">
            {library
              .filter((f) => !p.photos.some((x) => x.key === f.key))
              .map((f) => (
                <button
                  key={f.key}
                  onClick={() => {
                    update({ photos: [...p.photos, f] });
                    choose(false);
                  }}
                >
                  <img src={src(f.key)} alt={f.name} />
                  {f.name}
                </button>
              ))}
          </div>
          <p>
            Only unused selections from your uploads are shown. Add more from
            Media Library.
          </p>
        </Dialog>
      )}
      {confirm && (
        <Dialog title="Confirm changes" close={() => ask(null)}>
          <p>{confirm.text}</p>
          <div className="actions">
            <button onClick={() => ask(null)}>Cancel</button>
            <button
              className="btn"
              onClick={() => {
                confirm.done();
                ask(null);
              }}
            >
              Confirm
            </button>
          </div>
        </Dialog>
      )}
      {file && (
        <Dialog
          title={file.key ? "Replace photo" : "Upload photo"}
          close={() => stage(null)}
        >
          <img
            src={"data:" + file.mime + ";base64," + file.file}
            alt="Preview"
          />
          {file.bytes !== undefined && (
            <p className="muted">
              {file.optimized && file.originalBytes !== undefined
                ? `Optimized: ${formatBytes(file.originalBytes)} (${file.originalWidth}×${file.originalHeight}) → ${formatBytes(file.bytes)} (${file.width}×${file.height})`
                : `Kept original: ${formatBytes(file.bytes)} (${file.width}×${file.height})`}
            </p>
          )}
          <label>
            Photo name
            <input
              value={file.name}
              onChange={(e) => stage({ ...file, name: e.target.value })}
            />
          </label>
          {file.key && (
            <p>
              Replace this photo across {uses(file.key).length} products. The
              old file will be removed.
            </p>
          )}
          <button
            className="btn"
            disabled={busy || !file.name.trim()}
            onClick={() => {
              send(file.key ? "replaceMedia" : "upload", {
                key: file.key,
                name: file.name,
                file: file.file,
                mime: file.mime,
              });
              stage(null);
            }}
          >
            {file.key ? "Confirm replacement" : "Save photo"}
          </button>
        </Dialog>
      )}
      {preview && (
        <Dialog title="Photo preview" close={() => view("")}>
          <img src={preview} alt="Full size" />
        </Dialog>
      )}
      {feedback}
    </main>
  );
}
import { Sparkles as Spark } from "lucide-react";
