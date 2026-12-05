// Browser stand-in for server.py on the static GitHub Pages edition.
// The catalogue is a snapshot of a fresh installation (store.json). Checkout runs the same checks as
// server.py and keeps the demo order in this browser's storage so its tracking page can show it.
// Stock is not deducted and no payment is taken. The owner desk needs the boutique's own installation.
const BASE = "/house-of-sable/";
const ORDERS = "sable-demo-orders";
let storeText;

async function storeData() {
  if (!storeText) {
    const r = await fetch(BASE + "store.json");
    if (!r.ok) throw Error("Unable to open the boutique. Please refresh.");
    storeText = await r.text();
  }
  return JSON.parse(storeText);
}

function storage() {
  for (const name of ["localStorage", "sessionStorage"]) {
    try {
      const s = window[name], probe = "sable-probe";
      s.setItem(probe, "1");
      s.removeItem(probe);
      return s;
    } catch {}
  }
  return null;
}

function readOrders(s) {
  try {
    const all = JSON.parse(s?.getItem(ORDERS) || "{}");
    return all && typeof all === "object" && !Array.isArray(all) ? all : {};
  } catch {
    return {};
  }
}

const text = (v) => (typeof v === "string" ? v : "");
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const randomHex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, "0")).join("");
function check(ok, message) {
  if (!ok) throw Error(message);
}

async function checkout(data) {
  check(data && typeof data === "object", "Check your entries.");
  const key = text(data.key);
  check(/^[a-zA-Z0-9-]{16,90}$/.test(key), "Invalid checkout key.");
  const s = storage();
  check(s, "Allow this site to use browser storage to place a demo order.");
  const orders = readOrders(s), signature = JSON.stringify(data);
  const previous = Object.entries(orders).find(([, o]) => o.key === key);
  if (previous) {
    check(previous[1].signature === signature, "Bag changed. Reload checkout.");
    return { ref: previous[1].body.ref, token: previous[0] };
  }
  const { config, products } = await storeData();
  const phone = text(data.phone).replace(/[ ()-]/g, "");
  check(/^(?:0|\+233)[235]\d{8}$/.test(phone), "Enter a Ghanaian mobile number.");
  const zone = text(data.zone), name = text(data.name).trim();
  check(has(config.zones, zone) && name, "Choose a delivery option and enter your name.");
  check(zone === "Accra pickup" || text(data.address).trim(), "Enter your delivery address.");
  check(Array.isArray(data.items) && data.items.length > 0 && data.items.length <= 100, "Check the items in your bag.");
  const left = new Map(), lines = [];
  for (const item of data.items) {
    check(item && typeof item === "object", "Check the items in your bag.");
    const p = products.find((x) => x.id === item.id);
    check(p, "This garment is unavailable.");
    const v = p.colors.find((c) => c.name === item.color);
    const size = text(item.size), q = item.qty, slot = p.id + "\n" + item.color + "\n" + size;
    const stock = left.has(slot) ? left.get(slot) : v && has(v.stock, size) ? v.stock[size] : 0;
    check(v && Number.isInteger(q) && q > 0 && q <= stock, `Availability changed for ${p.name}. Review your bag.`);
    left.set(slot, stock - q);
    lines.push({ ...item, name: p.name, price: p.price, image: v.image });
  }
  const ref = "HS-" + randomHex(4).toUpperCase(), token = randomHex(24), fee = config.zones[zone];
  const total = Math.round((lines.reduce((sum, l) => sum + l.price * l.qty, 0) + fee) * 100) / 100;
  // Only what the tracking page shows is kept; the phone number and address are not stored.
  orders[token] = {
    key, signature,
    body: { ref, name, zone, fee, total, items: lines, status: "Received", date: Date.now() / 1000, exchange: config.exchange },
  };
  try {
    s.setItem(ORDERS, JSON.stringify(orders));
  } catch {
    throw Error("Allow this site to use browser storage to place a demo order.");
  }
  return { ref, token };
}

export async function api(url, data) {
  if (url === "store" && !data) return storeData();
  if (url === "checkout" && data) return checkout(data);
  if (url.startsWith("track/") && !data) {
    const order = readOrders(storage())[decodeURIComponent(url.slice(6))];
    if (!order) throw Error("Tracking link unavailable. Demo orders open in the browser that placed them.");
    return order.body;
  }
  if (url === "login")
    throw Error("The owner desk is switched off on this online preview. It runs on the boutique's own installation.");
  throw Error("Sign in to the owner desk.");
}
