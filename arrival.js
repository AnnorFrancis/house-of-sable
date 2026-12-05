// This small parser-blocking homepage prelude displays the garment before the catalogue request.
const first = document.querySelector('meta[name="opening-photo"]');
const navigation = performance.getEntriesByType("navigation")[0];
const fromStore =
  document.referrer && new URL(document.referrer).origin === location.origin;
const returnTime = Number(sessionStorage.getItem("sable-home-return"));
sessionStorage.removeItem("sable-home-return");
const internalReturn =
  fromStore || (returnTime > 0 && Date.now() - returnTime < 15000);
const isEntrance =
  navigation?.type !== "back_forward" &&
  (navigation?.type === "reload" ||
    !internalReturn ||
    !sessionStorage.getItem("sable-intro"));
if (
  first &&
  isEntrance &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const cover = document.createElement("div");
  cover.id = "arrival";
  cover.setAttribute("aria-label", "Opening campaign");
  const pic = document.createElement("picture"),
    source = document.createElement("source"),
    im = new Image();
  source.media = "(max-width:700px)";
  source.srcset = first.dataset.mobile;
  im.src = first.content;
  im.alt = "Detail of the featured garment";
  im.fetchPriority = "high";
  pic.append(source, im);
  cover.append(pic);
  const nav = document.createElement("div");
  nav.className = "introtools";
  for (const [label, url] of [
    ["Skip intro", "#main"],
    ["Search", "/house-of-sable/shop/all?search=open"],
    ["Shop all", "/house-of-sable/shop/all"],
  ]) {
    const a = document.createElement("a");
    a.href = url;
    a.textContent = label;
    a.onclick = () => {
      sessionStorage.setItem("sable-intro", "1");
      cover.remove();
    };
    nav.append(a);
  }
  cover.append(nav);
  document.body.prepend(cover);
}
