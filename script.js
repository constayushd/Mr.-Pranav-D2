const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Header: active section, scrolled state, underline
const header = $(".site-header"), toggle = $(".menu-toggle");
const sections = ["home", "about", "work", "writing", "contact"].map(id => document.getElementById(id));
const underline = document.createElement("span");
underline.className = "nav-underline absolute inset-x-0";
let active = "home", mobileNav = null;

function mark(link) {
  if (link.hash === "#" + active) link.setAttribute("aria-current", "location");
  else link.removeAttribute("aria-current");
}
function track() {
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const passed = sections.filter(el => el.getBoundingClientRect().top <= innerHeight * 0.26);
  active = atEnd ? "contact" : passed.at(-1)?.id ?? "home";
  header.classList.toggle("scrolled", scrollY > 32);
  $$(".desktop-nav a, .contact-button").forEach(mark);
  if (mobileNav) $$("a", mobileNav).forEach(mark);
  const current = $(".desktop-nav a[aria-current]");
  current ? current.append(underline) : underline.remove();
}

// Mobile menu
const icon = toggle.innerHTML;
const closeIcon = '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
function closeMenu() {
  if (!mobileNav) return;
  mobileNav.remove();
  mobileNav = null;
  header.classList.remove("menu-open");
  toggle.innerHTML = icon;
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Open menu");
}
function openMenu() {
  mobileNav = document.createElement("nav");
  mobileNav.id = "mobile-navigation";
  mobileNav.setAttribute("aria-label", "Mobile");
  mobileNav.className = "mobile-nav absolute inset-x-0 top-full overflow-hidden md:hidden";
  const wrap = document.createElement("div");
  wrap.className = "wrap pb-5";
  $$(".desktop-nav a").forEach(a => {
    const link = document.createElement("a");
    link.href = a.hash;
    link.textContent = a.textContent;
    link.className = "flex items-center justify-between py-3";
    link.onclick = closeMenu;
    wrap.append(link);
  });
  mobileNav.append(wrap);
  mobileNav.style.height = "0";
  header.append(mobileNav);
  mobileNav.offsetHeight; // apply the starting height before animating
  mobileNav.style.height = wrap.offsetHeight + "px";
  header.classList.add("menu-open");
  toggle.innerHTML = closeIcon;
  toggle.setAttribute("aria-expanded", "true");
  toggle.setAttribute("aria-label", "Close menu");
  track();
}
toggle.onclick = () => (mobileNav ? closeMenu() : openMenu());
$$(".monogram, .contact-button").forEach(a => a.addEventListener("click", closeMenu));
["pointerdown", "focusin"].forEach(type =>
  document.addEventListener(type, e => { if (!header.contains(e.target)) closeMenu(); }));
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && mobileNav) { closeMenu(); toggle.focus(); }
});
addEventListener("scroll", track, { passive: true });
addEventListener("resize", () => { if (innerWidth >= 768) closeMenu(); track(); });
track();

// Work accordion and artwork
const buttons = $$(".work-button"), art = $$(".work-art img");
let selected = 0, expanded = true;
function showWork() {
  buttons.forEach((button, i) => {
    const open = expanded && i === selected;
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    button.setAttribute("aria-expanded", open);
    panel.setAttribute("aria-hidden", !open);
    panel.style.height = open ? panel.scrollHeight + "px" : "0px";
    panel.style.opacity = open ? 1 : 0;
    art[i].classList.toggle("selected", i === selected);
  });
}
buttons.forEach((button, i) => button.onclick = () => {
  expanded = !(expanded && selected === i);
  selected = i;
  showWork();
});
addEventListener("resize", showWork);
showWork();
