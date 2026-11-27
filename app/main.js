// Boot and routing for the deal finder. Two routes, both hash-based so the
// site works from plain static files: "#/" is the searchable board,
// "#/deal/<id>" is one deal's evidence page. Filter state lives here and is
// handed to the list renderer on every change.

import { renderDetail } from "./detail.js";
import { renderList } from "./render.js";

const root = document.getElementById("app");

const state = {
  query: "",
  category: "all",
  store: "all",
  minDiscount: 0,
  sort: "pct",
  trueLowsOnly: false,
  keepQueryFocus: false,
};

function applyChange(patch, keepQueryFocus) {
  Object.assign(state, patch);
  state.keepQueryFocus = Boolean(keepQueryFocus);
  render();
}

function render() {
  const hash = window.location.hash || "#/";
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) {
    renderDetail(root, match[1]);
  } else {
    renderList(root, state, applyChange);
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
