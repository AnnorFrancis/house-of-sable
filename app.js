import { productEdits } from "./categories.js";
import { ownerDesk } from "./desk.js";
export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const e = esc,
  u = encodeURIComponent;
document.addEventListener("click", (event) => {
  const anchor = event.target.closest("a[href]");
  if (
    !anchor ||
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey ||
    anchor.target === "_blank"
  )
    return;
  const destination = new URL(anchor.href);
  if (destination.origin === location.origin && destination.pathname === "/house-of-sable/") {
    sessionStorage.setItem("sable-home-return", String(Date.now()));
  }
});
export const money = (n) =>
  "GH₵ " + Number(n).toLocaleString("en-GH", { maximumFractionDigits: 2 });
import { api } from "./demo-api.js";
export { api };
export let products = [],
  cfg = {};
export async function refresh() {
  const s = await api("store");
  products = s.products;
  cfg = s.config;
  const available = bag.filter(l => products.some(p => p.id === l.id && p.colors.some(v => v.name === l.color)));
  if (available.length !== bag.length) {
    bag = available;
    saveBag();
    notice("Your bag was updated because a previous style is no longer available.");
  }
}
const main = $("#main"),
  dlg = $("#drawer"),
  params = new URLSearchParams(location.search),
  route = decodeURIComponent(location.pathname),
  reduce = matchMedia("(prefers-reduced-motion: reduce)");
export const product = (id) => products.find((p) => p.id === id);
export const link = (p, c = p.colors[0].name) =>
  "/house-of-sable/product/" + u(p.id) + "?color=" + u(c);
const current = (p, c) => p.colors.find((v) => v.name === c) || p.colors[0];
const paths = {
  search: '<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
  bag: '<path d="M5 7h14l1 14H4L5 7Zm4 0V5a3 3 0 0 1 6 0v2"/>',
  menu: '<path d="M3 8h18M3 16h18"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  play: '<path d="m8 5 11 7-11 7Z"/>',
  replay: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  filter: '<path d="M3 7h18M3 17h18M8 3v8M16 13v8"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>',
};
export const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
  paths[k] +
  "</svg>";
export const opt = (a, x) =>
  a
    .map(
      (v) =>
        "<option " +
        (String(x) === String(v) ? "selected " : "") +
        'value="' +
        e(v) +
        '">' +
        e(v) +
        "</option>",
    )
    .join("");
const defaultLinks = [
  ["Dresses", "/house-of-sable/shop/dresses"],
  ["Womenswear", "/house-of-sable/shop/womenswear"],
  ["Menswear", "/house-of-sable/shop/men"],
  ["Occasionwear", "/house-of-sable/shop/all?edit=Occasionwear"],
  ["Seen on social", "/house-of-sable/social"],
];
const nav = () =>
  (cfg.navigation || defaultLinks)
    .map(
      ([n, path]) =>
        '<a href="' +
        path +
        '" ' +
        (route === path ? 'aria-current="page"' : "") +
        ">" +
        n +
        "</a>",
    )
    .join("");
let bag = JSON.parse(localStorage.getItem("sable-bag") || "[]");
function count() {
  return bag.reduce((s, l) => s + l.qty, 0);
}
function saveBag() {
  localStorage.setItem("sable-bag", JSON.stringify(bag));
  if ($("#bagcount")) $("#bagcount").textContent = count();
}
export function notice(s) {
  $("#notice").textContent = s;
  $("#notice").classList.add("show");
  clearTimeout(notice.timer);
  notice.timer = setTimeout(() => $("#notice").classList.remove("show"), 3200);
}
export function panel(title, body) {
  dlg.innerHTML =
    '<div class="drawerhead"><h2>' +
    e(title) +
    '</h2><button aria-label="Close" class="icon close">' +
    icon("close") +
    "</button></div>" +
    body;
  if (!dlg.open) dlg.showModal();
  $(".close", dlg).onclick = () => dlg.close();
}
dlg.onclick = (ev) => {
  if (ev.target === dlg && ev.clientX < dlg.getBoundingClientRect().left)
    dlg.close();
};
function search() {
  panel(
    "Search the boutique",
    '<form action="/house-of-sable/shop/all"><label>Garment, colour or occasion<input type="search" name="q" placeholder="Try wedding guest or a black dress" required autofocus></label><button class="primary">Search</button></form><div class="menulist">' +
      [
        "straight dress",
        "office wear",
        "wedding guest",
        "beach dress",
        "men’s two-piece",
      ]
        .map((t) => '<a href="/house-of-sable/shop/all?q=' + u(t) + '">' + e(t) + "</a>")
        .join("") +
      "</div>",
  );
  $("input", dlg).focus();
}
function chrome() {
  document.title = cfg.brand + " · Accra";
  $("#header").innerHTML =
    '<div class="topline"><span>' +
    icon("pin") +
    ' Cantonments, Accra</span><span>Cantonments pickup & delivery</span><span>GH₵ · GHS</span></div><div class="mast"><button class="icon hamb" aria-label="Open navigation">' +
    icon("menu") +
    '</button><a class="wordmark" href="/house-of-sable/">' +
    e(cfg.brand) +
    "</a><nav>" +
    nav() +
    '</nav><div class="actions"><button class="icon" id="search" aria-label="Search">' +
    icon("search") +
    '</button><span class="divider"></span><button class="bagbtn" id="bag" aria-label="Shopping bag">' +
    icon("bag") +
    '<span class="bagtext">Bag</span><b id="bagcount">' +
    count() +
    "</b></button></div></div>";
  $("#search").onclick = search;
  $("#bag").onclick = showBag;
  $(".hamb").onclick = () =>
    panel(
      "Shop the boutique",
      '<div class="menulist">' +
        nav() +
        '<a href="/house-of-sable/shop/all">Shop all</a></div>',
    );
  $("#footer").innerHTML =
    '<a class="wordmark" href="/house-of-sable/">' +
    e(cfg.brand) +
    '</a><span>Independent fashion boutique · Cantonments, Accra</span><a href="/house-of-sable/photography">Photography credits</a><a href="/house-of-sable/owner">Owner desk</a>';
}
function card(p) {
  const v = current(p, params.get("color"));
  return (
    '<article class="card"><a href="' +
    link(p, v.name) +
    '"><div class="cardphoto"><img loading="lazy" src="' +
    e(v.image) +
    '" alt="' +
    e(p.name + " in " + v.name) +
    '">' +
    '</div><div class="cardmeta"><span>' +
    e(v.name) +
    (p.colors.length > 1 ? " +" + (p.colors.length - 1) : "") +
    "</span><span>" +
    e(Object.values(v.stock).some((n) => n > 0) ? "Available" : "Sold out") +
    "</span></div>" + (p.maker ? `<small class="label-name">${e(p.maker)}</small>` : "") + "<h3>" +
    e(p.name) +
    "</h3><b>" +
    money(p.price) +
    "</b></a>" +
    ((v.images || []).length > 1
      ? '<button class="viewtoggle" aria-pressed="false" data-detail-src="' + e(v.images[1]) + '" aria-label="Switch photograph of ' +
        e(p.name) +
        '">View detail</button>'
      : "") +
    `<button class="quick-shop" data-quick="${e(p.id)}" data-color="${e(v.name)}" aria-label="Quick shop ${e(p.name)}">Quick shop <span aria-hidden="true">＋</span></button></article>`
  );
}
const titles = {
  dresses: "Dresses",
  women: "Separates & sets",
  womenswear: "Womenswear",
  men: "Menswear",
  resort: "Swim & resort",
  all: "Shop all",
  new: "New arrivals",
  accessories: "Accessories",
};
const campaigns = () => cfg.campaigns;
function lookLink(a, index) {
  return a.ids.length === 1
    ? link(product(a.ids[0]), a.color)
    : "/house-of-sable/look/" + index;
}
function wardrobeEdits() {
  const choices = [
    ["Workwear", "Workwear", /blazer|shirt dress/i],
    ["Everyday casual", "Everyday casual", /jogger|hoodie/i],
    ["Streetwear", "Streetwear", /cargo|denim/i],
    ["Occasionwear", "Occasionwear", /cocktail|occasion dress/i],
  ];
  const cards = choices
    .map(([title, edit, preferred]) => {
      const matching = products.filter((p) => productEdits(p).includes(edit));
      if (!matching.length) return "";
      const featured =
        matching.find((p) => p.id === ({"Workwear":"pearl-shirt-dress","Everyday casual":"boss-collar-polo","Streetwear":"levis-dark-denim","Occasionwear":"champagne-halter-mini"})[edit]) || matching.find((p) => preferred.test(p.type)) || matching[0];
      return `<a class="edit-tile" href="/house-of-sable/shop/all?edit=${u(edit)}"><img loading="lazy" src="${e(featured.colors[0].image)}" alt="${e(featured.name)}"><div><h3>${e(title)}</h3><span>${matching.length} styles</span></div></a>`;
    })
    .join("");
  return `<section class="section wardrobe"><div class="sectionhead"><h2>Shop by style.</h2><a class="under" href="/house-of-sable/shop/all">View all garments</a></div><div class="edit-grid">${cards}</div></section>`;
}
function occasionGallery() {
  const invitations = [
    ["Black tie", "noir-train-gown"], ["Cocktail parties", "champagne-halter-mini"],
    ["Weddings", "emerald-shoulder-dress"], ["Client lunches", "pearl-shirt-dress"],
  ];
  const tiles = invitations.map(([occasion, id]) => {
    const piece = product(id) || products.find(p => p.occasions?.includes(occasion));
    if (!piece) return "";
    return `<a href="/house-of-sable/shop/all?occasion=${u(occasion)}"><img loading="lazy" src="${e(piece.colors[0].image)}" alt="${e(piece.name)}"><div><h3>${e(occasion === "Weddings" ? "Wedding guest" : occasion)}</h3><span aria-hidden="true">↗</span></div></a>`;
  }).join("");
  return `<section class="occasion-gallery section"><div class="sectionhead"><div><div class="eyebrow">The occasion wardrobe</div><h2>By invitation.</h2></div><a class="under" href="/house-of-sable/shop/all?edit=Occasionwear">All occasionwear</a></div><div class="occasion-tiles">${tiles}</div></section>`;
}
function atelierFilm() {
  return `<section class="atelier" aria-labelledby="atelier-title"><video id="atelier-video" muted playsinline loop preload="none" poster="/house-of-sable/evening-poster.jpg" aria-hidden="true"></video><div class="atelier-copy"><div class="eyebrow rule">Eveningwear</div><h2 id="atelier-title">After dark.</h2><a class="lightbutton" href="/house-of-sable/shop/all?edit=Occasionwear">Shop eveningwear</a></div><button class="film-control" type="button" aria-label="Play background film"></button></section>`;
}
function controlFilm() {
  const video = $("#atelier-video"),
    button = $(".film-control");
  let visible = false,
    enabled = !reduce.matches && !navigator.connection?.saveData;
  function label() {
    const playing = !video.paused;
    button.innerHTML = icon(playing ? "pause" : "play");
    button.setAttribute(
      "aria-label",
      playing ? "Pause background film" : "Play background film",
    );
  }
  function sync() {
    if (!enabled || !visible || document.hidden || dlg.open) video.pause();
    else {
      if (!video.hasAttribute("src")) video.src = "/house-of-sable/evening-collection.mp4";
      video.play().catch(label);
    }
    label();
  }
  video.addEventListener("play", label);
  video.addEventListener("pause", label);
  button.onclick = () => {
    enabled = video.paused;
    sync();
  };
  document.addEventListener("visibilitychange", sync);
  new MutationObserver(sync).observe(dlg, {
    attributes: true,
    attributeFilter: ["open"],
  });
  reduce.addEventListener("change", (ev) => {
    enabled = !ev.matches;
    sync();
  });
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      sync();
    },
    { threshold: 0.18 },
  ).observe(video);
  label();
}
function home() {
  const playEntrance = Boolean($("#arrival"));
  const routes = [
    ["Dresses", "/house-of-sable/shop/dresses"],
    ["Womenswear", "/house-of-sable/shop/womenswear"],
    ["Menswear", "/house-of-sable/shop/men"],
    ["Swim & resort", "/house-of-sable/shop/resort"],
    ["Accessories", "/house-of-sable/shop/accessories"],
    ["New arrivals", "/house-of-sable/shop/new"],
    ["Seen on social", "/house-of-sable/social"],
  ];
  main.innerHTML =
    '<section id="hero" aria-label="Campaigns"><div id="livehero"></div><div class="campaignbar"><div id="tabs"></div><div class="motioncontrols"><button id="replay" aria-label="Replay intro">' +
    icon("replay") +
    '<span>Replay intro</span></button><button class="icon" id="motion"></button></div></div></section><div class="shoplinks">' +
    routes.map(([n, h]) => '<a href="' + h + '">' + n + "</a>").join("") +
    "</div>" +
    '<section class="section"><div class="sectionhead"><div><div class="eyebrow">Cantonments selection</div><h2>New to the boutique.</h2></div><a class="under" href="/house-of-sable/shop/all?drop=Cantonments%20selection">Shop the collection</a></div><div class="grid rail">' +
    ["champagne-halter-mini","boss-collar-polo","pearl-shirt-dress","tiger-ink-denim"].map(product).filter(Boolean)
      .map(card)
      .join("") +
    "</div></section>" +
    occasionGallery() + wardrobeEdits() +
    atelierFilm() +
    '<section class="spread"><img loading="lazy" src="' +
    e(campaigns()[2].image) +
    '" alt="' +
    e(campaigns()[2].name) +
    '"><div><div class="eyebrow">The menswear edit</div><h2>' +
    e(campaigns()[2].name) +
    '.</h2><a class="lightbutton" href="' +
    lookLink(campaigns()[2], 2) +
    '">Shop the look</a></div></section>';
  controlFilm();
  let i = 0,
    paused = reduce.matches,
    visible = true,
    elapsed = 0,
    last = performance.now(),
    opening = false,
    openingTimer;
  function slide(n) {
    const previous = $("#livehero > .herohero:not(.outgoing)");
    i = n;
    elapsed = 0;
    const a = campaigns()[i],
      p = product(a.ids[0]);
    const pieces = a.ids.map(product);
    const title = pieces.length === 1 ? p.name : a.name;
    const itemLinks = pieces
      .map((piece, j) => {
        const variant = current(piece, j === 0 ? a.color : null);
        const label = piece.name;
        return `<a href="${link(piece, variant.name)}"><span>${e(label)}</span><strong>${money(piece.price)}</strong></a>`;
      })
      .join("");
    $("#livehero").innerHTML =
      `<div class="herohero tone${i} ${a.image === "/house-of-sable/media/studio/champagne-halter-mini.webp" ? "champagne-hero" : a.image === "/house-of-sable/media/studio/pearl-shirt-dress.webp" ? "pearl-hero" : ""}"><div class="herocopy"><div class="eyebrow rule">${e(a.name)} · ${e(titles[p.department] || p.department)}</div><h1>${e(title)}.</h1><p>${e(a.caption || p.fit || "")}</p><div class="hero-items">${itemLinks}</div><a class="lightbutton" href="${lookLink(a, i)}">${pieces.length > 1 ? "Choose each piece" : "Select colour & size"}</a>${pieces.length > 1 ? '<small class="separate-note">Each piece sold separately</small>' : ""}</div><div class="heropicture"><picture><source media="(max-width:700px)" srcset="${e(a.mobile)}"><img class="herophoto" src="${e(a.image)}" style="object-position:${e(a.focus)}" alt="${e(pieces.map((piece) => piece.name).join(" and "))}"></picture></div></div>`;
    if (previous && !reduce.matches && !opening) {
      previous.classList.add("outgoing");
      previous.inert = true;
      previous.setAttribute("aria-hidden", "true");
      $("#livehero").append(previous);
      setTimeout(() => previous.remove(), 450);
    }
    $("#tabs").innerHTML = campaigns()
      .map(
        (a, j) =>
          '<button data-slide="' +
          j +
          '" aria-pressed="' +
          (i === j) +
          '"><small>0' +
          (j + 1) +
          "</small><span>" +
          e(a.name) +
          "</span><i></i></button>",
      )
      .join("");
    $$("[data-slide]").forEach(
      (b) => (b.onclick = () => slide(+b.dataset.slide)),
    );
  }
  function motion() {
    const b = $("#motion");
    b.innerHTML = icon(paused ? "play" : "pause");
    b.setAttribute(
      "aria-label",
      paused ? "Resume campaigns" : "Pause campaigns",
    );
  }
  function stopIntro() {
    clearTimeout(openingTimer);
    $("#intro")?.remove();
    for (const el of [main, $("#header"), $("#footer"), $(".skip")])
      el.inert = false;
    document.body.classList.remove("opening");
    opening = false;
    sessionStorage.setItem("sable-intro", "1");
    elapsed = 0;
    last = performance.now();
  }
  function intro() {
    if (reduce.matches) return;
    slide(0);
    window.scrollTo(0, 0);
    const rect = $(".heropicture").getBoundingClientRect();
    for (const [key, value] of Object.entries({
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
    }))
      document.body.style.setProperty("--frame-" + key, value + "px");
    opening = true;
    for (const el of [main, $("#header"), $("#footer"), $(".skip")])
      el.inert = true;
    document.body.classList.add("opening");
    const a = campaigns()[0];
    document.body.insertAdjacentHTML(
      "beforeend",
      '<div id="intro" class="awaiting-photo" role="dialog" aria-modal="true" aria-label="Opening campaign"><div class="introphoto"><picture><source media="(max-width:700px)" srcset="' +
        e(a.mobile) +
        '"><img src="' +
        e(a.image) +
        '" alt="" style="object-position:' +
        e(a.focus) +
        '"></picture></div><div class="introbrand wordmark">' +
        e(cfg.brand) +
        '</div><div class="introtools"><button id="iskip">Skip intro</button><button id="isearch">Search</button><a href="/house-of-sable/shop/all" id="ishop">Shop all</a></div></div>',
    );
    if (
      a.image === "/house-of-sable/media/studio/champagne-halter-mini.webp" &&
      a.mobile === a.image && a.ids[0] === "champagne-halter-mini" && a.color === "Champagne"
    ) {
      const film = document.createElement("video");
      film.className = "opening-film";
      film.muted = true;
      film.playsInline = true;
      film.autoplay = true;
      film.setAttribute("aria-hidden", "true");
      $("#intro").classList.add("studio-intro");
      film.src = matchMedia("(max-width:700px)").matches ? "/house-of-sable/champagne-opening-portrait.mp4" : "/house-of-sable/champagne-opening.mp4";
      film.addEventListener("playing", () => film.classList.add("running"), {
        once: true,
      });
      $("#intro").insertBefore(film, $(".introbrand"));
      film.play().catch(() => film.remove());
    }
    $("#iskip").onclick = stopIntro;
    $("#iskip").focus({ preventScroll: true });
    $("#ishop").onclick = stopIntro;
    $("#isearch").onclick = () => {
      stopIntro();
      search();
    };
    const overlay = $("#intro");
    function startCamera() {
      if (!overlay.isConnected || !overlay.classList.contains("awaiting-photo"))
        return;
      clearTimeout(openingTimer);
      overlay.classList.remove("awaiting-photo");
      openingTimer = setTimeout(stopIntro, overlay.classList.contains("studio-intro") ? 4650 : 3150);
    }
    // A cold mobile image cache should not consume the opening before its first frame.
    openingTimer = setTimeout(startCamera, 1800);
    $(".introphoto img", overlay).decode().then(startCamera, startCamera);
  }
  slide(0);
  motion();
  $("#motion").onclick = () => {
    paused = !paused;
    motion();
  };
  $("#replay").onclick = intro;
  if (reduce.matches) $("#replay").hidden = true;
  new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
    },
    { threshold: 0.15 },
  ).observe($("#hero"));
  function tick(now) {
    if (!paused && visible && !opening && !document.hidden && !dlg.open) {
      elapsed += Math.min(now - last, 150);
      if (elapsed >= 6500) slide((i + 1) % 3);
    }
    last = now;
    $("#tabs [aria-pressed=true] i").style.width = elapsed / 65 + "%";
    setTimeout(() => tick(performance.now()), 100);
  }
  tick(performance.now());
  if (playEntrance && !reduce.matches) intro();
  $("#arrival")?.remove();
}
const normal = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const occasionWords = {
  weddings: ["wedding", "weddings", "wedding guest"],
  holidays: ["holidays", "holiday", "resort", "beach"],
  celebrations: ["celebration", "celebrations", "occasion", "party"],
  work: ["work", "office", "workwear"],
  weekend: ["weekend", "casual"],
  dinner: ["dinner", "evening"],
};
function matchesOcc(p, n) {
  let a = occasionWords[normal(n)] || [normal(n)];
  return (p.occasions || []).some((v) => a.some((k) => normal(v).includes(k)));
}
function searchMatch(p, q) {
  let t = normal(
    [
      p.name,
      p.type,
      p.department,
      p.maker,
      p.drop,
      p.condition,
      ...productEdits(p),
      p.cut,
      p.length,
      p.fabric,
      ...p.colors.map((v) => v.name),
      ...(p.tags || []),
      ...(p.occasions || []),
    ].join(" "),
  );
  q = normal(q);
  if (
    [
      "office wear",
      "professional wear",
      "professional wears",
      "corporate wear",
      "officewear",
      "work wear",
    ].includes(q)
  )
    return productEdits(p).includes("Workwear") || matchesOcc(p, "work");
  if (
    [
      "daily casual",
      "daily casual wear",
      "everyday wear",
      "casual wear",
    ].includes(q)
  )
    return productEdits(p).includes("Everyday casual");
  if (q === "wedding guest") return matchesOcc(p, "weddings");
  if (q === "beach dress")
    return (
      p.department === "dresses" &&
      (matchesOcc(p, "holidays") || t.includes("sundress"))
    );
  if (q === "mens two piece")
    return (
      p.department === "men" &&
      (campaigns()[2].ids.includes(p.id) || /co ord|two piece/.test(t))
    );
  return q.split(" ").every((w) => t.includes(w));
}
function collection() {
  if (params.get("edit") === "Tailoring" || params.get("edit") === "Heritage wear") {
    if (params.get("edit") === "Tailoring") params.set("edit", "Workwear");
    else params.delete("edit");
    history.replaceState(null, "", route + (params.size ? "?" + params : ""));
  }
  let dept = route.split("/")[3] || "all",
    list = products.filter(
      (p) =>
        dept === "all" ||
        dept === "new" ||
        (dept === "womenswear"
          ? ["women", "dresses", "resort"].includes(p.department)
          : p.department.toLowerCase() === dept.toLowerCase()),
    );
  if (dept === "new") list.reverse();
  else list.sort((a, b) => Number(b.drop === "Cantonments selection") - Number(a.drop === "Cantonments selection"));
  let mast =
    dept === "men"
      ? campaigns()[2]
      : dept === "resort"
        ? campaigns()[1]
        : campaigns()[0];
  if (["accessories","resort","men"].includes(dept.toLowerCase()) && list.length) mast = { image: list[0].colors[0].image };
  if (dept === "women" || dept === "womenswear" || params.get("occasion")) {
    const match = list.find((p) =>
      params.get("occasion")
        ? matchesOcc(p, params.get("occasion"))
        : p.department === "women",
    );
    if (match) mast = { image: match.colors[0].image };
  }
  const attrs = {
    department: "Department",
    edit: "Style edit",
    drop: "Drop",
    condition: "Condition",
    maker: "Designer or label",
    type: "Garment",
    occasion: "Occasion",
    cut: "Cut",
    length: "Length",
    color: "Colour",
    fabric: "Fabric",
    size: "Size",
    price: "Price",
    available: "Availability",
  };
  const vals = (k) =>
    k === "occasion"
      ? [...new Set(list.flatMap(p => p.occasions || []))].sort()
      : k === "price"
        ? ["Under GH₵ 300", "GH₵ 300–599", "GH₵ 600 and over"]
        : k === "available"
          ? ["In stock"]
          : Array.from(
              new Set(
                list
                  .flatMap((p) =>
                    k === "edit"
                      ? productEdits(p)
                      : k === "color"
                        ? p.colors.map((v) => v.name)
                        : k === "size"
                          ? p.colors.flatMap((v) => Object.keys(v.stock))
                          : [p[k]],
                  )
                  .filter(Boolean),
              ),
            ).sort();
  let title = titles[dept] || dept;
  const editNotes = {
    "Workwear": "Shirts, jackets and clean-lined separates for the working week.",
    "Streetwear": "Denim, layers and relaxed silhouettes.",
    "Everyday casual": "Easy knits, polos and off-duty denim.",
    "Black tie": "Floor-length gowns for formal invitations.",
    "Cocktail parties": "Metallic finishes, velvet and evening silhouettes.",
    "Weddings": "Guest dresses for the ceremony and reception.",
    "Client lunches": "Polished shirts, blazers and day dresses.",
  };
  main.innerHTML =
    '<section class="collectionmast"><div><div class="eyebrow">The boutique collection</div><h1>' +
    e(title) +
    '.</h1><p class="collection-note"></p></div><img src="' +
    e(mast.image) +
    '" alt=""></section><section class="section shopsection"><div class="collectiontools"><button class="outline" id="filters">' +
    icon("filter") +
    ' Filters</button><div id="results" aria-live="polite"></div><select id="sort" aria-label="Sort products"><option value="">Featured</option><option value="price-low">Price, low to high</option><option value="price-high">Price, high to low</option><option value="name">Name, A to Z</option></select></div><div id="chips"></div><div id="items" class="grid"></div></section>';
  function draw() {
    let q = params.get("q") || "";
    const arr = list.filter(
      (p) =>
        searchMatch(p, q) &&
        Object.keys(attrs).every((k) => {
          const x = params.get(k);
          if (!x) return true;
          if (["size", "color", "available"].includes(k))
            return p.colors.some(
              (v) =>
                (!params.get("color") || v.name === params.get("color")) &&
                (params.get("size")
                  ? v.stock[params.get("size")] > 0
                  : !params.get("available") ||
                    Object.values(v.stock).some((n) => n > 0)),
            );
          if (k === "edit") return productEdits(p).includes(x);
          if (k === "occasion") return matchesOcc(p, x);
          if (k === "price")
            return x.startsWith("Under")
              ? p.price < 300
              : x.includes("599")
                ? p.price >= 300 && p.price < 600
                : p.price >= 600;
          return p[k] === x;
        }),
    );
    const order = params.get("sort") || "";
    $("#sort").value = order;
    if (order === "price-low") arr.sort((a,b) => a.price - b.price);
    if (order === "price-high") arr.sort((a,b) => b.price - a.price);
    if (order === "name") arr.sort((a,b) => a.name.localeCompare(b.name));
    $("#items").innerHTML = arr.length
      ? arr.map(card).join("")
      : "<p>No garments match these filters.</p>";
    $("#results").textContent = arr.length + " styles";
    const edit =
      params.get("edit") || params.get("occasion") || params.get("type") || params.get("drop");
    $(".collectionmast h1").textContent = (edit || title) + ".";
    $(".collectionmast .eyebrow").textContent = edit && dept !== "all" ? title : "Cantonments boutique";
    const note = $(".collection-note");
    note.textContent = editNotes[edit] || "";
    note.hidden = !note.textContent;
    $(".collectionmast img").src =
      edit && arr.length ? arr[0].colors[0].image : mast.image;
    $("#chips").innerHTML = [...params]
      .filter(([k, v]) => v && k !== "sort")
      .map(
        ([k, v]) =>
          '<button data-remove="' + e(k) + '">' + e(v) + " ×</button>",
      )
      .join("");
    $$("[data-remove]").forEach(
      (b) =>
        (b.onclick = () => {
          params.delete(b.dataset.remove);
          update();
        }),
    );
  }
  function update() {
    history.replaceState(null, "", route + (params.size ? "?" + params : ""));
    draw();
  }
  $(".collectiontools").insertAdjacentHTML(
    "afterend",
    '<nav class="editnav" aria-label="Shop by style">' +
      [...new Set(list.flatMap(productEdits))]
        .filter((t) => t !== "Ready-to-wear")
        .map(
          (t) =>
            '<a href="/house-of-sable/shop/' +
            u(dept) +
            "?edit=" +
            u(t) +
            '">' +
            e(t) +
            "</a>",
        )
        .join("") +
      "</nav>",
  );
  $("#sort").onchange = (ev) => {
    const order = ev.target.value;
    if (order) params.set("sort", order);
    else params.delete("sort");
    update();
  };
  $("#filters").onclick = () => {
    panel(
      "Filter the collection",
      '<form id="filterform"><label>Search<input name="q" value="' +
        e(params.get("q")) +
        '"></label>' +
        Object.entries(attrs)
          .filter(([k]) => vals(k).length)
          .map(
            ([k, n]) =>
              "<label>" +
              n +
              '<select name="' +
              k +
              '"><option value="">All</option>' +
              opt(vals(k), params.get(k)) +
              "</select></label>",
          )
          .join("") +
        '<button class="primary">Show results</button></form>',
    );
    $("#filterform").onsubmit = (ev) => {
      ev.preventDefault();
      for (const [k, v] of new FormData(ev.target))
        v ? params.set(k, v) : params.delete(k);
      dlg.close();
      update();
    };
  };
  draw();
  if (params.get("search") === "open") {
    params.delete("search");
    search();
  }
  const key = "scroll:" + location.pathname + location.search;
  if (performance.getEntriesByType("navigation")[0]?.type === "back_forward")
    requestAnimationFrame(() => scrollTo(0, +sessionStorage.getItem(key) || 0));
  window.addEventListener("pagehide", () =>
    sessionStorage.setItem(
      "scroll:" + location.pathname + location.search,
      scrollY,
    ),
  );
}
document.addEventListener("click", (event) => {
  const quick = event.target.closest("[data-quick]");
  if (quick) {
    const p = product(quick.dataset.quick);
    panel("Quick shop", '<div id="quick-purchase"></div>');
    purchase(p, quick.dataset.color, $("#quick-purchase"));
  }
  const toggle = event.target.closest(".viewtoggle");
  if (toggle) {
    const card = toggle.closest(".card");
    const fullView = card.querySelector(".cardphoto img");
    if (!fullView.dataset.fullSrc) {
      fullView.dataset.fullSrc = fullView.getAttribute("src");
      fullView.dataset.fullAlt = fullView.alt;
    }
    const detail = toggle.getAttribute("aria-pressed") !== "true";
    fullView.src = detail ? toggle.dataset.detailSrc : fullView.dataset.fullSrc;
    fullView.alt = detail ? "Detail of " + fullView.dataset.fullAlt : fullView.dataset.fullAlt;
    toggle.setAttribute("aria-pressed", String(detail));
    toggle.textContent = detail ? "Full view" : "View detail";
  }
});
function showBag() {
  let total = 0;
  panel(
    "Your bag",
    bag.length
      ? '<div class="baglines">' +
          bag
            .map((l, i) => {
              let p = product(l.id);
              if (!p) return "";
              const v = current(p, l.color);
              total += l.qty * p.price;
              return (
                '<div class="bagline"><img src="' +
                e(v.image) +
                '" alt="' +
                e(v.name) +
                '"><div><h3>' +
                e(p.name) +
                "</h3><p>" +
                e(l.color) +
                " · " +
                e(l.size) +
                "</p><b>" +
                money(p.price) +
                '</b><div class="quant"><button aria-label="Decrease quantity" data-adjust="' +
                i +
                '" data-delta="-1">−</button><span>' +
                l.qty +
                '</span><button aria-label="Increase quantity" data-adjust="' +
                i +
                '" data-delta="1">+</button><button class="under" data-removeitem="' +
                i +
                '">Remove</button></div></div></div>'
              );
            })
            .join("") +
          '</div><div class="tot"><span>Subtotal</span><b>' +
          money(total) +
          '</b></div><a class="primary" href="/house-of-sable/checkout">Guest checkout</a>'
      : '<p>Your bag is empty.</p><a class="primary" href="/house-of-sable/shop/all">Explore the boutique</a>',
  );
  $$("[data-adjust]").forEach(
    (b) =>
      (b.onclick = () => {
        let l = bag[+b.dataset.adjust],
          n = l.qty + +b.dataset.delta;
        if (n > current(product(l.id), l.color).stock[l.size])
          return notice("All available units are in your bag.");
        if (n <= 0) bag.splice(+b.dataset.adjust, 1);
        else l.qty = n;
        saveBag();
        showBag();
      }),
  );
  $$("[data-removeitem]").forEach(
    (b) =>
      (b.onclick = () => {
        bag.splice(+b.dataset.removeitem, 1);
        saveBag();
        showBag();
      }),
  );
}
function guide(p) {
  panel(
    "Size & measurement guide",
    "<p>Measure your body in centimetres, keeping the tape level and comfortably close.</p><dl><dt>Chest or bust</dt><dd>Measure around the fullest part.</dd><dt>Waist</dt><dd>Measure around your natural waist.</dd><dt>Hip</dt><dd>Measure around the fullest part of your hips.</dd></dl><h3>Garment measurements (cm)</h3><p>" +
      e(
        p.measurements ||
          "Measurements for this piece have yet to be supplied.",
      ) +
      "</p><p>" +
      e(p.fit || "") +
      "</p>",
  );
}
function purchase(p, color, host, detail = false) {
  let v = current(p, color),
    size = "";
  function paint() {
    host.innerHTML =
      '<div class="buybox">' +
      (detail
        ? ""
        : '<h3><a href="' +
          link(p, v.name) +
          '">' +
          e(p.name) +
          "</a></h3><b>" +
          money(p.price) +
          '</b><img class="lookpiece-photo" src="' +
          e(v.image) +
          '" alt="' +
          e(p.name + " in " + v.name) +
          '">') +
      '<div class="fieldtop">Colour <strong>' +
      e(v.name) +
      '</strong></div><div class="choices">' +
      p.colors
        .map(
          (c) =>
            '<button class="colour" data-c="' +
            e(c.name) +
            '" aria-pressed="' +
            (v === c) +
            '">' +
            e(c.name) +
            "</button>",
        )
        .join("") +
      '</div><div class="fieldtop"><span>Select size</span><button class="under guide">Size guide</button></div><div class="choices sizes">' +
      Object.entries(v.stock)
        .map(
          ([s, n]) =>
            '<button data-s="' +
            e(s) +
            '" ' +
            (n <= 0 ? 'disabled title="Unavailable"' : "") +
            ' aria-pressed="' +
            (size === s) +
            '">' +
            e(s) +
            "</button>",
        )
        .join("") +
      '</div><button class="primary add" ' +
      (!Object.values(v.stock).some((n) => n > 0) ? "disabled" : "") +
      '>Add to bag</button><span class="addmsg" role="status"></span></div>';
    $$("[data-c]", host).forEach(
      (b) =>
        (b.onclick = () => {
          v = current(p, b.dataset.c);
          size = "";
          if (detail) {
            history.replaceState(null, "", link(p, v.name));
            photo(p, v);
          }
          paint();
        }),
    );
    $$("[data-s]", host).forEach(
      (b) =>
        (b.onclick = () => {
          size = b.dataset.s;
          paint();
        }),
    );
    $(".guide", host).onclick = () => {
      const inDrawer = dlg.contains(host);
      guide(p);
      if (inDrawer) {
        dlg.insertAdjacentHTML("beforeend", '<button class="primary" id="back-to-piece">Back to selection</button>');
        $("#back-to-piece").onclick = () => {
          panel("Quick shop", "");
          dlg.append(host);
          paint();
        };
      }
    };
    $(".add", host).onclick = () => {
      if (!size) {
        $(".addmsg", host).textContent = "Choose an available size.";
        $(".sizes button:not(:disabled)", host)?.focus();
        return;
      }
      let l = bag.find(
        (x) => x.id === p.id && x.color === v.name && x.size === size,
      );
      if ((l?.qty || 0) >= v.stock[size])
        return notice("All available units are in your bag.");
      if (l) l.qty++;
      else bag.push({ id: p.id, color: v.name, size, qty: 1 });
      saveBag();
      notice(p.name + " · " + v.name + " · " + size + " added to your bag");
      $(".addmsg", host).textContent = "Added · " + v.name + " / " + size;
    };
    if (detail) {
      host.insertAdjacentHTML("beforeend", '<button class="under share-piece">Share this piece</button>');
      $(".share-piece", host).onclick = async () => {
        const url = new URL(link(p, v.name), location.origin).href;
        if (navigator.share) {
          try {
            await navigator.share({title:p.name, text:p.name + " · " + v.name + " · " + money(p.price), url});
            return;
          } catch (err) {
            if (err.name === "AbortError") return;
          }
        }
        await copy(url);
      };
      $("#stickytxt").textContent = v.name + " · " + (size || "Choose size");
      $("#stickybuy").textContent = size ? "Add to bag" : "Select size";
      $("#stickybuy").onclick = () => {
        if (size) $(".add", host).click();
        else {
          $(".sizes", host).scrollIntoView({ block: "center" });
          $(".sizes button:not(:disabled)", host)?.focus({
            preventScroll: true,
          });
        }
      };
    }
  }
  paint();
}
function photo(p, v) {
  const images = [v.image, ...(v.images || []).filter((i) => i !== v.image)];
  let n = 0;
  $("#gallery").innerHTML =
    '<img id="fullgarment" src="' +
    e(v.image) +
    '" alt="' +
    e(p.name + " in " + v.name) +
    '">' +
    (images.length > 1
      ? '<div class="picbuttons"><button id="prev">Previous photo</button><button id="next">Next photo</button></div>'
      : "");
  $("#gallery").insertAdjacentHTML("beforeend", '<button type="button" class="enlarge">Enlarge image</button>');
  $(".enlarge").onclick = () => {
    const viewer = document.createElement("dialog");
    viewer.className = "photo-viewer";
    viewer.setAttribute("aria-label", p.name + " image viewer");
    viewer.innerHTML = `<button class="viewer-close" autofocus>Close</button><button class="zoom-photo" aria-label="Zoom in" aria-pressed="false"><img src="${e(images[n])}" alt="${e(p.name + " in " + v.name)}"></button>`;
    document.body.append(viewer);
    const zoom = $(".zoom-photo", viewer);
    zoom.onclick = () => {
      const enlarged = viewer.classList.toggle("zoomed");
      zoom.setAttribute("aria-pressed", String(enlarged));
      zoom.setAttribute("aria-label", enlarged ? "Zoom out" : "Zoom in");
    };
    $(".viewer-close", viewer).onclick = () => viewer.close();
    viewer.addEventListener("close", () => viewer.remove(), {once:true});
    viewer.showModal();
  };
  if (images.length > 1) {
    const move = (d) => {
      n = (n + d + images.length) % images.length;
      $("#fullgarment").src = images[n];
      const label = images[n].endsWith("-detail.webp") ? "Detail of " : "";
      $("#fullgarment").alt = label + p.name + " in " + v.name;
    };
    $("#prev").onclick = () => move(-1);
    $("#next").onclick = () => move(1);
  }
}
function pdp(id) {
  const p = product(id);
  if (!p) return missing();
  if (
    params.has("color") &&
    !p.colors.some((c) => c.name === params.get("color"))
  ) {
    main.innerHTML =
      '<section class="section"><h1>This colour is unavailable.</h1><a class="under" href="' +
      link(p) +
      '">See available colours of ' +
      e(p.name) +
      "</a></section>";
    return;
  }
  const v = current(p, params.get("color"));
  main.innerHTML =
    '<div class="crumb"><a href="/house-of-sable/shop/all">Shop</a> / <a href="/house-of-sable/shop/' +
    e(p.department) +
    '">' +
    e(titles[p.department] || p.department) +
    '</a></div><section class="pdp"><div id="gallery"></div><div class="pinfo"><div class="eyebrow">' +
    e(titles[p.department] || p.department) +
    "</div><h1>" +
    e(p.name) +
    '</h1><div class="price">' +
    money(p.price) +
    "</div><p>" +
    e(p.description || p.fit || "") +
    '</p><div id="buy"></div><details open><summary>Silhouette & details</summary><dl>' +
    [
      ["Designer or label", p.maker],
      ["Collection", p.drop],
      ["Condition", p.condition],
      ["Wear notes", p.wear],
      ["Cut", p.cut],
      ["Length", p.length],
      ["Fabric", p.fabric],
      ["Fit", p.fit],
      ["Stretch", p.stretch],
      ["Closure", p.closure],
      ["Lining", p.lining],
      ["Opacity", p.opacity],
    ]
      .filter(([, v]) => v)
      .map(([k, v]) => "<dt>" + k + "</dt><dd>" + e(v) + "</dd>")
      .join("") +
    "</dl></details><details><summary>Care & exchange</summary><p>" +
    e(p.care || "Follow the sewn-in care label.") +
    "</p><p>" +
    e(cfg.exchange) +
    '</p></details></div></section><div class="stickybuy"><span id="stickytxt"></span><button class="primary" id="stickybuy"></button></div>';
  const related = products.filter(item => item.id !== p.id &&
    (p.drop ? item.drop === p.drop : item.department === p.department)).slice(0, 4);
  if (related.length) {
    main.insertAdjacentHTML("beforeend", `<section class="section"><div class="sectionhead"><h2>${p.drop ? "From the same collection" : "More in this department"}</h2></div><div class="grid">${related.map(card).join("")}</div></section>`);
  }
  photo(p, v);
  purchase(p, v.name, $("#buy"), true);
  document.title = p.name + " · " + cfg.brand;
}
function look(index) {
  let a = campaigns()[index];
  if (!a) return missing();
  main.innerHTML =
    '<section class="look"><img src="' +
    e(a.image) +
    '" alt="' +
    e(a.name) +
    '"><div><div class="eyebrow">Shop the look</div><h1>' +
    e(a.name) +
    ".</h1><p>" +
    (a.ids.length > 1
      ? "Each garment is sized and sold separately."
      : "Choose a size for the featured garment.") +
    "</p>" +
    a.ids
      .map((id, i) => '<section class="lookbuy" id="piece' + i + '"></section>')
      .join("") +
    "</div></section>";
  a.ids.forEach((id, i) =>
    purchase(product(id), i === 0 ? a.color : null, $("#piece" + i)),
  );
}
function social() {
  main.innerHTML =
    '<section class="section"><div class="eyebrow">The outfit index</div><h1>Seen on social.</h1><p>Shop the exact colour you saw on Instagram or Snapchat and check which sizes are available.</p><div class="grid social">' +
    cfg.social
      .map((s) => {
        const p = product(s.id),
          v = current(p, s.color);
        return (
          '<article><a href="' +
          link(p, v.name) +
          '"><img src="' +
          e(v.image) +
          '" alt="' +
          e(v.name + " " + p.name) +
          '"><small>' +
          e(v.name) +
          "</small><h3>" +
          e(p.name) +
          '</h3></a><p class="social-stock"><b>' + money(p.price) + '</b> · ' + e(Object.entries(v.stock).filter(([,qty]) => qty > 0).map(([size]) => size).join(' / ') || 'Sold out') + '</p><button class="under share" data-path="' +
          link(p, v.name) +
          '">Copy look link</button></article>'
        );
      })
      .join("") +
    "</div></section>";
  $$(".share").forEach(
    (b) => (b.onclick = () => copy(location.origin + b.dataset.path)),
  );
}
export async function copy(s) {
  try {
    await navigator.clipboard.writeText(s);
    notice("Link copied");
  } catch {
    panel("Share this link", '<input readonly value="' + e(s) + '">');
    $("input", dlg).select();
  }
}
function orderlines(lines) {
  return lines
    .map(
      (l) =>
        '<div class="bagline"><img src="' +
        e(l.image) +
        '" alt="' +
        e(l.color) +
        '"><div><h3>' +
        e(l.name) +
        "</h3><p>" +
        e(l.color) +
        " · " +
        e(l.size) +
        " · Qty " +
        l.qty +
        "</p><b>" +
        money(l.price * l.qty) +
        "</b></div></div>",
    )
    .join("");
}
function checkoutPage() {
  if (!bag.length) {
    main.innerHTML =
      '<section class="section"><h1>Your bag is empty.</h1><a href="/house-of-sable/shop/all" class="under">Shop all garments</a></section>';
    return;
  }
  const lines = bag.map((l) => {
      let p = product(l.id);
      return {
        ...l,
        name: p.name,
        price: p.price,
        image: current(p, l.color).image,
      };
    }),
    subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  main.innerHTML =
    '<section class="section"><div class="eyebrow">Your order</div><h1>Guest checkout.</h1><div class="checkout"><form id="orderform"><label>Name<input name="name" autocomplete="name" required></label><label>Ghanaian mobile number<input name="phone" type="tel" autocomplete="tel" placeholder="024 123 4567" required></label><label>Pickup or delivery<select name="zone">' +
    opt(Object.keys(cfg.zones), "Accra pickup") +
    '</select></label><label id="addr" hidden>Delivery address<textarea name="address" autocomplete="street-address"></textarea></label><p>' +
    e(cfg.exchange) +
    '</p><strong>Simulated payment</strong><p>This local checkout records a demo order. No money is collected.</p><button class="primary">Place demo order</button><p role="alert" class="err"></p></form><aside><h2>Order summary</h2>' +
    orderlines(lines) +
    '<div class="tot">Subtotal <b>' +
    money(subtotal) +
    '</b></div><div class="tot">Delivery <b id="fee"></b></div><div class="tot">Total <b id="total"></b></div></aside></div></section>';
  let f = $("#orderform");
  function zone() {
    let z = f.elements.zone.value;
    $("#addr").hidden = z === "Accra pickup";
    f.elements.address.required = !$("#addr").hidden;
    $("#fee").textContent = money(cfg.zones[z]);
    $("#total").textContent = money(subtotal + cfg.zones[z]);
  }
  f.elements.zone.onchange = zone;
  zone();
  f.onsubmit = async (ev) => {
    ev.preventDefault();
    const button = $("button", f);
    button.disabled = true;
    let data = { ...Object.fromEntries(new FormData(f)), items: bag };
    let last = JSON.parse(sessionStorage.getItem("order-attempt") || "null"),
      signature = JSON.stringify(data);
    if (last?.signature !== signature) {
      last = { signature, key: crypto.randomUUID() };
      sessionStorage.setItem("order-attempt", JSON.stringify(last));
    }
    try {
      let order = await api("checkout", { ...data, key: last.key });
      bag = [];
      saveBag();
      sessionStorage.removeItem("order-attempt");
      location.assign("/house-of-sable/track#" + order.token);
    } catch (err) {
      $(".err", f).textContent = err.message;
      button.disabled = false;
    }
  };
}
async function track() {
  let o = await api("track/" + u(location.hash.slice(1)));
  main.innerHTML =
    '<section class="section receipt"><div class="eyebrow">Private order tracking</div><h1>Order received.</h1><div class="tot"><strong>' +
    e(o.ref) +
    "</strong><b>" +
    e(o.status) +
    "</b></div><p>" +
    e(o.name) +
    " · " +
    e(o.zone) +
    "</p>" +
    orderlines(o.items) +
    '<div class="tot">Delivery <b>' +
    money(o.fee) +
    '</b></div><div class="tot">Total <b>' +
    money(o.total) +
    "</b></div><p>Simulated payment · No charge collected.</p><p>" +
    e(o.exchange) +
    '</p><button class="outline" id="copytrack">Copy private tracking link</button></section>';
  $("#copytrack").onclick = () => copy(location.href);
}
function missing() {
  main.innerHTML =
    '<section class="section"><h1>Page unavailable.</h1><a href="/house-of-sable/shop/all">Return to the boutique</a></section>';
}
async function boot() {
  await refresh();
  chrome();
  if (route === "/house-of-sable/") home();
  else if (route.startsWith("/house-of-sable/shop/")) collection();
  else if (route.startsWith("/house-of-sable/product/")) pdp(route.split("/")[3]);
  else if (route.startsWith("/house-of-sable/look/")) look(+route.split("/")[3]);
  else if (route === "/house-of-sable/social") social();
  else if (route === "/house-of-sable/checkout") checkoutPage();
  else if (route === "/house-of-sable/track") await track();
  else if (route === "/house-of-sable/photography") {
    main.innerHTML = '<section class="section receipt"><h1>Photography credits.</h1><p>The Studio collection uses licensed Pexels photographs. View the original photographs of the <a class="under" href="https://www.pexels.com/photo/6801443/">velvet dress</a>, <a class="under" href="https://www.pexels.com/photo/11671275/">crewneck tee</a>, <a class="under" href="https://www.pexels.com/photo/4819387/">woven tote</a> and <a class="under" href="https://www.pexels.com/photo/32427323/">tailored blazer</a>. Detail views are drawn from those photographs.</p><p>Garment flat lays and hanger views are from F. Nauman’s <em>Clothing Dataset for Second-Hand Fashion</em> (2024). Wargön Innovation AB and Myrorna AB photographed the garments. RISE Research Institutes of Sweden AB curated the collection. The front-view edition reorients the photographs and removes the table backgrounds. We centred each garment, adjusted the surrounding studio background and made close-up views from the same photograph.</p><p><a class="under" href="https://doi.org/10.5281/zenodo.13788681">Original collection</a> · <a class="under" href="https://huggingface.co/datasets/fnauman/fashion-second-hand-front-only-rgb">Front-view edition</a> · <a class="under" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0 licence</a></p><p>Additional studio photographs and swimwear still lifes are from Pexels. Several swimwear pictures isolate one piece from its flat lay. The Cantonments campaign opens on the <a class="under" href="https://www.pexels.com/photo/13530000/">champagne halter dress photograph</a>.</p></section>';
  }
  else if (route === "/house-of-sable/owner") await ownerDesk();
  else missing();
}
boot().catch((err) => {
  $("#arrival")?.remove();
  main.innerHTML =
    '<section class="section"><h1>Unable to open this page.</h1><p>' +
    e(err.message) +
    '</p><a href="/house-of-sable/">Back to the boutique</a></section>';
});
