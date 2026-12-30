# Button

A full-width button with a one-line label, in two styles. For pages that do not scroll: it sits inside the layout like any other block (Hadar, 26 Nov). On pages that scroll, use Button / Floating.

| Style | Look |
|---|---|
| Filled (default) | `color-accent` box, label `color-surface-item`. The page's main action |
| Outline | `color-surface-item` box, 2px `color-accent` border inside, label `color-accent`. A second action, on a page that already has its own (e.g. Update a set budget) (30 Nov) |

| Part | Look |
|---|---|
| Box | 70 tall, fills its container's width (396 in the Figma master); radius 23 (raw: no radius token matches) |
| Padding | Sides `space-group-large` (24, Hadar 26 Nov); top and bottom 0; label centred both ways |
| Label | `text-button-label`, centred, one line. Never cut or wrapped: copy over the content guide's max (29) doesn't fit and gets shortened (Hadar, 26 Nov) |

- **Disabled (Hadar, 29 Dec; was 50% opacity):** box `color-surface-Rusted`, label `color-text-muted`, not clickable; the colours change in 120ms. `Button({disabled: true})`, or `button.disabled` to change it in place. Used when the step can't go on (Pocket money setup: an empty amount, or one over the ceiling), and from the tap on "Set at…" until the page has moved (Toast README).
- Figma: `Button` 442:2754 (Style; Label text property).

## Behaviour (Hadar, 6 Dec)

**Built into the library (7 Dec):** `motion.setButton(button, filled, label, instant)`. Button now has two layers, `.pui-button__fill` (accent; 1 filled, 0 outline) over the outline's white box and border, and `.pui-button__label` on top, centred, so two labels can crossfade in place. Same look as before. `instant: true` changes the label with no motion (e.g. "Set at $[amount]/month" following the slider). The code below stays as the approved reference the port was made from.

Approved reference: artifact "Spending watch transitions", https://claude.ai/artifact/6dFLBkFjPtssasoAvhSaWg, version `1796553862-7a01`, proposal B (Hadar, 6 Dec; A rejected). The code below is pasted verbatim from it. **Port it, don't re-derive it; where prose and code disagree, the code wins.**

- **Outline ↔ Filled:** the fill's opacity, 200ms ease-in-out; the label crossfades, the old one out in 120ms, the new one in over 160ms after 80ms.
- **The button doesn't move:** Button / Floating on the Category page sits exactly where the Button sits in edit mode (Button / Floating README, Padding).
- Port notes: `slow` is the prototype's slow-motion switch: port at 1. In `setBtn()`, `#fff` → `color-surface-item` and `--ink` → `color-accent`.

```js
// Button: outline <-> filled, label crossfades. 200ms, morph curve.
function setBtn(btn,filled,text,instant){
  const fill=btn.querySelector('.fill'), old=btn.querySelector('.lbl:not(.out)');
  const color=filled?'#fff':'var(--ink)';
  if(instant){fill.style.opacity=filled?1:0;old.textContent=text;old.style.color=color;return Promise.resolve();}
  const from=+getComputedStyle(fill).opacity;
  const nl=h('div','lbl');nl.textContent=text;nl.style.color=color;nl.style.opacity=0;btn.appendChild(nl);
  old.classList.add('out');
  return Promise.all([
    anim(fill,[{opacity:from},{opacity:filled?1:0}],200,EIO),
    anim(old,[{opacity:1},{opacity:0}],120),
    anim(nl,[{opacity:0},{opacity:1}],160,EO,80)
  ]).then(()=>old.remove());
}
```

