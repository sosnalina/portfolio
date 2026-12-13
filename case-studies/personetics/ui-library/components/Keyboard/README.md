# Keyboard

The iOS numeric keyboard under a field that takes an amount.

- Device artwork, not our design: Apple iOS kit `NumericKeyboard`, copied as drawn and **not tokenized**. Raw colours and sizes inside it are correct.
- 428 × 290: the kit draws it 390 wide; stretched to the screen's 428 (keys widen, as in Figma). The kit's background blur is left out (the background is opaque).
- **Keys (8 Dec):** with `onKey`, transparent buttons sit over the drawn keys 0–9 and delete, and report `"0"`–`"9"` or `"del"`; a tap darkens the key slightly (8% black). The keyboard only reports the key: the page applies it to the amount. The blank key does nothing. Without `onKey` it is a static picture, hidden from screen readers.
- Used in: Setup step (keyboard on).
- Figma: `NumericKeyboard` (System section).
