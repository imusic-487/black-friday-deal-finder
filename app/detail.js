// The deal detail page: one deal, the full verdict, and the evidence a
// shopper needs to act on it — the price math, the cross-store comparison,
// the source, and how to check the price again at the store.

import { CHECKED_LABEL, deals } from "./deals.js";
import { money, pctOff, saved, verdictFor } from "./verdict.js";

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function renderDetail(root, id) {
  const d = deals.find((x) => x.id === id);
  if (!d) {
    root.innerHTML = `<p class="empty">That deal is not on this board. <a href="#/">Back to all deals →</a></p>`;
    return;
  }
  const v = verdictFor(d);
  const pct = pctOff(d);
  const compare =
    d.alsoAt.length > 0
      ? `<section class="compare">
          <h2>Same product, other stores</h2>
          <table>
            <tr><th>Store</th><th>Price</th><th>Against this deal</th></tr>
            <tr class="here"><td>${esc(d.store)} (this deal)</td><td>${money(d.price)}</td><td>—</td></tr>
            ${d.alsoAt
              .map(
                (a) =>
                  `<tr><td>${esc(a.store)}</td><td>${money(a.price)}</td><td>${
                    a.price > d.price
                      ? money(a.price - d.price) + " more"
                      : a.price < d.price
                        ? money(d.price - a.price) + " cheaper — check there first"
                        : "Same price"
                  }</td></tr>`,
              )
              .join("")}
          </table>
          <p class="fine">Other-store prices are the ones the same sources quoted on ${CHECKED_LABEL}; confirm them live before buying.</p>
        </section>`
      : `<section class="compare"><h2>Same product, other stores</h2><p>No other store price was quoted for this product in the sources checked. The verdict rests on the discount alone.</p></section>`;

  root.innerHTML = `
  <p class="back"><a href="#/">← All ${deals.length} deals</a></p>
  <article class="detail">
    <div class="card-top"><span class="cat">${esc(d.category)}</span><span class="store">${esc(d.store)}</span></div>
    <h2>${esc(d.title)}</h2>
    <p class="prices big"><span class="now">${money(d.price)}</span> <span class="was">${money(d.was)}</span> <span class="off">−${pct}%</span></p>
    <p class="save">You save ${money(saved(d))} off the usual price of ${money(d.was)}.</p>
    <p class="verdict ${v.tier} large"><strong>${v.label}</strong> — ${esc(v.short)}</p>
    <section class="evidence">
      <h2>Why this verdict</h2>
      <p>${esc(v.reason)}</p>
      <p>${esc(d.note)}</p>
      <ul>
        <li>Discount: ${money(d.was)} → ${money(d.price)} = ${pct}% off, ${money(saved(d))} saved.</li>
        <li>Price read: ${CHECKED_LABEL}, from ${esc(d.source)}.</li>
        <li>Store link below goes to ${esc(d.store)}'s own search for this exact product.</li>
      </ul>
    </section>
    ${compare}
    <p class="actions"><a class="btn big" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a></p>
    <section class="verify">
      <h2>Check it yourself before you buy</h2>
      <p>Open the store link and confirm the sale price is still ${money(d.price)} — Black Friday prices move, and stock runs out. If the store shows a higher price, the deal is gone; if it shows a lower one, you found a better one.</p>
    </section>
  </article>`;
}
