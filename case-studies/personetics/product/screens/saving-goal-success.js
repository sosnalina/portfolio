// Saving goal is on: a picture, a headline with the goal's name, Done. Figma 819:5633.
// data: a "success" set. options: { interactive, goal: { fund, monthly }, onDone }.
import { ui, el, stack, finish } from "./parts.js";
import { fill } from "./goal-plan.js";

export function savingGoalSuccessScreen(data, options = {}) {
  const goal = options.goal;
  const picture = el("div", "pui-goal-done__picture", data.image);
  const text = stack("pui-goal-done__text", [el("h1", "text-heading-h1", fill(data.headline, goal)), el("p", "text-body", fill(data.body, goal))]);
  const page = ui().Page({ title: data.title, back: false, bottom: "button", button: { label: data.button, onClick: options.onDone }, content: stack("pui-goal-done", [picture, text]) });
  page.classList.add("pui-goal-setup");
  return finish(page, options);
}
