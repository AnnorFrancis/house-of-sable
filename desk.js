import {
  $,
  $$,
  api,
  esc as e,
  opt,
  products,
  cfg,
  product,
  refresh,
  money,
  link,
  copy,
  notice,
} from "./app.js";
import { families, audiences, edits, productEdits } from "./categories.js";
const departments = audiences;
const statuses = [
  "Received",
  "Preparing",
  "Ready for pickup",
  "Dispatched",
  "Completed",
  "Cancelled",
];
const input = (label, name, value = "", type = "text") =>
  "<label>" +
  label +
  '<input type="' +
  type +
  '" name="' +
  name +
  '" value="' +
  e(value) +
  '"></label>';
const area = (label, name, value = "") =>
  "<label>" +
  label +
  '<textarea name="' +
  name +
  '">' +
  e(value) +
  "</textarea></label>";
const from = (el, name) =>
  el.querySelector('[name="' + name + '"]').value.trim();
async function upload(file) {
  if (!file) return null;
  if (file.size > 10000000) throw Error("Use a photo under 10 MB.");
  const data = await new Promise((resolve, reject) => {
    let r = new FileReader();
    r.onload = () => resolve(r.result.split(",")[1]);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
  return (await api("upload", { image: data })).image;
}
function formAction(form, action) {
  form.onsubmit = async (ev) => {
    ev.preventDefault();
    let b = form.querySelector("[type=submit]");
    b.disabled = true;
    try {
      await action();
      notice("Saved");
    } catch (err) {
      $(".err", form).textContent = err.message;
    } finally {
      b.disabled = false;
    }
  };
}
export async function ownerDesk() {
  const m = $("#main");
  let orders;
  try {
    orders = (await api("desk")).orders;
  } catch {
    m.innerHTML =
      '<section class="section desk"><div class="eyebrow">Staff access</div><h1>Owner desk.</h1><form id="login">' +
      input("Owner access key", "key", "", "password") +
      '<button class="primary">Sign in</button><p class="err" role="alert"></p></form></section>';
    $("#login").onsubmit = async (ev) => {
      ev.preventDefault();
      try {
        await api("login", { key: ev.target.elements.key.value });
        await ownerDesk();
      } catch (err) {
        $(".err").textContent = err.message;
      }
    };
    return;
  }
  m.innerHTML =
    '<section class="section desk"><div class="eyebrow">' +
    e(cfg.brand) +
    '</div><h1>Owner desk.</h1><div class="deskbar">' +
    ["Garments", "Campaigns", "Social looks", "Store settings", "Orders"]
      .map((t) => '<button data-tab="' + t + '">' + t + "</button>")
      .join("") +
    '<button id="logout">Sign out</button></div><div id="workspace"></div></section>';
  const w = $("#workspace");
  function garments(id) {
    let p = id ? product(id) : null;
    w.innerHTML =
      '<label>Choose garment<select id="pick"><option value="">Add a new garment</option>' +
      products
        .map(
          (x) =>
            '<option value="' +
            e(x.id) +
            '" ' +
            (p?.id === x.id ? "selected" : "") +
            ">" +
            e(x.name) +
            "</option>",
        )
        .join("") +
      '</select></label><form id="garment"><h2>' +
      (p ? "Edit garment" : "New garment") +
      '</h2><div class="cols">' +
      input("Garment name", "name", p?.name) +
      input("Price in GH₵", "price", p?.price, "number") +
      '<label>Department<select name="department">' +
      opt([...new Set([...departments, ...(p?.department ? [p.department] : [])])], p?.department || "dresses") +
      "</select></label>" +
      '<label>Garment type<input name="type" list="garmenttypes" value="' +
      e(p?.type) +
      '"></label><datalist id="garmenttypes">' +
      opt(Object.values(families).flat()) +
      "</datalist>" +
      input("Cut", "cut", p?.cut) +
      input("Length", "length", p?.length) +
      input("Fabric", "fabric", p?.fabric) +
      input(
        "Occasion edits, comma separated",
        "occasions",
        (p?.occasions || []).join(", "),
      ) +
      "</div>" +
      "<fieldset><legend>Merchandising</legend>" +
      input(
        "Style edits, comma separated",
        "edits",
        p ? productEdits(p).join(", ") : "Ready-to-wear",
      ) +
      "<small>" +
      e(edits.join(" · ")) +
      "</small>" +
      input("Designer or label", "maker", p?.maker) +
      input("Drop or collection name", "drop", p?.drop) +
      '<label>Condition<select name="condition">' +
      opt(
        ["", "New with tags", "New without tags", "Pre-loved", "Vintage"],
        p?.condition,
      ) +
      "</select></label>" +
      input("Condition and wear notes", "wear", p?.wear) +
      "</fieldset>" +
      area("Fit notes", "fit", p?.fit) +
      area(
        "Garment measurements in cm (size and measurement)",
        "measurements",
        p?.measurements,
      ) +
      input("Care", "care", p?.care) +
      '<div class="cols">' +
      ["stretch", "lining", "opacity", "closure"]
        .map((k) => input(k.charAt(0).toUpperCase() + k.slice(1), k, p?.[k]))
        .join("") +
      '</div><div id="variants"></div><button type="button" id="newcolor" class="subtle">Add another colour</button><p class="err" role="alert"></p><button class="primary" type="submit">Save garment</button></form>';
    $("#pick").onchange = (ev) => garments(ev.target.value);
    function addColor(v) {
      let f = document.createElement("fieldset");
      f.className = "variant";
      f.innerHTML =
        "<legend>Photographed colour</legend>" +
        input("Colour name", "colour", v?.name) +
        '<label>Primary photo<input type="file" accept="image/*" name="photo"></label>' +
        (v ? '<img src="' + e(v.image) + '" alt="' + e(v.name) + '">' : "") +
        '<label>Additional photos<input type="file" multiple accept="image/*" name="extras"></label>' +
        input(
          "Stock by size (example: XS=0, S=3, M=5)",
          "stock",
          Object.entries(v?.stock || { XS: 0, S: 0, M: 0, L: 0, XL: 0 })
            .map(([s, n]) => s + "=" + n)
            .join(", "),
        ) +
        (v
          ? '<button type="button" class="subtle copycolor">Copy exact colour link</button>'
          : "");
      f.variant = v;
      $("#variants").append(f);
      if (v)
        $(".copycolor", f).onclick = () =>
          copy(location.origin + link(p, v.name));
    }
    for (const v of p?.colors || [null]) addColor(v);
    $("#newcolor").onclick = () => addColor(null);
    let form = $("#garment");
    formAction(form, async () => {
      const fields = Object.fromEntries(new FormData(form));
      let name = fields.name.trim(),
        id =
          p?.id ||
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") +
            "-" +
            crypto.randomUUID().slice(0, 6);
      let colors = [];
      for (const f of $$(".variant", form)) {
        let prev = f.variant,
          photo = (await upload($("[name=photo]", f).files[0])) || prev?.image;
        if (!photo) throw Error("Upload a photograph for every colour.");
        let stock = {};
        for (const pair of from(f, "stock").split(",")) {
          let [s, n] = pair.trim().split("=");
          if (!s || !/^\d+$/.test(n?.trim() || ""))
            throw Error("Use size=quantity for each size.");
          stock[s.trim()] = Number(n);
        }
        let extras = [];
        for (const file of $("[name=extras]", f).files)
          extras.push(await upload(file));
        colors.push({
          name: from(f, "colour"),
          image: photo,
          stock,
          images: [
            photo,
            ...(prev?.images || []).filter((i) => i !== prev?.image),
            ...extras,
          ],
        });
      }
      let updated = {
        ...p,
        id,
        name,
        department: fields.department,
        price: Number(fields.price),
        colors,
        occasions: fields.occasions
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      updated.edits = fields.edits
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      for (const k of [
        "maker",
        "drop",
        "condition",
        "wear",
        "type",
        "cut",
        "length",
        "fabric",
        "fit",
        "measurements",
        "care",
        "stretch",
        "lining",
        "opacity",
        "closure",
      ])
        updated[k] = fields[k].trim();
      await api("product", { product: updated, original: p });
      await refresh();
      garments(id);
    });
  }
  async function configSave(next) {
    await api("config", { original: cfg, config: next });
    await refresh();
  }
  function campaigns() {
    w.innerHTML =
      '<form id="campaignform">' +
      cfg.campaigns
        .map(
          (a, i) =>
            '<fieldset data-index="' +
            i +
            '"><legend>Campaign ' +
            (i + 1) +
            "</legend>" +
            input("Campaign title", "name", a.name) +
            input("Campaign caption", "caption", a.caption) +
            '<label>Featured garment<select name="lead">' +
            products
              .map(
                (p) =>
                  '<option value="' +
                  e(p.id) +
                  '" ' +
                  (a.ids[0] === p.id ? "selected" : "") +
                  ">" +
                  e(p.name) +
                  "</option>",
              )
              .join("") +
            '</select></label><label>Photographed colour<select name="color">' +
            opt(
              product(a.ids[0]).colors.map((v) => v.name),
              a.color,
            ) +
            '</select></label><label>Other separately sold garments (hold Ctrl to select)<select name="pieces" multiple>' +
            products
              .map(
                (p) =>
                  '<option value="' +
                  e(p.id) +
                  '" ' +
                  (a.ids.slice(1).includes(p.id) ? "selected" : "") +
                  ">" +
                  e(p.name) +
                  "</option>",
              )
              .join("") +
            '</select></label><div class="cols"><label>Desktop campaign photo<img src="' +
            e(a.image) +
            '" alt=""><input type="file" name="image" accept="image/*"></label><label>Mobile campaign photo<img src="' +
            e(a.mobile) +
            '" alt=""><input type="file" name="mobile" accept="image/*"></label></div>' +
            input("Focal point (horizontal % vertical %)", "focus", a.focus) +
            "</fieldset>",
        )
        .join("") +
      '<p class="err"></p><button class="primary" type="submit">Save campaigns</button></form>';
    for (const f of $$("fieldset", w))
      $("[name=lead]", f).onchange = () => {
        $("[name=color]", f).innerHTML = opt(
          product(from(f, "lead")).colors.map((v) => v.name),
        );
      };
    formAction($("#campaignform"), async () => {
      const next = structuredClone(cfg);
      for (const f of $$("fieldset", w)) {
        const a = next.campaigns[+f.dataset.index],
          lead = from(f, "lead");
        a.ids = [
          lead,
          ...Array.from(
            $("[name=pieces]", f).selectedOptions,
            (o) => o.value,
          ).filter((id) => id !== lead),
        ];
        for (const k of ["name", "caption", "color", "focus"])
          a[k] = from(f, k);
        for (const k of ["mobile", "image"])
          a[k] = (await upload($("[name=" + k + "]", f).files[0])) || a[k];
      }
      await configSave(next);
      campaigns();
    });
  }
  function social() {
    w.innerHTML =
      '<form id="socialform"><h2>Seen on social</h2><div id="socialrows"></div><button type="button" class="subtle" id="additional">Add look</button><p class="err"></p><button class="primary" type="submit">Save social gallery</button></form>';
    function add(s) {
      let f = document.createElement("fieldset");
      f.innerHTML =
        '<label>Garment<select name="id">' +
        products
          .map(
            (p) =>
              '<option value="' +
              e(p.id) +
              '" ' +
              (s.id === p.id ? "selected" : "") +
              ">" +
              e(p.name) +
              "</option>",
          )
          .join("") +
        '</select></label><label>Colour<select name="color">' +
        opt(
          product(s.id).colors.map((v) => v.name),
          s.color,
        ) +
        '</select></label><button type="button" class="subtle">Remove look</button>';
      $("#socialrows").append(f);
      $("button", f).onclick = () => f.remove();
      $("[name=id]", f).onchange = () => {
        $("[name=color]", f).innerHTML = opt(
          product(from(f, "id")).colors.map((v) => v.name),
        );
      };
    }
    cfg.social.forEach(add);
    $("#additional").onclick = () => add({ id: products[0].id });
    formAction($("#socialform"), async () => {
      await configSave({
        ...cfg,
        social: $$("fieldset", w).map((f) => ({
          id: from(f, "id"),
          color: from(f, "color"),
        })),
      });
      social();
    });
  }
  function settings() {
    w.innerHTML =
      '<form id="settings">' +
      input("Boutique name", "brand", cfg.brand) +
      area(
        "Delivery zones and fees in GH₵ (one zone=fee per line)",
        "zones",
        Object.entries(cfg.zones)
          .map(([z, n]) => z + "=" + n)
          .join("\n"),
      ) +
      area("Exchange information", "exchange", cfg.exchange) +
      area(
        "Main navigation (one label=shop path per line)",
        "navigation",
        (
          cfg.navigation || [
            ["Dresses", "/house-of-sable/shop/dresses"],
            ["Womenswear", "/house-of-sable/shop/womenswear"],
            ["Menswear", "/house-of-sable/shop/men"],
            ["Swim & resort", "/house-of-sable/shop/resort"],
            ["Seen on social", "/house-of-sable/social"],
          ]
        )
          .map((pair) => pair.join("="))
          .join("\n"),
      ) +
      '<p class="err"></p><button class="primary" type="submit">Save settings</button></form>';
    let f = $("#settings");
    formAction(f, async () => {
      let zones = {};
      for (const line of from(f, "zones").split("\n")) {
        const [z, v] = line.split("=");
        if (!z?.trim() || !v?.trim())
          throw Error("Enter one zone=fee per line.");
        zones[z.trim()] = Number(v);
      }
      const navigation = from(f, "navigation")
        .split("\n")
        .map((line) => {
          let at = line.indexOf("=");
          return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
        });
      await configSave({
        ...cfg,
        brand: from(f, "brand"),
        exchange: from(f, "exchange"),
        zones,
        navigation,
      });
      settings();
    });
  }
  async function orderTab() {
    orders = (await api("desk")).orders;
    w.innerHTML =
      "<h2>Orders</h2>" +
      (orders.length
        ? orders
            .map(
              (o) =>
                '<form class="ord" data-ref="' +
                e(o.ref) +
                '"><h3>' +
                e(o.ref) +
                " · " +
                money(o.total) +
                "</h3><p>" +
                e(o.name) +
                " · " +
                e(o.phone) +
                "<br>" +
                e(o.zone) +
                " " +
                e(o.address) +
                "</p><p>" +
                o.items
                  .map((l) =>
                    e(
                      l.name + " · " + l.color + " / " + l.size + " × " + l.qty,
                    ),
                  )
                  .join("<br>") +
                '</p><label>Order status<select name="status">' +
                opt(statuses, o.status) +
                '</select></label><p class="err"></p><button class="primary" type="submit">Update status</button></form>',
            )
            .join("")
        : "<p>Orders will appear here after checkout.</p>");
    $$(".ord").forEach((f) =>
      formAction(f, () =>
        api("status", { ref: f.dataset.ref, status: from(f, "status") }),
      ),
    );
  }
  const tabs = {
    Garments: () => garments(),
    Campaigns: campaigns,
    "Social looks": social,
    "Store settings": settings,
    Orders: orderTab,
  };
  $$("[data-tab]").forEach(
    (b) =>
      (b.onclick = () => {
        $$("[data-tab]").forEach((x) =>
          x.setAttribute("aria-pressed", String(b === x)),
        );
        tabs[b.dataset.tab]();
      }),
  );
  $("[data-tab]").click();
  $("#logout").onclick = async () => {
    await api("logout", {});
    await ownerDesk();
  };
}
