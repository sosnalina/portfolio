// Shared state and navigation for the Spending watch screens. One state for the whole board: each category's
// watched flag and amount, which category each Category page phone shows, and the Manage your spending draft.
// Screens read it and call the actions below; the host (artboard, later the section 06 shell) re-renders on change.

var LIB = "/case-studies/personetics/ui-library/";
var HERE = "/case-studies/personetics/screens/";

export var state = { data: null, cats: null, view: {}, manage: null };

var host = { render: function () {}, focus: function () {}, toast: function () {} };
export function connect(h) { Object.assign(host, h); }

// Resolve /_blob/<id> to ui-library/assets/<group>/<name>, the same lookup as ui-library-preview.html.
function resolveBlobs(text, ds) {
  return text.replace(/\/_blob\/([A-Za-z0-9_-]+)/g, function (m, id) {
    var groups = ds.assetGroups;
    for (var g in groups) {
      for (var f in groups[g].files) {
        if (groups[g].files[f].blob === id) return LIB + "assets/" + g + "/" + f;
      }
    }
    return m;
  });
}

export function load() {
  return Promise.all([
    fetch(HERE + "data.json").then(function (r) { return r.text(); }),
    fetch(LIB + "design-system.json").then(function (r) { return r.json(); }),
  ]).then(function (res) {
    var data = JSON.parse(resolveBlobs(res[0], res[1]));
    state.data = data;
    state.cats = JSON.parse(JSON.stringify(data.categories));
    // Phone 2 starts on Transportation (not set), phone 3 on Groceries (set); Manage on Transportation, from phone 2.
    state.view = { 2: "Transportation", 3: "Groceries" };
    resetManage("Transportation", 2);
    return state;
  });
}

// ---- helpers shared by the screens ----

export function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
}

export function money(n, cents) {
  return state.data.currency + Number(n).toLocaleString("en-US", cents
    ? { minimumFractionDigits: 2, maximumFractionDigits: 2 }
    : { maximumFractionDigits: 0 });
}

export function chartMonths(category) {
  var c = state.cats[category];
  return state.data.months.map(function (m, i) { return { month: m, value: c.months[i] }; });
}

// Page spacing (pre-flight answer 11): the content is one vertical stack, groups space-group-large apart.
// fill: the stack takes the height the page leaves (a page that doesn't scroll, e.g. the Budget setup card).
export function stack(children, fill) {
  var s = document.createElement("div");
  s.style.cssText = "display:flex; flex-direction:column; gap:var(--space-group-large); " +
    (fill ? "flex:1 1 auto; min-height:0" : "flex:none");
  children.forEach(function (c) { s.appendChild(c); });
  return s;
}

// Removes the logo element TransactionRow returns (pre-flight answer 4: no logo-off prop yet).
export function dropLogos(table) {
  table.querySelectorAll(".pui-transaction-row__logo").forEach(function (l) { l.remove(); });
  return table;
}

// ---- Manage your spending draft ----

// Slider usual (fix round 9): halfway between Avg. highest and Avg. lowest, rounded to the slider step. Computed, not stored.
export function usual(category) {
  var c = state.cats[category];
  var step = state.data.manage.step;
  return Math.round(((c.highest + c.lowest) / 2) / step) * step;
}

// Slider range (Amount slider README, Range ends): each red end is 15% of the track, the band between the lines the other 70%.
// The two ends round outward to the step, so the knob reaches both and every amount is on the step.
export function sliderRange(category) {
  var c = state.cats[category];
  var step = state.data.manage.step;
  var track = (c.highest - c.lowest) / 0.7;
  return {
    min: Math.floor((c.lowest - 0.15 * track) / step) * step,
    max: Math.ceil((c.highest + 0.15 * track) / step) * step,
  };
}

function resetManage(category, origin) {
  var c = state.cats[category];
  // Slider start (answer 15): a not-watched category at its usual (halfway between highest and lowest), a watched one at its saved amount.
  state.manage = { category: category, origin: origin, amount: c.watched ? c.planned : usual(category), notify: true, dragging: false };
}

// ---- navigation ----

export var actions = {
  // A watched category opens phone 3, a not-watched one phone 2, switched to that category.
  openCategory: function (category) {
    var phone = state.cats[category].watched ? 3 : 2;
    state.view[phone] = category;
    host.render([phone]);
    host.focus(phone);
  },
  back: function () { host.focus(1); },
  openManage: function (category, origin) {
    resetManage(category, origin);
    host.render([4]);
    host.focus(4);
  },
  // Cancel: back to the phone it came from, nothing saved.
  cancelManage: function () {
    var m = state.manage;
    resetManage(m.category, m.origin);
    host.render([4]);
    host.focus(m.origin);
  },
  // While dragging the screens update in place (Fix round 3); the page re-renders only on release.
  drag: function (amount, dragging) {
    state.manage.amount = amount;
    state.manage.dragging = dragging;
    if (!dragging) host.render([4]);
  },
  setNotify: function (on) { state.manage.notify = on; },
  // "Set at…": save, mark watched, phone 3 on that category, toast there.
  save: function () {
    var m = state.manage;
    var c = state.cats[m.category];
    c.watched = true;
    c.planned = m.amount;
    c.spent = 0;
    c.freedUp = 0;
    delete c.meta;
    state.view[3] = m.category;
    resetManage(m.category, m.origin);
    host.render([1, 2, 3, 4]);
    host.focus(3);
    host.toast(3, fill(state.data.toast.text, { category: m.category }));
  },
};
