// Pocket money setup, step 3: what she is about to turn on. Figma 686:10591.
// data: a "summary" set. options: { interactive, keep, on (keys of the settings that are on), onBack(), onCancel(), onNext() }.
import { el, finish } from "./parts.js";
import { summaryPanel } from "./goal-panels.js";
import { usd } from "./goal-plan.js";
import { setupPage } from "./pocket-money-page.js";

export function pocketMoneySummaryScreen(data, options = {}) {
  const how = Object.entries(data.how.rows).filter(([key]) => options.on.includes(key)).map(([, row]) => row);
  const panel = summaryPanel({ groups: [data.account, { title: data.how.title, rows: how }], terms: data.terms }, {});
  const keep = el("section", "pui-pocket-keep"), line = el("div", "pui-pocket-keep__line text-heading-h3");
  line.append(el("h3", "text-heading-h3", data.keep.title), el("span", "", usd(options.keep)));
  keep.append(line, el("p", "pui-pocket-keep__note", data.keep.note));
  panel.node.querySelector(".pui-goal-summary").append(el("hr", "pui-goal-summary__rule"), keep);
  return finish(setupPage("summary", data, options, panel.node), options);
}
