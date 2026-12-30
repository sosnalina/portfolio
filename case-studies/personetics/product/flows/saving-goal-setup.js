// The Saving goal setup in a phone: decides where each screen leads.
// data: the "saving-goal-setup" part of a content set. onLeave: Back from the first step and Cancel. onDone(goal): Done on the last
// screen, with what she chose: { fund, amount, date, monthly }, as text.
import { savingGoalSetupScreen } from "../screens/saving-goal-setup.js";
import { savingGoalReviewScreen } from "../screens/saving-goal-review.js";
import { savingGoalSuccessScreen } from "../screens/saving-goal-success.js";

export function savingGoalSetupFlow(phone, data, { onLeave, onDone } = {}) {
  const M = window.PersoneticsUI.motion;
  const free = run => () => { if (!M.busy(phone) && run) run(); }; // nothing answers while screens move
  const leave = free(onLeave);
  function open() {
    const setup = savingGoalSetupScreen(data.setup, { onClose: leave, onReview: goal => {
      const review = savingGoalReviewScreen(data.review, { goal, onCancel: leave, onBack: free(() => M.slide(phone, review, setup, -1)),
        onNext: free(() => M.slide(phone, review, savingGoalSuccessScreen(data.success, { goal, onDone: free(() => onDone && onDone(goal)) }), 1)) });
      return M.slide(phone, setup, review, 1);
    } });
    return setup;
  }
  return { open };
}
