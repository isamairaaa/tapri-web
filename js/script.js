const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const COUNTER_NAMES = { tapri: "The Tapri", safal: "Safal Store" };
const TAG_LABELS = { bestseller: "Bestseller", new: "New" };

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const rupee = n => "₹" + n;

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = s => String(s).replace(/[&<>"']/g, c => ESCAPES[c]);

let cart = {};
let activeCat = "all";
let toastTimer;

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function to12h(hhmm) {
  let [h, m] = hhmm.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return m ? `${h}:${String(m).padStart(2, "0")} ${ampm}` : `${h} ${ampm}`;
}

function nowMinutes() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

function waLink(text) {
  return `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;
}

function fillShopDetails() {
  $$("[data-shop]").forEach(el => {
    const key = el.dataset.shop;
    if (SHOP[key] !== undefined) el.textContent = SHOP[key];
  });

  const thisYear = new Date().getFullYear();
  const years = thisYear - SHOP.since;
  $$("[data-years]").forEach(el => (el.textContent = years > 0 ? years : 1));
  $$("[data-year-now]").forEach(el => (el.textContent = thisYear));

  if (!SHOP.whatsapp) $$(".needs-whatsapp").forEach(el => el.classList.add("d-none"));
  $$("[data-whatsapp-link]").forEach(el => (el.href = waLink("Hi, I have a question about " + SHOP.name)));

  if (SHOP.phone) {
    $$("[data-phone-link]").forEach(el => {
      el.href = "tel:" + SHOP.phone.replace(/\s/g, "");
      el.textContent = SHOP.phone;
    });
  } else {
    $$(".needs-phone").forEach(el => el.classList.add("d-none"));
  }

  const map = $("#mapFrame");
  if (map) map.src = SHOP.mapEmbed;

  $$("[data-from]").forEach(el => {
    const prices = MENU.filter(m => m.category === el.dataset.from).map(m => m.price);
    el.textContent = prices.length ? "from " + rupee(Math.min(...prices)) : "";
  });
}

function isOpenNow() {
  const today = SHOP.hours[new Date().getDay()];
  const now = nowMinutes();
  return !!today && now >= toMinutes(today.open) && now < toMinutes(today.close);
}

function nextOpening() {
  const d = new Date();
  const now = nowMinutes();
  for (let i = 0; i < 7; i++) {
    const day = (d.getDay() + i) % 7;
    const h = SHOP.hours[day];
    if (!h) continue;
    if (i === 0 && now < toMinutes(h.open)) return `today at ${to12h(h.open)}`;
    if (i === 1) return `tomorrow at ${to12h(h.open)}`;
    if (i > 1) return `${DAYS[day]} at ${to12h(h.open)}`;
  }
  return "";
}

function updateStatus() {
  const el = $("#statusBanner");
  if (!el) return;

  const open = isOpenNow();
  let msg;
  if (open) {
    const close = SHOP.hours[new Date().getDay()].close;
    msg = toMinutes(close) - nowMinutes() <= 30
      ? `Open now, closing soon at ${to12h(close)}`
      : `Open now · closes at ${to12h(close)}`;
  } else {
    const next = nextOpening();
    msg = next ? `Closed now · opens ${next}` : "";
  }

  el.className = "status-banner " + (open ? "is-open" : "is-closed");
  el.innerHTML = `<span class="dot" aria-hidden="true"></span><span>${msg}</span>`;
}

function rushState() {
  const now = nowMinutes();
  const rush = SHOP.rushHours.find(r => now >= toMinutes(r.from) && now < toMinutes(r.to));
  const next = SHOP.rushHours.find(r => toMinutes(r.from) > now);

  if (!isOpenNow()) {
    return { level: 0, kind: "closed", title: "Closed",
      text: "Nobody is at the counter right now. The opening hours are on the Contact page." };
  }
  if (rush) {
    const tail = SHOP.whatsapp ? ", or pre-order on WhatsApp." : ".";
    return { level: 90, kind: "busy", title: "Busy right now",
      text: `${rush.label}. Expect a 10–15 minute wait${tail}` };
  }
  if (next && toMinutes(next.from) - now <= 30) {
    return { level: 55, kind: "filling", title: "Filling up",
      text: `The rush starts at ${to12h(next.from)}, so now is a good time to go.` };
  }
  return { level: 20, kind: "quiet", title: "Quiet", text: "Short queue right now. A good time for a chai." };
}

function updateRush() {
  const el = $("#rushMeter");
  if (!el) return;

  const { level, kind, title, text } = rushState();
  el.innerHTML = `
    <p class="rush-title">${title}</p>
    <div class="rush-bar" role="meter" aria-valuenow="${level}" aria-valuemin="0" aria-valuemax="100" aria-label="Estimated crowd level">
      <div class="rush-fill rush-fill--${kind}" style="width:${Math.max(level, 4)}%"></div>
    </div>
    <p class="rush-text">${text}</p>`;

  const list = $("#rushList");
  if (list) {
    list.innerHTML = SHOP.rushHours.map(r =>
      `<li><span class="rush-time">${to12h(r.from)}–${to12h(r.to)}</span><span>${esc(r.label)}</span></li>`
    ).join("");
  }
}

function renderSpecial() {
  const el = $("#todaySpecial");
  if (!el) return;
  const pool = MENU.filter(m => ["chai", "snacks", "maggi"].includes(m.category));
  const dayNumber = Math.floor(Date.now() / 86400000);
  const item = pool[dayNumber % pool.length];
  el.innerHTML = `<p class="special-name">${esc(item.name)}</p><p class="special-price">${rupee(item.price)}</p>`;
}

function renderHours() {
  const todayIdx = new Date().getDay();
  const weekOrder = [1, 2, 3, 4, 5, 6, 0];

  $$(".hours-table").forEach(tbl => {
    tbl.innerHTML = weekOrder.map(i => {
      const h = SHOP.hours[i];
      const isToday = i === todayIdx;
      const time = h ? `${to12h(h.open)} – ${to12h(h.close)}` : "Closed";
      return `<tr class="${isToday ? "today" : ""}">
        <td>${DAYS[i]}${isToday ? '<span class="today-mark">Today</span>' : ""}</td>
        <td class="text-end">${time}</td></tr>`;
    }).join("");
  });
}

function loadCart() {
  try {
    cart = JSON.parse(localStorage.getItem("tapriCart")) || {};
  } catch {
    cart = {};
  }
  Object.keys(cart).forEach(name => {
    if (!MENU.some(m => m.name === name)) delete cart[name];
  });
}

function saveCart() {
  try {
    localStorage.setItem("tapriCart", JSON.stringify(cart));
  } catch {}
}

function priceOf(name) {
  const item = MENU.find(m => m.name === name);
  return item ? item.price : 0;
}

function cartTotal() {
  return Object.entries(cart).reduce((sum, [name, qty]) => sum + priceOf(name) * qty, 0);
}

function cartCount() {
  return Object.values(cart).reduce((a, b) => a + b, 0);
}

function addToCart(name, qty = 1) {
  cart[name] = (cart[name] || 0) + qty;
  if (cart[name] <= 0) delete cart[name];
  saveCart();
  renderCart();
  updateMenuQty();
  updateCartBadge();
}

function clearCart() {
  cart = {};
  saveCart();
  renderCart();
  updateMenuQty();
  updateCartBadge();
}

function updateCartBadge() {
  const count = cartCount();
  $$(".cart-count").forEach(el => {
    el.textContent = count;
    el.classList.toggle("d-none", count === 0);
  });
}

function orderMessage() {
  const lines = Object.entries(cart).map(([name, qty]) => `• ${name} × ${qty} = ${rupee(priceOf(name) * qty)}`);
  const pickup = $("#pickupTime") ? $("#pickupTime").value : "";
  const name = $("#orderName") ? $("#orderName").value.trim() : "";

  let msg = `Hi ${SHOP.name}, I'd like to pre-order:\n${lines.join("\n")}\nTotal: ${rupee(cartTotal())}`;
  if (pickup) msg += `\nPickup: ${pickup}`;
  if (name) msg += `\nName: ${name}`;
  return msg;
}

function cartRowHTML(name, qty) {
  const n = esc(name);
  return `<div class="cart-row">
    <span class="cart-name">${n}</span>
    <span class="qty-ctrl">
      <button type="button" class="btn btn-qty" data-cart-minus="${n}" aria-label="Remove one ${n}">−</button>
      <b>${qty}</b>
      <button type="button" class="btn btn-qty" data-cart-plus="${n}" aria-label="Add one ${n}">+</button>
    </span>
    <span class="cart-price">${rupee(priceOf(name) * qty)}</span>
  </div>`;
}

function renderBudget(total) {
  const budget = Number($("#budget").value) || 0;
  const bar = $("#budgetBar");
  const msg = $("#budgetMsg");

  let pct = 0;
  if (budget) pct = Math.min(100, (total / budget) * 100);
  else if (total) pct = 100;

  let tone = "bg-success";
  if (total > budget) tone = "bg-danger";
  else if (pct > 80) tone = "bg-warning";

  bar.style.width = pct + "%";
  bar.className = "progress-bar " + tone;

  if (!total) {
    msg.textContent = `Budget ${rupee(budget)}. Add items to see what is left.`;
  } else if (total <= budget) {
    msg.innerHTML = `<strong>${rupee(budget - total)} left</strong> of your ${rupee(budget)} budget`;
  } else {
    msg.innerHTML = `<strong>${rupee(total - budget)} over</strong> your ${rupee(budget)} budget`;
  }
}

function renderCart() {
  const box = $("#cartItems");
  if (!box) return;

  const entries = Object.entries(cart);
  const isEmpty = entries.length === 0;
  box.innerHTML = isEmpty
    ? `<p>Your tray is empty. Choose Add next to any item.</p>`
    : entries.map(([name, qty]) => cartRowHTML(name, qty)).join("");

  const total = cartTotal();
  $("#cartTotal").textContent = rupee(total);
  renderBudget(total);

  const waBtn = $("#waOrderBtn");
  if (waBtn) {
    waBtn.classList.toggle("disabled", isEmpty);
    waBtn.setAttribute("aria-disabled", String(isEmpty));
    waBtn.href = isEmpty ? "#" : waLink(orderMessage());
  }
  const copyBtn = $("#copyOrderBtn");
  if (copyBtn) copyBtn.disabled = isEmpty;
}

function menuRowHTML(m) {
  const n = esc(m.name);
  const tag = TAG_LABELS[m.tag] ? `<span class="rate-tag">${TAG_LABELS[m.tag]}</span>` : "";
  return `<li class="rate-row">
    <span class="rate-name"><span class="rate-item">${n}</span>${tag}<span class="in-cart" data-qty-for="${n}"></span></span>
    <span class="rate-leader" aria-hidden="true"></span>
    <span class="rate-price">${rupee(m.price)}</span>
    <button type="button" class="btn btn-add" data-add="${n}" aria-label="Add ${n}, ${rupee(m.price)}, to tray">Add</button>
  </li>`;
}

function renderMenu() {
  const grid = $("#menuGrid");
  if (!grid) return;

  const query = ($("#menuSearch").value || "").toLowerCase().trim();
  const maxPrice = Number($("#priceFilter").value);
  const items = MENU.filter(m =>
    (activeCat === "all" || m.category === activeCat) &&
    m.name.toLowerCase().includes(query) &&
    (!maxPrice || m.price <= maxPrice));

  $("#menuEmpty").classList.toggle("d-none", items.length > 0);

  grid.innerHTML = CATEGORIES.map(cat => {
    const rows = items.filter(m => m.category === cat.id);
    if (!rows.length) return "";
    return `<section class="rate-group" aria-labelledby="cat-${cat.id}">
      <h2 class="rate-group-title" id="cat-${cat.id}">
        <span class="counter-dot counter-dot--${cat.counter}" aria-hidden="true"></span>${esc(cat.label)}
        <span class="rate-group-counter">${COUNTER_NAMES[cat.counter] || ""}</span>
      </h2>
      <ul class="rate-list">${rows.map(menuRowHTML).join("")}</ul>
    </section>`;
  }).join("");

  updateMenuQty();
}

function updateMenuQty() {
  $$("[data-qty-for]").forEach(el => {
    const qty = cart[el.dataset.qtyFor];
    el.textContent = qty ? `${qty} in tray` : "";
  });
}

function setupMenu() {
  const filters = $("#categoryFilters");
  if (!filters) return;

  filters.innerHTML =
    `<button type="button" class="chip active" data-cat="all" aria-pressed="true">All</button>` +
    CATEGORIES.map(c => `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="false">${esc(c.label)}</button>`).join("");

  const setActive = id => {
    activeCat = id;
    $$(".chip", filters).forEach(chip => {
      const on = chip.dataset.cat === id;
      chip.classList.toggle("active", on);
      chip.setAttribute("aria-pressed", String(on));
    });
  };

  filters.addEventListener("click", e => {
    const chip = e.target.closest("[data-cat]");
    if (!chip) return;
    setActive(chip.dataset.cat);
    renderMenu();
  });

  const applyHash = () => {
    const id = location.hash.slice(1);
    if (!CATEGORIES.some(c => c.id === id)) return false;
    setActive(id);
    return true;
  };
  applyHash();
  window.addEventListener("hashchange", () => {
    if (applyHash()) renderMenu();
  });

  $("#menuSearch").addEventListener("input", renderMenu);
  $("#priceFilter").addEventListener("change", renderMenu);
  $("#budget").addEventListener("input", renderCart);
  for (const sel of ["#pickupTime", "#orderName"]) {
    const field = $(sel);
    if (field) field.addEventListener("input", renderCart);
  }
  $("#clearCart").addEventListener("click", clearCart);

  $("#copyOrderBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(orderMessage());
      toast("Order copied. Paste it into any chat.");
    } catch {
      toast("Could not copy. Please select the text by hand.");
    }
  });

  const waBtn = $("#waOrderBtn");
  if (waBtn) {
    waBtn.addEventListener("click", e => {
      if (!Object.keys(cart).length) e.preventDefault();
    });
  }

  document.addEventListener("click", e => {
    const add = e.target.closest("[data-add]");
    const plus = e.target.closest("[data-cart-plus]");
    const minus = e.target.closest("[data-cart-minus]");
    if (add) {
      addToCart(add.dataset.add);
      toast(`Added ${add.dataset.add} to your tray`);
    }
    if (plus) addToCart(plus.dataset.cartPlus, 1);
    if (minus) addToCart(minus.dataset.cartMinus, -1);
  });

  const trayBtn = $(".mobile-cart-btn");
  const tray = $("#tray");
  if (trayBtn && tray && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      trayBtn.classList.toggle("is-away", entry.isIntersecting);
      trayBtn.toggleAttribute("inert", entry.isIntersecting);
    }, { threshold: 0.15 });
    observer.observe(tray);
  }

  renderMenu();
  renderCart();
}

function renderCombos() {
  const box = $("#combos");
  if (!box) return;

  box.innerHTML = COMBOS.map((combo, i) => {
    const total = combo.items.reduce((sum, name) => sum + priceOf(name), 0);
    const counts = {};
    combo.items.forEach(name => (counts[name] = (counts[name] || 0) + 1));
    const list = Object.entries(counts)
      .map(([name, qty]) => esc(name) + (qty > 1 ? " ×" + qty : ""))
      .join(" + ");

    return `<li class="combo-row">
      <div class="combo-main">
        <h3 class="combo-title">${esc(combo.title)}</h3>
        <p class="combo-items">${list}</p>
        ${combo.note ? `<p class="combo-note">${esc(combo.note)}</p>` : ""}
      </div>
      <span class="rate-leader" aria-hidden="true"></span>
      <span class="rate-price">${rupee(total)}</span>
      <button type="button" class="btn btn-quiet" data-combo="${i}" aria-label="Add the ${esc(combo.title)} combo to your tray">Add to tray</button>
    </li>`;
  }).join("");

  box.addEventListener("click", e => {
    const btn = e.target.closest("[data-combo]");
    if (!btn) return;
    COMBOS[btn.dataset.combo].items.forEach(name => (cart[name] = (cart[name] || 0) + 1));
    saveCart();
    updateCartBadge();
    toast("Combo added. Open Menu & order to send it.");
  });
}

function renderTestimonials() {
  const sec = $("#testimonialsSection");
  if (!sec) return;
  if (!TESTIMONIALS.length) {
    sec.classList.add("d-none");
    return;
  }
  $("#testimonials").innerHTML = TESTIMONIALS.map(t => `
    <div class="col-md-4"><figure class="quote-card h-100 mb-0">
      <blockquote class="mb-3">“${esc(t.quote)}”</blockquote>
      <figcaption><strong>${esc(t.name)}</strong><br><small class="meta">${esc(t.detail || "")}</small></figcaption>
    </figure></div>`).join("");
}

function renderGallery() {
  const sec = $("#gallerySection");
  if (!sec) return;
  if (!GALLERY.length) {
    sec.classList.add("d-none");
    return;
  }
  $("#gallery").innerHTML = GALLERY.map(g => `
    <div class="col-6 col-md-4"><figure class="gallery-item mb-0">
      <img src="images/${esc(g.file)}" alt="${esc(g.caption)}" loading="lazy" onerror="this.closest('.col-6').remove()">
      <figcaption>${esc(g.caption)}</figcaption></figure></div>`).join("");
}

async function sendRequest(form, data) {
  if (SHOP.formspreeId) {
    try {
      const res = await fetch(`https://formspree.io/f/${SHOP.formspreeId}`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form)
      });
      return res.ok ? "sent" : "error";
    } catch {
      return "error";
    }
  }
  if (SHOP.whatsapp) {
    let text = `Hi ${SHOP.name}, ${data.type} from ${data.name}:\n${data.message}`;
    if (data.contact) text += `\nContact: ${data.contact}`;
    window.open(waLink(text), "_blank", "noopener");
    return "handoff";
  }
  return "offline";
}

function setupRequestForm() {
  const form = $("#requestForm");
  if (!form) return;
  const result = $("#formResult");

  const show = (kind, text) => {
    const box = document.createElement("div");
    box.className = "alert alert-" + kind;
    box.setAttribute("role", kind === "danger" ? "alert" : "status");
    box.textContent = text;
    result.replaceChildren(box);
  };

  const resetForm = () => {
    form.reset();
    form.classList.remove("was-validated");
  };

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      const firstBad = form.querySelector(":invalid");
      if (firstBad) firstBad.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    const btn = $("button[type=submit]", form);
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Sending…";

    const outcome = await sendRequest(form, data);

    btn.disabled = false;
    btn.textContent = label;

    if (outcome === "sent") {
      resetForm();
      show("success", `Thanks, ${data.name}. Your message has reached ${SHOP.owner}.`);
    } else if (outcome === "handoff") {
      resetForm();
      show("success", `Thanks, ${data.name}. Your message is ready in WhatsApp. Press send there to deliver it.`);
    } else if (outcome === "offline") {
      show("note", "Online messages are not connected for this shop yet, so this was not sent. Please pass it on at the counter, or try again once the shop's WhatsApp number is added.");
    } else {
      show("danger", "Your message did not send. Check your internet connection and try again.");
    }
  });
}

function toast(text) {
  let t = $("#toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.className = "tapri-toast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
  }
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2000);
}

document.addEventListener("DOMContentLoaded", () => {
  loadCart();
  fillShopDetails();

  updateStatus();
  updateRush();
  setInterval(() => {
    updateStatus();
    updateRush();
  }, 60000);

  renderSpecial();
  renderHours();
  renderCombos();
  renderTestimonials();
  renderGallery();
  setupMenu();
  setupRequestForm();
  updateCartBadge();
});
