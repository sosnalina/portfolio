// Pocket money setup, step 2: the ways it saves, and where they lead in 3, 6 and 12 months. Figma 746:9089.
// data: a "growth" set. options: { interactive, plan, keep, value (keys that are on), onBack(keys), onCancel(), onNext(keys) }.
import { ui, el, stack, finish } from "./parts.js";
import { usd } from "./goal-plan.js";
import { setupPage } from "./pocket-money-page.js";

export function pocketMoneyGrowthScreen(data, options = {}) {
  const P = options.plan, all = data.settings.map(s => s.key), on = new Set(options.value || all), keys = () => all.filter(k => on.has(k));
  const chart = growthChart(data.bars);
  const list = ui().SettingList({ rows: data.settings.map(s => ({ title: s.title, meta: s.meta, on: on.has(s.key), onChange: v => { v ? on.add(s.key) : on.delete(s.key); show(); } })) });
  const page = setupPage("growth", data, { onBack: () => options.onBack && options.onBack(keys()), onCancel: options.onCancel, onNext: () => { if (on.size && options.onNext) options.onNext(keys()); } }, stack("pui-pocket-growth", [chart.node, list]));
  function show() {
    chart.set(data.bars.map(b => ({ now: P.saved(b.months, keys(), options.keep), full: P.saved(b.months, all, P.recommended) })));
    page._pui.button.disabled = !on.size; // nothing on, nothing to start
  }
  show();
  return finish(page, options);
}

// Three bars with an amount over each. A bar is as tall as drawn when everything is on, and sinks with its amount.
function growthChart(bars) {
  const node = el("div", "pui-growth-chart"); node.setAttribute("aria-live", "polite");
  const columns = bars.map((b, i) => {
    const amount = el("p", "pui-growth-chart__amount text-item-amount-small"), box = el("div", "pui-growth-chart__box"), bar = ui().Bar({ style: "primary", height: b.height });
    bar.classList.add("pui-growth-chart__bar", "pui-growth-chart__bar--" + (i + 1)); box.append(bar);
    node.append(stack("pui-growth-chart__column", [amount, box, el("p", "pui-growth-chart__label", b.label)]));
    return { amount, bar, height: b.height };
  });
  return { node, set(values) {
    columns.forEach((c, i) => {
      const { now, full } = values[i], sunk = c.height * (1 - Math.min(1, now / full));
      c.amount.textContent = now ? "~" + usd(now) : usd(0);
      c.bar.style.transform = `translateY(${sunk}px)`; c.amount.style.transform = `translateY(${sunk}px)`;
    });
  } };
}
