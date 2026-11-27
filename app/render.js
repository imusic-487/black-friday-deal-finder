// The deal list: the grid of cards, the filter bar, and the summary strip.
// Filtering and sorting are pure functions of the state the caller passes
// in, so the list always shows exactly the deals that match the controls.

import { CHECKED_LABEL, deals } from "./deals.js";
import { money, pctOff, saved, verdictFor } from "./verdict.js";

export function filterDeals(state) {
  const q = state.query.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (state.category !== "all" && d.category !== state.category) return false;
    if (state.store !== "all" && d.store !== state.store) return false;
    if (pctOff(d) < state.minDiscount) return false;
    if (state.trueLowsOnly && verdictFor(d).tier !== "true-low") return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = state.sort;
  out = [...out].sort((a, b) => {
    if (by === "pct") return pctOff(b) - pctOff(a);
    if (by === "saved") return saved(b) - saved(a);
    if (by === "price-asc") return a.price - b.price;
    if (by === "price-desc") return b.price - a.price;
    return 0;
  });
  return out;
}

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function cardHtml(d) {
  const v = verdictFor(d);
  const pct = pctOff(d);
  const also =
    d.alsoAt.length > 0
      ? `<p class="also">Also at ${d.alsoAt.map((a) => `${esc(a.store)} ${money(a.price)}`).join(" · ")}</p>`
      : "";
  return `
  <article class="card">
    <div class="card-top"><span class="cat">${esc(d.category)}</span><span class="store">${esc(d.store)}</span></div>
    <h3><a href="#/deal/${d.id}">${esc(d.title)}</a></h3>
    <p class="prices"><span class="now">${money(d.price)}</span> <span class="was">${money(d.was)}</span> <span class="off">−${pct}%</span></p>
    <p class="save">You save ${money(saved(d))}</p>
    <p class="verdict ${v.tier}"><strong>${v.label}</strong> — ${esc(v.short)}</p>
    ${also}
    <p class="checked">Checked ${CHECKED_LABEL} · ${esc(d.source)}</p>
    <p class="actions"><a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a> <a class="details" href="#/deal/${d.id}">Why this verdict →</a></p>
  </article>`;
}

function optionList(values, current, allLabel) {
  return (
    `<option value="all"${current === "all" ? " selected" : ""}>${allLabel}</option>` +
    values.map((v) => `<option value="${esc(v)}"${current === v ? " selected" : ""}>${esc(v)}</option>`).join("")
  );
}

export function renderList(root, state, onChange) {
  const shown = filterDeals(state);
  const trueLows = deals.filter((d) => verdictFor(d).tier === "true-low").length;
  const avg = Math.round(deals.reduce((s, d) => s + pctOff(d), 0) / deals.length);
  const stores = [...new Set(deals.map((d) => d.store))].length;

  root.innerHTML = `
  <section class="stats" aria-label="Sale summary">
    <div><strong>${deals.length}</strong><span>verified deals</span></div>
    <div><strong>${trueLows}</strong><span>true lows (50%+ off)</span></div>
    <div><strong>${avg}%</strong><span>average discount</span></div>
    <div><strong>${stores}</strong><span>stores checked</span></div>
  </section>
  <section class="filters" aria-label="Search and filters">
    <label>Search <input id="f-query" type="search" placeholder="Product, store or category…" value="${esc(state.query)}"></label>
    <label>Category <select id="f-category">${optionList(
      [...new Set(deals.map((d) => d.category))].sort(),
      state.category,
      "All categories",
    )}</select></label>
    <label>Store <select id="f-store">${optionList(
      [...new Set(deals.map((d) => d.store))].sort(),
      state.store,
      "All stores",
    )}</select></label>
    <label>Min. discount <select id="f-discount">
      ${[0, 15, 30, 50]
        .map((n) => `<option value="${n}"${state.minDiscount === n ? " selected" : ""}>${n === 0 ? "Any discount" : n + "% off or more"}</option>`)
        .join("")}
    </select></label>
    <label>Sort by <select id="f-sort">
      ${[
        ["pct", "Biggest % off"],
        ["saved", "Biggest $ saved"],
        ["price-asc", "Lowest price"],
        ["price-desc", "Highest price"],
      ]
        .map(([v, l]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${l}</option>`)
        .join("")}
    </select></label>
    <label class="check"><input id="f-truelows" type="checkbox"${state.trueLowsOnly ? " checked" : ""}> True lows only</label>
  </section>
  <p class="count" role="status">Showing ${shown.length} of ${deals.length} deals · sorted by ${
    { pct: "biggest % off", saved: "biggest $ saved", "price-asc": "lowest price", "price-desc": "highest price" }[state.sort]
  } · all prices checked ${CHECKED_LABEL}</p>
  ${
    shown.length
      ? `<div class="grid">${shown.map(cardHtml).join("")}</div>`
      : `<p class="empty">No deals match those filters. <button id="f-reset" type="button">Clear all filters</button></p>`
  }
  <section class="how">
    <h2>How to read a verdict</h2>
    <ul>
      <li><strong class="verdict true-low">TRUE LOW</strong> — half price or better. The deepest tier in this sale.</li>
      <li><strong class="verdict strong">STRONG DEAL</strong> — 30–49% off. A genuinely good price.</li>
      <li><strong class="verdict solid">SOLID DEAL</strong> — 15–29% off. Worth it if you already need it.</li>
      <li><strong class="verdict modest">MODEST</strong> — under 15% off. A routine sale wearing a Black Friday badge.</li>
    </ul>
    <p>Every discount is computed from the sale price and the usual price quoted beside it, and every card names where the price was read and when. Prices move during Black Friday week — confirm the price at the store before you buy.</p>
  </section>`;

  const bind = (id, event, fn) => {
    const el = root.querySelector(id);
    if (el) el.addEventListener(event, fn);
  };
  bind("#f-query", "input", (e) => onChange({ query: e.target.value }, true));
  bind("#f-category", "change", (e) => onChange({ category: e.target.value }));
  bind("#f-store", "change", (e) => onChange({ store: e.target.value }));
  bind("#f-discount", "change", (e) => onChange({ minDiscount: Number(e.target.value) }));
  bind("#f-sort", "change", (e) => onChange({ sort: e.target.value }));
  bind("#f-truelows", "change", (e) => onChange({ trueLowsOnly: e.target.checked }));
  bind("#f-reset", "click", () =>
    onChange({ query: "", category: "all", store: "all", minDiscount: 0, sort: "pct", trueLowsOnly: false }),
  );
  // Typing in search re-renders the list, which rebuilds the input: put
  // the caret back at the end so typing is not interrupted.
  if (state.keepQueryFocus) {
    const q = root.querySelector("#f-query");
    if (q) {
      q.focus();
      q.setSelectionRange(q.value.length, q.value.length);
    }
  }
}
