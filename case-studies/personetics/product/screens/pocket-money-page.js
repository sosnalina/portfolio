// The page the three setup steps share: header, headline, a line under it, the step's own content and the button.
import { ui, el, stack } from "./parts.js";

export function setupPage(name, data, { onBack, onCancel, onNext }, content) {
  const title = stack("pui-pocket-step__title", [el("h1", "text-heading-h1", data.headline), el("p", "text-body", data.body)]);
  const page = ui().Page({ title: data.title, cancel: true, bottom: "button", onBack, onCancel, button: { label: data.button, onClick: onNext }, content: stack("pui-pocket-step", [title, content]) });
  page.classList.add("pui-goal-setup", "pui-pocket-setup", "pui-pocket-setup--" + name);
  page._pui.header.querySelector(".pui-page-header__cancel").textContent = data.cancel;
  return page;
}
