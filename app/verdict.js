// The "is it really a deal" signal. Every figure here is computed from the
// deal's own sale price and usual price, so a card can never show a
// discount that its two prices do not support. The tiers are deliberately
// blunt: a discount under 15% is a routine sale whatever the banner says,
// and only a cut of half or more earns the top mark.

export function pctOff(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

// Verdict tiers, by discount depth. The label is the signal; the reason
// names the evidence a shopper can check: the discount itself and the
// cross-store comparison where one exists.
export function verdictFor(deal) {
  const pct = pctOff(deal);
  if (pct >= 50) {
    return {
      tier: "true-low",
      label: "TRUE LOW",
      short: "Half price or better",
      reason:
        pct +
        "% off list — the deepest tier in this sale. " +
        (deal.alsoAt.length
          ? "No other store in our check beats it."
          : "Check stock early; cuts this deep sell out first."),
    };
  }
  if (pct >= 30) {
    return {
      tier: "strong",
      label: "STRONG DEAL",
      short: "A genuinely good price",
      reason:
        pct +
        "% off list — well past a token cut. " +
        (deal.alsoAt.length
          ? "Compare the other stores below before you buy."
          : "A solid buy if you already wanted this model."),
    };
  }
  if (pct >= 15) {
    return {
      tier: "solid",
      label: "SOLID DEAL",
      short: "Worth it if you need it",
      reason:
        pct +
        "% off list — a fair saving, not a headline one. Buy it because you need it, not because of the banner.",
    };
  }
  return {
    tier: "modest",
    label: "MODEST",
    short: "Routine sale — wait if you can",
    reason:
      "Only " +
      pct +
      "% off list. This is a normal sale price wearing a Black Friday badge; wait for a deeper drop unless you need it now.",
  };
}
