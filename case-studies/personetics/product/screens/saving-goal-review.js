// Saving goal, the review: a page of its own after the setup, built like Pocket money's summary, so it is clear that nothing has started yet.
// data: the "review" set. options: { interactive, goal: { fund, amount, date, monthly } (as text), onBack(), onCancel(), onNext() }.
import { ui, el, stack, finish } from "./parts.js";
import { summaryPanel } from "./goal-panels.js";

export function savingGoalReviewScreen(data, options = {}) {
  const title = stack("pui-goal-review__title", [el("h1", "text-heading-h1", data.headline), el("p", "text-body", data.body)]);
  const page = ui().Page({ title: data.title, cancel: true, bottom: "button", onBack: options.onBack, onCancel: options.onCancel,
    button: { label: data.button, onClick: options.onNext }, content: stack("pui-goal-review__content", [title, summaryPanel(data, options.goal).node]) });
  page.classList.add("pui-goal-setup", "pui-goal-review");
  page._pui.header.querySelector(".pui-page-header__cancel").textContent = data.cancel;
  return finish(page, options);
}
