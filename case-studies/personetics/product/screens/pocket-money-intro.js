// Pocket money, before the setup: three slides on what it is. Figma 483:3487, 483:3538, 483:3589. The library's Intro slide.
// data: the "intro" set. options: { interactive, active, onBack(), onCancel(), onSkip() }. The host attaches the swipe.
import { ui, finish } from "./parts.js";

export function pocketMoneyIntroScreen(data, options = {}) {
  const active = options.active || 0;
  const page = ui().IntroSlide({ ...data.slides[active], title: data.title, skipLabel: data.skip, count: data.slides.length, active, onBack: options.onBack, onCancel: options.onCancel, onSkip: options.onSkip });
  page.querySelector(".pui-page-header__cancel").textContent = data.cancel;
  return finish(page, options);
}
