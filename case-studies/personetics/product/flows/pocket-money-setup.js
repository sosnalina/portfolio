// The Pocket money setup in a phone: decides where each screen leads and keeps what she chose between them.
// data: the "pocket-money-setup" part of a content set. onLeave: Back from the first slide and Cancel. onDone: Done on the last screen.
import { pocketMoneyPlan } from "../screens/pocket-money-plan.js";
import { pocketMoneyIntroScreen } from "../screens/pocket-money-intro.js";
import { pocketMoneyAmountScreen } from "../screens/pocket-money-amount.js";
import { pocketMoneyGrowthScreen } from "../screens/pocket-money-growth.js";
import { pocketMoneySummaryScreen } from "../screens/pocket-money-summary.js";
import { pocketMoneySuccessScreen } from "../screens/pocket-money-success.js";

export function pocketMoneySetupFlow(phone, data, { onLeave, onDone } = {}) {
  const M = window.PersoneticsUI.motion, plan = pocketMoneyPlan(data.plan);
  let keep = plan.recommended, on = data.growth.settings.map(s => s.key), now = null, seen = 0; // seen: the slide she left the introduction from
  const leave = () => { if (!M.busy(phone) && onLeave) onLeave(); };
  const last = data.intro.slides.length - 1;
  // A slide: a swipe goes to its neighbours and, from the last one, on to the setup. Skip goes straight there.
  function intro(i) {
    const page = pocketMoneyIntroScreen(data.intro, { active: i, onBack: () => i ? go("intro", -1, null, i - 1) : leave(), onCancel: leave, onSkip: () => go("amount", 1) });
    M.attachSwipe(page, { container: phone, get: dir => dir > 0 ? (i < last ? intro(i + 1) : screens.amount()) : i ? intro(i - 1) : null, commit: (dir, to) => arrive(to, dir > 0 && i === last ? i : i + dir) });
    return page;
  }
  function arrive(page, i) { now = page; seen = i; if (page.tabIndex === -1) page.focus({ preventScroll: true }); }
  const screens = {
    intro: i => intro(seen = i),
    amount: () => pocketMoneyAmountScreen(data.amount, { plan, value: keep, onBack: () => go("intro", -1, null, seen), onCancel: leave, onNext: v => go("growth", 1, () => { keep = v; }) }),
    growth: () => pocketMoneyGrowthScreen(data.growth, { plan, keep, value: on, onBack: v => go("amount", -1, () => { on = v; }), onCancel: leave, onNext: v => go("summary", 1, () => { on = v; }) }),
    summary: () => pocketMoneySummaryScreen(data.summary, { keep, on, onBack: () => go("growth", -1), onCancel: leave, onNext: () => go("success", 1) }),
    success: () => pocketMoneySuccessScreen(data.success, { onDone: () => { if (!M.busy(phone) && onDone) onDone(); } })
  };
  // The approved Pocket money move: motion.slide, with the keyboard overlapping it
  function go(name, dir, save, arg) {
    if (M.busy(phone)) return;
    if (save) save();
    const from = now; now = screens[name](arg);
    const here = phone.contains(document.activeElement);
    M.slide(phone, from, now, dir).then(() => { if (here && now.tabIndex === -1) now.focus({ preventScroll: true }); });
  }
  return { open: () => (now = screens.intro(0)) };
}
