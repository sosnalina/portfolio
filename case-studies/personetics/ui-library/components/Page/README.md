# Page

The phone screen every mock is built on: 428 × 926, corners `radius-screen`. Status bar on top, Page header, the content, and one choice at the bottom.

The page is one vertical stack: every part, header and content groups alike, `space-group-large` apart; padding `space-group-large` on the sides and bottom, 0 on top (Hadar, 4 Dec; Figma `Page` auto layout).

| Part | Style | Spacing |
|---|---|---|
| Screen | `color-surface-item`, corners `radius-screen` (35), clips its content | |
| Status bar | Status bar | |
| Page header | Page header (back, Cancel, title as its own options) | padding `space-group-large` on all sides |
| Content | the page's element (fills the height) | header → content `space-group-large` |
| Bottom | one of the options below | content → button, button → keyboard `space-group-large` |

| Bottom | When | What |
|---|---|---|
| `none` | nothing at the bottom (insight) | – |
| `button` | the page doesn't scroll (Budget setup) | Button in the layout, pinned to the bottom |
| `buttonKeyboard` | the step takes typing (Setup step 1) | Button, and the Keyboard under it |
| `floating` | the page scrolls (Category page) | Button / Floating over the bottom; content scrolls behind it |
| `nav` | a scrolling dashboard (Spending watch) | Nav over the bottom; content scrolls behind it |

- Nav and the floating button never appear together (Hadar, 2 Dec).
- On `floating` and `nav` pages the content keeps its natural height, so the whole content and the bottom clearance scroll (6 Dec; a shrinking content box had stopped the dashboard and the Category page, set, from scrolling).
- **The end of the scroll** (Hadar, 30 Dec): on a `floating` page the last row stops above the button at the same distance the rows keep from each other, `space-group-small`. A page whose rows are farther apart sets `--page-list-gap` to its own gap.
- The keyboard is static.
- Templates built on it: Intro slide, Setup step.
- **Edit mode** (7 Dec): `editable: true` makes one page with a view mode and an edit mode (Category page ↔ Manage your spending, library README). Use `bottom: "floating"` and put an `EditSwap({view, edit})` as the content's last part. In edit mode (`pui-page--editing`) the page stops scrolling, the content fills the height down to the button, and the button stays where `bottom: "button"` puts it. `editing: true` starts in edit mode. The static Manage your spending page (`bottom: "button"`) looks the same.
- Figma: `Page` 523:3719 (Bottom). Content is the frame to convert to a Slot.

## Behaviour (Hadar, 6 Dec)

**Built into the library (7 Dec):** `PersoneticsUI.motion`: `anim`, `push` / `pop` (drill-down; `container` = the phone box that holds the pages, position relative, clips), `hideOnScroll(page)`, `enterEdit` / `exitEdit` (the edit swap, library README). Port mapping: the Page header now sits over the body, outside the scroll, so the content scrolls under it; the body's top padding keeps the static layout. During a drill-down the status bar belongs to the phone (29 Dec): one still copy sits over both pages and their own are hidden, and the moving pages drop their round corners. No scroll bar shows (29 Dec). The header hides by its own height (`translateY(-100%)`; the reference's 66 is its grey-box height). The Nav moves its own height plus its 47px shadow, so it leaves the screen fully. Raw values from the reference (the pushed page's shadow, the black dim) are component constants in `bundle.css`. The code below stays as the approved reference the port was made from.

Approved reference: artifact "Spending watch transitions", https://claude.ai/artifact/6dFLBkFjPtssasoAvhSaWg, version `1796553862-7a01`, proposal B (Hadar, 6 Dec; A rejected). The code below is pasted verbatim from it. **Port it, don't re-derive it; where prose and code disagree, the code wins.**

UI motion (user-triggered), 300ms ceiling. Curves: ease-out `cubic-bezier(0.23, 1, 0.32, 1)` for entering and leaving; ease-in-out `cubic-bezier(0.77, 0, 0.175, 1)` for moving on screen. Reduced motion: transforms dropped, fades kept (`anim()` does this).

Port notes: `slow` / `--slow` is the prototype's slow-motion switch: port at 1. Class names (`.page`, `.header`, `.nav`, `.scroller`, …) are the grey-box prototype's: map them to this library's elements.

**The shared helper.** Every motion runs through `anim()`: Web Animations, then the end state is written to style.

```js
const EO='cubic-bezier(0.23, 1, 0.32, 1)', EIO='cubic-bezier(0.77, 0, 0.175, 1)';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let slow=1;

// Every motion runs through this: Web Animations, then the end state is written to style.
function anim(el,kf,dur,ease=EO,delay=0){
  if(reduced) kf=kf.map(f=>{const o={...f};delete o.transform;return o;});
  const a=el.animate(kf,{duration:dur*slow,delay:delay*slow,easing:ease,fill:'both'});
  return a.finished.then(()=>{const l={...kf[kf.length-1]};delete l.offset;Object.assign(el.style,l);a.cancel();});
}
```

**Drill-down** (a row → its Category page). The new page slides in, `translateX` 100% → 0; the previous page moves 0 → −30% under a black dim, 0 → 10%. 300ms, ease-out. Back is the exact reverse. The new page has a soft left shadow.

```js
  // iOS drill-down: new page in from the right, previous moves 30% left and dims.
  async function push(p){
    if(busy)return;busy=true;
    const old=stack[stack.length-1];
    p.el.classList.add('pushed');phone.appendChild(p.el);stack.push(p);
    const inKf=reduced?[{opacity:0},{opacity:1}]:[{transform:'translateX(100%)'},{transform:'translateX(0)'}];
    await Promise.all([
      anim(p.el,inKf,300),
      anim(old.el,[{transform:'translateX(0)'},{transform:'translateX(-30%)'}],300),
      anim(old.dim,[{opacity:0},{opacity:.1}],300)
    ]);
    busy=false;
  }
  async function pop(){
    if(busy||stack.length<2)return;busy=true;
    const top=stack.pop(),prev=stack[stack.length-1];
    const outKf=reduced?[{opacity:1},{opacity:0}]:[{transform:'translateX(0)'},{transform:'translateX(100%)'}];
    await Promise.all([
      anim(top.el,outKf,300),
      anim(prev.el,[{transform:'translateX(-30%)'},{transform:'translateX(0)'}],300),
      anim(prev.dim,[{opacity:.1},{opacity:0}],300)
    ]);
    top.el.remove();busy=false;
  }
```

```css
.page.pushed{box-shadow:-12px 0 32px rgba(0,0,0,.08)}
.dim{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:45}
```

**Scroll, on every scrolling page** (Facebook's behaviour). The Page header and the Nav hide together on scroll down, return on scroll up, and stay until the next scroll down: nothing hides on a pause. 250ms, ease-out. A 12px direction threshold; always shown within 8px of the top; the bounce at the bottom is ignored. The header slides up 66px behind the Status bar; the content scrolls under it. Button / Floating never hides.
Port note: the Nav's `translateY(110px)` is the grey-box nav's. The real Nav moves until it is fully off the screen, its shadow included.

```js
  // Facebook-style: hide on scroll down, show on scroll up. Header and nav move together.
  function hideOnScroll(p){
    let last=0,acc=0;
    const show=()=>p.el.classList.remove('chrome-hidden'),hide=()=>p.el.classList.add('chrome-hidden');
    p.scroller.addEventListener('scroll',()=>{
      const s=p.scroller,st=s.scrollTop,d=st-last;last=st;
      if(p.locked)return;
      if(st<=8){acc=0;show();return;}
      if(st+s.clientHeight>=s.scrollHeight-1)return;
      if(Math.sign(d)!==Math.sign(acc))acc=0;
      acc+=d;
      if(acc>12)hide();else if(acc<-12)show();
    },{passive:true});
  }
```

```css
.header{position:absolute;top:48px;left:0;right:0;height:66px;padding:24px 24px 0;background:#fff;z-index:30;display:flex;align-items:center;transition:transform calc(250ms*var(--slow)) var(--eo)}
.chrome-hidden .header{transform:translateY(-66px)}
.nav{position:absolute;left:16px;right:16px;bottom:22px;height:66px;border-radius:24px;background:#fff;box-shadow:0 4px 24px rgba(0,0,0,.12);z-index:30;display:flex;align-items:center;justify-content:space-around;padding:0 18px;transition:transform calc(250ms*var(--slow)) var(--eo)}
.chrome-hidden .nav{transform:translateY(110px)}
```

```css
@media (prefers-reduced-motion:reduce){
  .header,.nav{transition:opacity calc(200ms*var(--slow)) linear}
  .chrome-hidden .header,.chrome-hidden .nav{transform:none;opacity:0}
  .title{transition:none}
}
```

**A scrolled page switching to a non-scrolling mode** (Category page → edit). The scroll resets to 0 and the content glides from its offset to 0, 300ms ease-in-out, together with the swap; the header shows. Lines from `enter()` (the whole function: README, "Screens and flows"):

```js
      p.el.classList.remove('chrome-hidden');p.header.classList.add('editing');
      const s=p.scroller.scrollTop;p.scroller.classList.add('locked');p.scroller.scrollTop=0;
      // Edit doesn't scroll: if scrolled, the content glides back to the top with the swap.
      if(s>0)jobs.push(anim(p.content,[{transform:`translateY(${-s}px)`},{transform:'translateY(0)'}],300,EIO));
```

