/* @ds-bundle: {"format":4,"namespace":"PersoneticsUI","components":[{"name":"StatusBar"},{"name":"PageHeader"},{"name":"BackButton"},{"name":"Pager"},{"name":"Nav"},{"name":"Button"},{"name":"ButtonFloating"},{"name":"IconButton"},{"name":"ProgressBar"},{"name":"Toggle"},{"name":"Bar"},{"name":"BarCompare"},{"name":"MiniBarChart"},{"name":"DataBlock"},{"name":"DataBlocks"},{"name":"TeaserImage"},{"name":"ChartMonth"},{"name":"TeaserText"},{"name":"InboxTeaser"},{"name":"DashboardTeaser"},{"name":"DashboardInsightsBox"},{"name":"PushNotification"},{"name":"LockScreen"},{"name":"TrackerCard"},{"name":"LookAheadCalendarDay"},{"name":"LookAheadVisual"},{"name":"BalanceMonitorVisual"},{"name":"TrackerInsightBox"},{"name":"CategoryRow"},{"name":"CategoryList"},{"name":"CategoryTag"},{"name":"SpendingChart"},{"name":"AmountSlider"},{"name":"BudgetSetupCard"},{"name":"Page"},{"name":"AmountInput"},{"name":"SettingRow"},{"name":"SettingList"},{"name":"Keyboard"},{"name":"IntroSlide"},{"name":"SetupStep"},{"name":"Toast"},{"name":"HeroBlock"},{"name":"AccountTile"},{"name":"AccountSelector"},{"name":"TransactionRow"},{"name":"TransactionTable"},{"name":"MonthTab"},{"name":"MonthPicker"},{"name":"BarChart"}]} */
(function () {
  "use strict";
  // Plain DOM builders (the portfolio is vanilla JS). Each returns an HTMLElement.
  function el(tag, className, text) {
    var n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }

  function TransactionRow(props) {
    var p = props || {};
    var row = el("div", "pui-transaction-row");
    // No logo yet: an empty square holds the place, so the row keeps its shape.
    var logo = el(p.logoSrc ? "img" : "div", "pui-transaction-row__logo");
    if (p.logoSrc) { logo.src = p.logoSrc; logo.alt = p.logoAlt || ""; }
    var details = el("div", "pui-transaction-row__details");
    // Date on by default; off for month summaries (category page: month · how it compared · total). Figma: Date boolean.
    if (p.showDate !== false) details.appendChild(el("p", "pui-transaction-row__date text-item-meta", p.date));
    var identity = el("div", "pui-transaction-row__identity");
    identity.appendChild(el("p", "pui-transaction-row__merchant text-item-title", p.merchant));
    identity.appendChild(el("p", "pui-transaction-row__account text-item-meta", p.account));
    details.appendChild(identity);
    row.appendChild(logo);
    row.appendChild(details);
    row.appendChild(el("p", "pui-transaction-row__amount text-item-amount-large", p.amount));
    return row;
  }

  function TransactionTable(props) {
    var p = props || {};
    var table = el("section", "pui-transaction-table");
    table.appendChild(el("h3", "pui-transaction-table__title text-heading-h3", p.title));
    (p.rows || []).forEach(function (r) { table.appendChild(TransactionRow(r)); });
    return table;
  }

  function AccountTile(props) {
    var p = props || {};
    var tile = el("div", "pui-account-tile");
    var identity = el("div", "pui-account-tile__identity");
    var visual = el(p.visualSrc ? "img" : "div", "pui-account-tile__visual");
    if (p.visualSrc) { visual.src = p.visualSrc; visual.alt = p.visualAlt || ""; }
    var names = el("div", "pui-account-tile__names");
    names.appendChild(el("p", "pui-account-tile__name text-item-title-large", p.name));
    names.appendChild(el("p", "pui-account-tile__number text-item-meta", p.number));
    identity.appendChild(visual);
    identity.appendChild(names);
    var aggregate = el("div", "pui-account-tile__aggregate");
    aggregate.appendChild(el("p", "pui-account-tile__label text-item-meta", p.aggregateLabel));
    aggregate.appendChild(el("p", "pui-account-tile__amount text-item-amount-large", p.aggregateAmount));
    tile.appendChild(identity);
    tile.appendChild(aggregate);
    return tile;
  }

  function Pager(props) {
    var p = props || {};
    var pager = el("div", "pui-pager");
    pager.setAttribute("aria-hidden", "true");
    for (var i = 0; i < (p.count || 0); i++) {
      pager.appendChild(el("span", "pui-pager__page" + (i === (p.active || 0) ? " pui-pager__page--active" : "")));
    }
    return pager;
  }

  // Shows the active account's tile; a pager follows only when there is more than one account.
  function AccountSelector(props) {
    var p = props || {};
    var accounts = p.accounts || [];
    var active = p.active || 0;
    var selector = el("div", "pui-account-selector");
    if (accounts[active]) selector.appendChild(AccountTile(accounts[active]));
    if (accounts.length > 1) selector.appendChild(Pager({ count: accounts.length, active: active }));
    return selector;
  }

  // One figure with its label; icon above it when `icon` is true (default true, as in Figma).
  function DataBlock(props) {
    var p = props || {};
    var block = el("div", "pui-data-block");
    if (p.icon !== false) {
      var icon = el(p.iconSrc ? "img" : "div", "pui-data-block__icon");
      if (p.iconSrc) { icon.src = p.iconSrc; icon.alt = p.iconAlt || ""; }
      block.appendChild(icon);
    }
    var text = el("div", "pui-data-block__text");
    text.appendChild(el("p", "pui-data-block__amount text-item-amount-small" + (p.amountColor === "red" ? " pui-data-block__amount--red" : p.amountColor === "black" ? " pui-data-block__amount--black" : ""), p.amount));
    text.appendChild(el("p", "pui-data-block__label text-item-meta", p.label));
    block.appendChild(text);
    return block;
  }

  // 1, 2 or 3 Data blocks side by side, equal widths, a vertical line between each. `icon` applies to all.
  function DataBlocks(props) {
    var p = props || {};
    var row = el("div", "pui-data-blocks");
    (p.blocks || []).slice(0, 3).forEach(function (b, i) {
      if (i > 0) row.appendChild(el("span", "pui-data-blocks__line"));
      var o = {}; for (var k in b) o[k] = b[k];
      if (p.icon === false) o.icon = false;
      row.appendChild(DataBlock(o));
    });
    return row;
  }

  // The insight's top: H1 headline, with optional body text below.
  function HeroBlock(props) {
    var p = props || {};
    var hero = el("header", "pui-hero-block");
    hero.appendChild(el("h1", "pui-hero-block__headline text-heading-h1", p.headline));
    if (p.body) hero.appendChild(el("p", "pui-hero-block__body text-body", p.body));
    return hero;
  }

  // Shape exported from Figma (Back button); colours come from bundle.css.
  var BACK_SVG = '<svg viewBox="0 0 27 27" aria-hidden="true" focusable="false">' +
    '<path class="pui-back-button__bg" fill-rule="evenodd" clip-rule="evenodd" d="M20.6734 0.493479C23.6114 0.881492 25.8661 3.1362 26.2541 6.07416C26.5208 8.09392 26.7476 10.6205 26.7476 13.3738C26.7476 16.127 26.5208 18.6536 26.2541 20.6735C25.8661 23.6114 23.6114 25.8661 20.6734 26.2541C18.6536 26.5209 16.1271 26.7476 13.3738 26.7476C10.6205 26.7476 8.09395 26.5209 6.0741 26.2541C3.13615 25.8661 0.881468 23.6114 0.493494 20.6735C0.226686 18.6536 0 16.127 0 13.3738C0 10.6205 0.226686 8.09392 0.493494 6.07416C0.881468 3.1362 3.13615 0.881492 6.0741 0.493479C8.09395 0.226726 10.6205 0 13.3738 0C16.1271 0 18.6536 0.226726 20.6734 0.493479Z"/>' +
    // The chevron asset, flipped to point left (Figma: chevron 429:2406 inside Back button).
    '<path class="pui-back-button__chevron" transform="translate(16.75 8.25) scale(-1 1)" d="M2 8.75L6 4.62097L2 0.75" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    "</svg>";

  function BackButton(props) {
    var p = props || {};
    var btn = el("button", "pui-back-button");
    btn.type = "button";
    btn.setAttribute("aria-label", p.label || "Back");
    btn.innerHTML = BACK_SVG;
    if (typeof p.onClick === "function") btn.addEventListener("click", p.onClick);
    return btn;
  }

  // Top of a page: back button and the page title (an insight's header, "Insights" on the inbox).
  function PageHeader(props) {
    var p = props || {};
    // editable (7 Dec): a page with a view mode and an edit mode (Category page ↔ Manage your spending). Back and
    // cancel are both in the DOM; the --editing class shows cancel instead of back (Behaviour, Back → Cancel).
    var editable = !!p.editable;
    var header = el("div", "pui-page-header" + (editable ? " pui-page-header--editable" : "") + (editable && p.editing ? " pui-page-header--editing" : ""));
    // Back button on by default (insight, inbox); off on a top-level page (the main dashboard).
    if (editable || p.back !== false) header.appendChild(BackButton({ onClick: p.onBack }));
    header.appendChild(el("p", "pui-page-header__title text-heading-insight-header", p.title));
    // Cancel off by default; on in flows that can be left (Pocket money intro and setup). Figma: Cancel boolean.
    if (editable || p.cancel) {
      var cancel = el("button", "pui-page-header__cancel text-button-label", p.cancelLabel != null ? p.cancelLabel : "cancel");
      cancel.type = "button";
      if (typeof p.onCancel === "function") cancel.addEventListener("click", p.onCancel);
      header.appendChild(cancel);
    }
    return header;
  }

  function MonthTab(props) {
    var p = props || {};
    var tab = el("button", "pui-month-tab" + (p.active ? " pui-month-tab--active" : ""));
    tab.type = "button";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", p.active ? "true" : "false");
    tab.appendChild(el("span", "pui-month-tab__label text-item-meta", p.month));
    if (typeof p.onSelect === "function") tab.addEventListener("click", p.onSelect);
    return tab;
  }

  // 2 to 6 months sharing the width; one is active.
  function MonthPicker(props) {
    var p = props || {};
    var months = (p.months || []).slice(0, 6);
    var picker = el("div", "pui-month-picker");
    picker.setAttribute("role", "tablist");
    months.forEach(function (m, i) {
      picker.appendChild(MonthTab({
        month: m, active: i === (p.active || 0),
        onSelect: typeof p.onChange === "function" ? function () { p.onChange(i); } : null
      }));
    });
    return picker;
  }

  // One bar; height in px is the data value.
  function Bar(props) {
    var p = props || {};
    var bar = el("span", "pui-bar" + (p.style === "primary" ? " pui-bar--primary" : ""));
    bar.style.height = (p.height || 0) + "px";
    if (p.label) { bar.setAttribute("role", "img"); bar.setAttribute("aria-label", p.label); }
    return bar;
  }

  // Single: one bar per month, the active month primary. Double: an In (primary) / Out (secondary) pair per month.
  // The chart's height follows its tallest bar; the picker below always shows the same months.
  function BarChart(props) {
    var p = props || {};
    var data = (p.data || []).slice(0, 6);
    var active = p.active || 0;
    var chart = el("div", "pui-bar-chart");
    var cols = el("div", "pui-bar-chart__columns");
    data.forEach(function (d, i) {
      if (p.type === "double") {
        var pair = el("div", "pui-bar-chart__pair");
        pair.appendChild(Bar({ style: "primary", height: d.in, label: d.month + " in" }));
        pair.appendChild(Bar({ style: "secondary", height: d.out, label: d.month + " out" }));
        cols.appendChild(pair);
      } else {
        cols.appendChild(Bar({ style: i === active ? "primary" : "secondary", height: d.value, label: d.month }));
      }
    });
    // Data blocks for the selected month belong to the chart: above the bars, 40 apart, inside the chart's padding.
    if (p.dataBlocks && p.dataBlocks.blocks && p.dataBlocks.blocks.length) chart.appendChild(DataBlocks(p.dataBlocks));
    var unit = el("div", "pui-bar-chart__chart");
    unit.appendChild(cols);
    unit.appendChild(MonthPicker({ months: data.map(function (d) { return d.month; }), active: active, onChange: p.onChange }));
    chart.appendChild(unit);
    return chart;
  }


  // Text part of every teaser: date, header (1 line), body (up to 3 lines).
  function TeaserText(props) {
    var p = props || {};
    var text = el("div", "pui-teaser-text");
    text.appendChild(el("p", "pui-teaser-text__date text-item-meta", p.date));
    text.appendChild(el("p", "pui-teaser-text__header text-heading-h3", p.header));
    text.appendChild(el("p", "pui-teaser-text__body text-teaser-body", p.body));
    return text;
  }

  // Two labelled horizontal bars compared; the first is the current value (primary), the second the reference.
  function BarCompare(props) {
    var p = props || {};
    var box = el("div", "pui-bar-compare");
    (p.rows || []).slice(0, 2).forEach(function (r, i) {
      var row = el("div", "pui-bar-compare__row");
      row.appendChild(el("p", "pui-bar-compare__label text-item-meta" + (i === 0 ? " pui-bar-compare__label--current" : ""), r.label));
      var bar = Bar({ style: i === 0 ? "primary" : "secondary", height: 0, label: r.label });
      bar.classList.add("pui-bar-compare__bar");
      bar.style.height = "";
      bar.style.width = (r.value || 0) + "px";
      row.appendChild(bar);
      box.appendChild(row);
    });
    return box;
  }

  // Five months, one bar each with the month under it; the last month is the current one (primary).
  function MiniBarChart(props) {
    var p = props || {};
    var data = (p.data || []).slice(-5);
    var chart = el("div", "pui-mini-bar-chart");
    data.forEach(function (d, i) {
      var current = i === data.length - 1;
      var col = el("div", "pui-mini-bar-chart__month");
      col.appendChild(Bar({ style: current ? "primary" : "secondary", height: d.value, label: d.month }));
      col.appendChild(el("p", "pui-mini-bar-chart__label text-item-meta" + (current ? " pui-mini-bar-chart__label--current" : ""), d.month));
      chart.appendChild(col);
    });
    return chart;
  }

  // Illustration beside the two-column teaser's text: fixed width, height follows the text.
  function TeaserImage(props) {
    var p = props || {};
    var box = el("div", "pui-teaser-image");
    if (p.src) { var img = el("img", "pui-teaser-image__img"); img.src = p.src; img.alt = p.alt || ""; box.appendChild(img); }
    return box;
  }

  // Inbox (feed) teaser card. One column: text, then one visual (Bar compare, Data blocks with max 2, Mini bar chart).
  // Two column: text left, Teaser image right.
  function InboxTeaser(props) {
    var p = props || {};
    var two = p.layout === "two";
    var card = el("article", "pui-inbox-teaser" + (two ? " pui-inbox-teaser--two" : ""));
    var text = TeaserText({ date: p.date, header: p.header, body: p.body });
    if (two) {
      var row = el("div", "pui-inbox-teaser__row");
      row.appendChild(text);
      row.appendChild(TeaserImage({ src: p.imageSrc, alt: p.imageAlt }));
      card.appendChild(row);
    } else {
      card.appendChild(text);
      if (p.visual) card.appendChild(p.visual);
    }
    return card;
  }

  // ---- Dashboard top (8 Dec) ----

  // Dashboard teaser (Figma: Dashboard teaser 613:4089): the V2 teaser on the dashboard. Teaser text and a visual side
  // by side, no card: it sits on the Dashboard insights box. visual: an element for the 117 × 166 area (empty = outline).
  function DashboardTeaser(props) {
    var p = props || {};
    var teaser = el("article", "pui-dashboard-teaser");
    teaser.appendChild(TeaserText({ date: p.date, header: p.header, body: p.body }));
    var visual = el("div", "pui-dashboard-teaser__visual" + (p.visual ? "" : " pui-dashboard-teaser__visual--empty"));
    if (p.visual) visual.appendChild(p.visual);
    teaser.appendChild(visual);
    return teaser;
  }

  // Dashboard insights box (Figma: Dashboard insights box 613:4109): the top of the main dashboard. The grey runs behind
  // the Status bar; then the title, a gallery of Dashboard teasers (one shown at a time) and the Pager (2+ teasers).
  // teasers: DashboardTeaser props, in order; active: the one shown. Static: the swipe comes with the motion round.
  function DashboardInsightsBox(props) {
    var p = props || {};
    var teasers = p.teasers || [];
    var active = Math.max(0, Math.min(p.active || 0, teasers.length - 1));
    var box = el("section", "pui-dashboard-insights-box");
    var status = StatusBar(); status.classList.add("pui-dashboard-insights-box__status");
    box.appendChild(status);
    var inner = el("div", "pui-dashboard-insights-box__inner");
    inner.appendChild(el("h2", "pui-dashboard-insights-box__title text-heading-insight-header", p.title != null ? p.title : "Money Mind"));
    var gallery = el("div", "pui-dashboard-insights-box__gallery");
    teasers.forEach(function (t, i) {
      var d = DashboardTeaser(t);
      if (i !== active) d.hidden = true;
      gallery.appendChild(d);
    });
    inner.appendChild(gallery);
    var pager = null;
    if (teasers.length > 1) { pager = Pager({ count: teasers.length, active: active }); inner.appendChild(pager); }
    box.appendChild(inner);
    // The parts a caller or the motion helpers use: the status bar, the gallery, the pager.
    box._pui = { status: status, gallery: gallery, pager: pager, active: active };
    return box;
  }

  // ---- Push notification (8 Dec) ----

  // iOS lock screen and its notification (Figma: Lock screen 613:4206, Push notification 613:4172, System section).
  // Device artwork, copied as drawn and not tokenized: raw sizes and colours are correct. Text in Inter (Hadar, 8 Dec:
  // SF Pro may not be embedded, Inter everywhere for control). The clock ("Monday, June 3", "9:41", Inter), the island
  // and the home indicator are exported from Figma with the text outlined. The app icon is the PNG
  // from Figma (4x). Only the notification's time and body are copy.
  var PUSH_APP_ICON = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJYAAACWCAYAAAA8AXHiAAAACXBIWXMAACxLAAAsSwGlPZapAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAOdEVYdFNvZnR3YXJlAEZpZ21hnrGWYwAADyBJREFUeAHtnQmQVNUVhv8HCgzrOOyL0KOogCQsJZsbA6KIoqBVaIhRZrRMTKKJxipLjVWOqUrKlFqBaBZjWQNuKTUpQFAUExygQECFgYgKsjT7pswM+zLwck6/1zPNTC+vu1+/e/u981Xder3MTM9M/33uueece64BDTBNs5AuPAbb15B97WB/Sci+Rr+uMSH4i3CKx2rssS3mubD9WNgwjBooxoDHkIhCdCmBJaLRaBCR4B4srCoaa+1rFYmtCh6Sc2HZ1ohFNI3GZIiIVBGmUUljLolsDnJMzoRFgmIxlcISlIhJL8KwRFZOItuGHOC6sOyprgLWdCfoz0zkQGDN4BI85dGYTje3QkSVT5TSCNN79ycafeASrlgs+oXYd2IrJVNefhOm8QxZr5nIkqwsVoyVmg0RlR8I0aiwrVdW72fGFsv2pSppuGY+Ba0I0yjJ1PfKyGKRqErosgYiKj8TolFpr+7TJm1h0Qtx+OATyNQXBEI01tB7Xoo0SUtY9AJPw1qeCsGiIl1xOfaxbEs1E0KQKXO6YnQkLNun+gSCAAxxkndMKSx79ceOuvhUAsMJ7sGpVotJfSw7llEJEZXQAGthTqo4VyrnnYOfElIQGsMhiKeTfUHCqdBeBVRAEBIzhqbEynhPxBWWRNUFh4RhOfNNKlYTTYXlEFEJqQnReDjeE00slm2ttkIQnBF3lRjPYpVDEJzDq8Pyxg+eY7HEWglZEIq1Wo0tVjkEITPKYu80tljVkGCokBk1ZLEuiN6pt1h2ebGISsiUQjunHCF2KpwMQciOeg3VT4WktjAkdiVkB2/vL+YbEWHZ5adr4DNMEzhD4/gJ4NQp+mPJPjejv7hZcyijOb2+QaNlC7rt2uY7rYisDs+z72RU1+wVh48Bn38NfEWBkL0HrfunTpNwUnwfC8s8Cxw6Dpw8bb2hkffS844VFoYtKn758+k/364A6FIEXNwT+EFf4NJeQOtWyHdKaMzSVlhnSRRffAO8+x+garOZWkV5yD4am3YCy9dZ91vQu3HlIAO3XAX062OJLw8ZQmNWdCrk6tASaMJXYeDFd4DNu3yoJoeEugP3TzJwRX9lBjZT5tBUeFtUWFrErw7RFPfGAmDeMhNnzkAg+pMr/KspRmS6zBMiDrxhVwJWQzG7vwOeexNYvyW4VioR7OSX3Wxgyrj8sF4Go8OKsPYI8PB0YNcBEVUyhl9uoPw+4DyFq1qHhHiRpHQKPHESeOrvIionrFpv4tEZZmSFqznFLKwQFMHhgJf+DWzYIaJyytfbgEdfNHH0BHSmj1JhrVgPLFwpokqXjSSuZ1+nBc5Z6EqhstjvCYqEv/URhAz5jD6UM97W9kNZqMxifbxKpsBs4ADy4ioKrv4POqLGeWcTXrkavoymewnnQF+db0ZSXLrBwuoAj9mxH/hmBwQX2LGX0l6L9PuEKvGxNm0HTp8Sc+UWCz4F9nwHnQgpEdbaTRBchAPM85bq9UFlYRXDQ9jp3LkfgsssXQccOwld8D7ccJLCDLUaOpv5zr6D5LdqsnGP88+eC6vuDPIhJZGXLFylz3SoxMcy9Y0Y5zXrNluVtTrgz6rrgFJ9CDh4CFrAwpKdOT6BA88bNYkPisVKAtc9PT4NeP4hA23bIC/YsVcPP0uElYSSocDYoQZ+2Be458b8qDyvPgwtEGEloF1r4IHbGu5PGAUUtYf2HNUglqUk3JAvjBsOtG/TYKVang+UTdTfap3WY1UowopHYTtg8jVNRXTdFcCF3SA4QIQVh0nXAt07NX2cnfl7b9bbarU4H1ogwmpExw7ADcMTi2fUQODiXtCWtgXQAhFWIyaMBDonKX1sRv+xezX2tTpr0uEsP7sDOIHe+4emAD1pStuyi8Yeq2Zp136g5kj8b+nVGbitJLVoBlH4YfAlQNW38Z8vaEWv2xEI9QB6dwGKycIdocT7S/+iVdtx5BTemq8DvhVWqxZsfYyIXzT0MusxjkwfPgrsPGDi6y1AeB+J7Xve00hio1TIrddaYYZUsB9z13ijvmb/QhJkn+6WiPr2pmtXA4Vtmzb1eHcRizx3AUz+Wy/qpYc19a2weCPsGrIow/o1PMZb1XnFV9jOwMCLrMfOcpujo1zLZKJ7R+dvyiCyWBVPGTDPmBSVNyLhiGSweLflOCrerQgRQeuAr32sNz9M/UY2s8XWo5MR6V2VDkX0fR0LU4uKmV2JnDc6GTZAn2ZuvhYWN2r7JqMz2N2Ffbr/foGcM3YotMH3q8KPNSh+m7+Mnfbc/h49O3MYRJ/Vqu+F9cGnloOuitM0/b23FDnnpivJYdbIY/a9sNiveX+ZOqvFbSBrDuf29dnXu3YQtCIQAVLed3dMQXcWXnG+7kF/iqk3AF076hW0DYSweAv6e0u8t1rrKFa2fU9uX7eYgrDXj9AvExCYlM7Cz6x+XF4ybzFyCgeBf3E70LoltCMwwtpJAcq9HjrxdXXAhhxG2fkghLsncKBWz7xlIITVnFIdt9CqqVtHeAav0O4YS+mfFsgJN18F3F6ip6gY/yahbQpomii9CZg8Ov3IerbcerWBLhcAz73hfqshXozw5l9dj03xtcVq3wZ4stSqWDAUfbhHXg78/meG69Zy0efA4381sb8GWuJbYXUmS/HCQ8CIAeqni34hYMYjRuQwALdg7209rTqfetnELoUB4ET4Ulh8Ds3zD3Ipiz4+yAUUxPzjzw1c4/KpReHdwO9eNXFAM8vlK2HxsXHjhgF/eMBA9076ObatyN97YpqBO8ZZCwq32LqLRPuaiSM5LiJMB98Ii9+oqfSG/WaqgbYOivVUcR79x++baOCXt7u7YuSGIBXzLIdeB3wjrIHFHNcx8uE4kMhCYiKtGEcPcteqzqec6NLV0ALfCGsTTQdVG6zGbrrDGQA+Os/tWjF26CsWmJT0hnJ8E8fiTQq/fcVEtyIDl/RC5Jy/y4utOiVDA3eL2wtxqTQf7rlph1XKczIHDX45u/DOIuD+W9X+3b4KkJ4l/2L3AZMGsNg+z4xrwEcMNDCc4kn9enu3PYp35bBFWrkeWPElsK/au0QlJ9xvGmWgVxcow/eRdy4L/miFScO636OztSH1R9db+Ta3+XCFVdi3ZbcZKZtRwSnKU76/3MRPJ6kLDAduwypbs38uNLEtB+UsB8m3eXWeiU071YkqygfLge9roYxA7oTmyoPjp9z/KHP/T12W+8dP8jSsrnI2kMLiXvN1de7/01mwqi1VLAtXqmt2G0hhsaRO5CAswdbqjEYHRHy7Q91GksA2BXH6SWYLVOfQCvGOHJ1ajfPvvW0PlBBYYZ2sS/0131Ps6dnXgCf/Rqu8nam/PjIVanb21LrNan4h34cbEpHMYnFkfDVF8V94C/iu1npjnnyZCwYN3Dgq8fdFpkJNnPcoG7dDCYEVViKLxc1EZi+2tm3FOvgcOZ/+jon1Ww08eAfQMs5/TjdRMfuroYTgWqw4+ww57vPiu3wcbvzpg/2tj1aa2EBW4LG7DfTt2ehnOphevYbbc7MF9jpQGlwfq9FUuIpSL49MTyyqWMLkED/+F5Oi2+fGreo0FBaLSsXRvoG1WNGoNDdje20BJ25NnElDGNxTawZNjZt3GrhngtUK6bBGhXax8DmG7T0+WSOwwlqxnlM7VsVB1cYMV06mVQPFRXbjRxj1+UjdMBUsDAMrLHbGK9535z++fS/wylx9z7huqaBFt3RNDgDtFJRqi7B8TpuCpk12vUCE5XM6dYASRFg+h0uzvcYwjLAIy+e4ufs6HURYPqd/CEpgYWnQsFrIBd07gtJOaorexWL5mCGXAq1bQQmeC4s/Pzrs8/M7zZoDY6+AMjwXFvdYKNCwZ6bfuKgHMKBY3SfYc2FxeqGTJmfq+RbS053XQVkfi2i4wdPOSnwo0mW9IeSQvr2AkQPV+hssLM9rDAeEIOQIdjWmjFGTeI5FyaqQTwHVuYdVPjN6MFAyVPnqqEZJHKtrES+FZWnoNh3a8nnVWqy6a5TFsSZd7W67xKDDWnpiGtClSIsPbK3nznuUgRdzR2MILnHvLcBQfWaBamXC4tXhXTcaaF0AIUu4We6ka6ATkakwDEVw570HuIeTJJYy5ifjgbKJBlq11MpnDSuzWFFuGGn5W0J6cPbikTuthr7N9VsH1XLRahUUwl317ierdfCQiSVKf5P8oYgyF4/9mHyqy7RdWVcbpmlygkXRRuwGeHv6P+aYeG+ZnlvVdYBlNPEq8k3HGyhSVHLsBIPhGyQuFpYWGbzlXwJ/ftuMbM8SGuBVNB962Vejk+oTUEWyGhIV1id0KYEmHD4KzF9uYvYScgCDKjDDOn9n8CV8PJ1VqZAn5UaVJKwx0Y1Ba6GRsNq1AaZeb2ACOfZLqkxUrga27rF6ufuZglaWmPp0BYb1p/QMfe7bebw13gVYS4harFK6VEBj+HSrXQdMHKBJu5Ys2unTVsvHvMC0ekTEwgdY8imsfK5zW4rlFbZH5PCDbkVWjC+PmUwWa25UWCG6bIUgZE+IhLWtftbWyYEX8pYwiSqy4SzW6M6FIGRHZfRGrLBmQhCyY1b0RuxUyNMg+1kyHQqZUD8NMvUWix7knOEsCEJmVMbeOSfkJqtDIQsiq8HonXMiJrxthy5zIAjpMTNWVEyTJIFYLSEDQo2F1STGa1utcgiCM55pLComblrTXiFydVQfCEJizlkJxhI3K2WvEEshCMkpS/REwnQniauSLjMgCPF5xtZIXJJW+MiUKCQg4RQYJWmBhj0llkDxhgtBK8JwULvnqCaRLNdguqyBEHQihoYMztpUX+iopIx+EE+HZRCCTqkTUTGOaxXpB86EiCvIsKgcl1alVQQr4gokkdATvfdpFShktO/D9rk4pyirRX8ThlXD7mj6iyXjDUV2TrESIi6/wmKaFC9d44SM94NwTpFGiG5Oh+A3ODBekqmoGFe2QNrbx8oh1ivfCdMoSxZRd4pre2vtKP2vIZUR+Qg76DzzzLCD4lnj+qZt2/d6GpLEzhdm0ijPZtqLR866AcQIbAxkitQN1y1UYzxpM0Eim0yXSRCRqSQMK0Q01w0fKhWe9y+xLRnHwUbb15A9BPcIw6pK4SuHDSrtymDP0KYxjh10LbRHn5jbsSNKKMmPSvacrtQgeQVJ7PPhRo/xqLUfD3stoET8H393h6XJaZYnAAAAAElFTkSuQmCC";
  var LOCK_SCREEN_CLOCK_SVG = "<svg class=\"pui-lock-screen__clock\" aria-hidden=\"true\" focusable=\"false\" width=\"180\" height=\"139\" viewBox=\"0 0 180 139\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M-3.02792e-05 6.75063H2.49304L8.35513 21.069H8.55727L14.4194 6.75063H16.9124V24H14.9584V10.8945H14.79L9.39953 24H7.51288L2.12245 10.8945H1.954V24H-3.02792e-05V6.75063ZM26.464 24.2695C25.2961 24.2695 24.2714 23.9916 23.3898 23.4357C22.5139 22.8798 21.8288 22.1021 21.3347 21.1026C20.8462 20.1032 20.6019 18.9352 20.6019 17.5989C20.6019 16.2513 20.8462 15.0749 21.3347 14.0698C21.8288 13.0647 22.5139 12.2842 23.3898 11.7284C24.2714 11.1725 25.2961 10.8945 26.464 10.8945C27.632 10.8945 28.6539 11.1725 29.5298 11.7284C30.4114 12.2842 31.0964 13.0647 31.5849 14.0698C32.0791 15.0749 32.3261 16.2513 32.3261 17.5989C32.3261 18.9352 32.0791 20.1032 31.5849 21.1026C31.0964 22.1021 30.4114 22.8798 29.5298 23.4357C28.6539 23.9916 27.632 24.2695 26.464 24.2695ZM26.464 22.4839C27.3512 22.4839 28.0812 22.2565 28.6539 21.8017C29.2266 21.3469 29.6506 20.7489 29.9257 20.0077C30.2008 19.2665 30.3384 18.4636 30.3384 17.5989C30.3384 16.7342 30.2008 15.9284 29.9257 15.1816C29.6506 14.4348 29.2266 13.8312 28.6539 13.3707C28.0812 12.9103 27.3512 12.6801 26.464 12.6801C25.5769 12.6801 24.8469 12.9103 24.2742 13.3707C23.7014 13.8312 23.2775 14.4348 23.0024 15.1816C22.7272 15.9284 22.5897 16.7342 22.5897 17.5989C22.5897 18.4636 22.7272 19.2665 23.0024 20.0077C23.2775 20.7489 23.7014 21.3469 24.2742 21.8017C24.8469 22.2565 25.5769 22.4839 26.464 22.4839ZM37.7254 16.2176V24H35.7377V11.063H37.658V13.0844H37.8265C38.1297 12.4274 38.5901 11.8996 39.2078 11.5009C39.8254 11.0967 40.6227 10.8945 41.5998 10.8945C42.4757 10.8945 43.2422 11.0742 43.8991 11.4336C44.5561 11.7873 45.067 12.3264 45.432 13.0507C45.797 13.7694 45.9795 14.6791 45.9795 15.7796V24H43.9918V15.9144C43.9918 14.898 43.7279 14.1063 43.2 13.5392C42.6722 12.9665 41.9479 12.6801 41.027 12.6801C40.3925 12.6801 39.8254 12.8177 39.3257 13.0928C38.8315 13.3679 38.4413 13.7694 38.1549 14.2972C37.8686 14.825 37.7254 15.4652 37.7254 16.2176ZM54.8741 24.2695C53.796 24.2695 52.8443 23.9972 52.0189 23.4525C51.1935 22.9023 50.5477 22.1274 50.0817 21.1279C49.6156 20.1228 49.3826 18.9352 49.3826 17.5652C49.3826 16.2063 49.6156 15.0272 50.0817 14.0277C50.5477 13.0282 51.1963 12.2562 52.0273 11.7115C52.8583 11.1669 53.8185 10.8945 54.9078 10.8945C55.7501 10.8945 56.4154 11.0349 56.9039 11.3156C57.3981 11.5908 57.7743 11.9052 58.0326 12.259C58.2965 12.6071 58.5014 12.8935 58.6474 13.1181H58.8159V6.75063H60.8036V24H58.8832V22.0123H58.6474C58.5014 22.2481 58.2937 22.5457 58.0241 22.9051C57.7546 23.2588 57.37 23.5761 56.8703 23.8568C56.3705 24.132 55.7051 24.2695 54.8741 24.2695ZM55.1436 22.4839C55.941 22.4839 56.6148 22.2762 57.165 21.8607C57.7153 21.4395 58.1336 20.8584 58.42 20.1172C58.7064 19.3704 58.8495 18.5085 58.8495 17.5315C58.8495 16.5657 58.7092 15.7206 58.4284 14.9963C58.1477 14.2663 57.7322 13.6992 57.1819 13.2949C56.6316 12.885 55.9522 12.6801 55.1436 12.6801C54.3014 12.6801 53.5995 12.8963 53.038 13.3286C52.4821 13.7554 52.0638 14.3365 51.783 15.0721C51.5079 15.8021 51.3703 16.6219 51.3703 17.5315C51.3703 18.4524 51.5107 19.289 51.7915 20.0414C52.0778 20.7882 52.499 21.3834 53.0548 21.827C53.6163 22.265 54.3126 22.4839 55.1436 22.4839ZM68.9044 24.3032C68.0846 24.3032 67.3406 24.1488 66.6724 23.84C66.0042 23.5255 65.4736 23.0735 65.0805 22.4839C64.6875 21.8887 64.491 21.17 64.491 20.3278C64.491 19.5866 64.637 18.9858 64.9289 18.5253C65.2209 18.0593 65.6112 17.6943 66.0997 17.4304C66.5882 17.1665 67.1272 16.97 67.7168 16.8408C68.312 16.7061 68.91 16.5994 69.5108 16.5208C70.2969 16.4197 70.9342 16.3439 71.4227 16.2934C71.9168 16.2372 72.2762 16.1446 72.5008 16.0154C72.731 15.8863 72.8461 15.6617 72.8461 15.3416V15.2742C72.8461 14.4432 72.6187 13.7975 72.1639 13.3371C71.7147 12.8766 71.0325 12.6464 70.1172 12.6464C69.1683 12.6464 68.4243 12.8542 67.8853 13.2697C67.3462 13.6852 66.9672 14.1288 66.7482 14.6004L64.8616 13.9266C65.1985 13.1405 65.6477 12.5285 66.2092 12.0905C66.7763 11.6469 67.3939 11.3381 68.0621 11.164C68.7359 10.9844 69.3985 10.8945 70.0499 10.8945C70.4654 10.8945 70.9426 10.9451 71.4817 11.0461C72.0263 11.1416 72.5513 11.3409 73.0567 11.6441C73.5677 11.9473 73.9916 12.405 74.3285 13.017C74.6654 13.629 74.8339 14.4488 74.8339 15.4764V24H72.8461V22.2481H72.7451C72.6103 22.5289 72.3857 22.8293 72.0713 23.1493C71.7568 23.4694 71.3385 23.7417 70.8163 23.9663C70.2941 24.1909 69.6568 24.3032 68.9044 24.3032ZM69.2076 22.5176C69.9937 22.5176 70.6563 22.3632 71.1953 22.0544C71.74 21.7456 72.1499 21.3469 72.425 20.8584C72.7058 20.3699 72.8461 19.8561 72.8461 19.3171V17.4978C72.7619 17.5989 72.5766 17.6915 72.2902 17.7757C72.0095 17.8543 71.6838 17.9245 71.3132 17.9863C70.9482 18.0425 70.5917 18.093 70.2436 18.1379C69.901 18.1772 69.6231 18.2109 69.4097 18.239C68.8932 18.3064 68.4103 18.4159 67.9611 18.5675C67.5175 18.7134 67.1581 18.9352 66.883 19.2328C66.6134 19.5248 66.4787 19.9235 66.4787 20.4288C66.4787 21.1195 66.7342 21.6417 67.2451 21.9954C67.7617 22.3436 68.4159 22.5176 69.2076 22.5176ZM79.6562 28.8514C79.3193 28.8514 79.0189 28.8233 78.755 28.7672C78.4911 28.7166 78.3086 28.6661 78.2075 28.6156L78.7129 26.8637C79.1957 26.9872 79.6225 27.0321 79.9931 26.9984C80.3637 26.9647 80.6922 26.7991 80.9785 26.5015C81.2705 26.2095 81.5372 25.735 81.7787 25.0781L82.1493 24.0674L77.3652 11.063H79.5214L83.0926 21.3722H83.2273L86.7985 11.063H88.9547L83.4632 25.8867C83.2161 26.5548 82.9101 27.1079 82.5451 27.5459C82.1801 27.9895 81.7562 28.318 81.2733 28.5313C80.796 28.7447 80.257 28.8514 79.6562 28.8514ZM94.1097 21.6417L93.9749 22.5513C93.8795 23.1914 93.7335 23.8765 93.537 24.6064C93.346 25.3364 93.1467 26.0242 92.939 26.6699C92.7312 27.3157 92.5599 27.8295 92.4252 28.2113H90.9091C90.9821 27.8519 91.0776 27.3774 91.1955 26.7879C91.3134 26.1983 91.4313 25.5385 91.5492 24.8086C91.6728 24.0842 91.7738 23.343 91.8524 22.585L91.9535 21.6417H94.1097ZM112.091 6.75063H114.179V19.0812C114.179 20.1818 113.977 21.1167 113.573 21.8859C113.169 22.6552 112.599 23.2392 111.863 23.6378C111.128 24.0365 110.26 24.2358 109.261 24.2358C108.317 24.2358 107.478 24.0646 106.742 23.7221C106.007 23.3739 105.428 22.8798 105.007 22.2397C104.586 21.5996 104.376 20.8387 104.376 19.9572H106.431C106.431 20.4457 106.551 20.8724 106.793 21.2374C107.04 21.5968 107.377 21.8775 107.803 22.0797C108.23 22.2818 108.716 22.3829 109.261 22.3829C109.861 22.3829 110.372 22.2565 110.793 22.0039C111.215 21.7512 111.535 21.3806 111.754 20.8921C111.978 20.398 112.091 19.7943 112.091 19.0812V6.75063ZM126.626 18.7106V11.063H128.614V24H126.626V21.8101H126.491C126.188 22.4671 125.717 23.0258 125.076 23.4862C124.436 23.941 123.628 24.1685 122.651 24.1685C121.842 24.1685 121.123 23.9916 120.495 23.6378C119.866 23.2785 119.372 22.7394 119.012 22.0207C118.653 21.2964 118.473 20.3839 118.473 19.2834V11.063H120.461V19.1486C120.461 20.0919 120.725 20.8444 121.253 21.4059C121.786 21.9674 122.465 22.2481 123.291 22.2481C123.785 22.2481 124.288 22.1218 124.798 21.8691C125.315 21.6164 125.747 21.229 126.096 20.7068C126.449 20.1846 126.626 19.5192 126.626 18.7106ZM134.62 16.2176V24H132.632V11.063H134.552V13.0844H134.721C135.024 12.4274 135.484 11.8996 136.102 11.5009C136.72 11.0967 137.517 10.8945 138.494 10.8945C139.37 10.8945 140.136 11.0742 140.793 11.4336C141.45 11.7873 141.961 12.3264 142.326 13.0507C142.691 13.7694 142.874 14.6791 142.874 15.7796V24H140.886V15.9144C140.886 14.898 140.622 14.1063 140.094 13.5392C139.566 12.9665 138.842 12.6801 137.921 12.6801C137.287 12.6801 136.72 12.8177 136.22 13.0928C135.726 13.3679 135.336 13.7694 135.049 14.2972C134.763 14.825 134.62 15.4652 134.62 16.2176ZM152.307 24.2695C151.061 24.2695 149.986 23.9944 149.082 23.4441C148.183 22.8882 147.49 22.1133 147.001 21.1195C146.518 20.12 146.277 18.9577 146.277 17.6326C146.277 16.3074 146.518 15.1395 147.001 14.1288C147.49 13.1125 148.169 12.3207 149.039 11.7536C149.915 11.1809 150.937 10.8945 152.105 10.8945C152.779 10.8945 153.444 11.0068 154.101 11.2314C154.758 11.456 155.356 11.821 155.895 12.3264C156.434 12.8261 156.864 13.4887 157.184 14.3141C157.504 15.1395 157.664 16.1558 157.664 17.363V18.2053H147.692V16.4871H155.643C155.643 15.7571 155.497 15.1058 155.205 14.5331C154.918 13.9603 154.508 13.5083 153.975 13.177C153.447 12.8457 152.824 12.6801 152.105 12.6801C151.313 12.6801 150.628 12.8766 150.05 13.2697C149.477 13.6571 149.037 14.1625 148.728 14.7857C148.419 15.409 148.265 16.0772 148.265 16.7903V17.9358C148.265 18.9128 148.433 19.741 148.77 20.4204C149.112 21.0942 149.587 21.608 150.193 21.9617C150.8 22.3099 151.504 22.4839 152.307 22.4839C152.83 22.4839 153.301 22.4109 153.722 22.265C154.149 22.1133 154.517 21.8887 154.826 21.5912C155.135 21.2879 155.373 20.9117 155.542 20.4625L157.462 21.0016C157.26 21.6529 156.92 22.2257 156.443 22.7198C155.966 23.2083 155.376 23.5901 154.674 23.8652C153.972 24.1348 153.183 24.2695 152.307 24.2695ZM173.908 24.2358C172.796 24.2358 171.805 24.0449 170.935 23.6631C170.07 23.2813 169.382 22.7507 168.871 22.0712C168.366 21.3862 168.091 20.5917 168.046 19.6877H170.168C170.213 20.2435 170.404 20.7236 170.741 21.1279C171.078 21.5266 171.519 21.8354 172.063 22.0544C172.608 22.2734 173.212 22.3829 173.874 22.3829C174.615 22.3829 175.272 22.2537 175.845 21.9954C176.418 21.7371 176.867 21.3778 177.193 20.9173C177.518 20.4569 177.681 19.9235 177.681 19.3171C177.681 18.6826 177.524 18.1239 177.209 17.641C176.895 17.1525 176.435 16.7706 175.828 16.4955C175.222 16.2204 174.481 16.0828 173.605 16.0828H172.223V14.2298H173.605C174.29 14.2298 174.89 14.1063 175.407 13.8593C175.929 13.6122 176.336 13.2641 176.628 12.8149C176.926 12.3657 177.075 11.8378 177.075 11.2314C177.075 10.6475 176.946 10.1393 176.687 9.70694C176.429 9.27458 176.064 8.93768 175.592 8.69624C175.126 8.45479 174.576 8.33407 173.942 8.33407C173.346 8.33407 172.785 8.44356 172.257 8.66255C171.735 8.87592 171.308 9.18755 170.977 9.59745C170.645 10.0017 170.466 10.4902 170.438 11.063H168.416C168.45 10.159 168.722 9.36723 169.233 8.68781C169.744 8.00278 170.412 7.46935 171.238 7.08753C172.069 6.70571 172.981 6.5148 173.975 6.5148C175.042 6.5148 175.957 6.73098 176.721 7.16333C177.485 7.59008 178.071 8.15439 178.481 8.85627C178.891 9.55814 179.096 10.3162 179.096 11.1304C179.096 12.1018 178.841 12.93 178.33 13.615C177.824 14.3 177.136 14.7745 176.266 15.0384V15.1732C177.355 15.3529 178.206 15.8161 178.818 16.5629C179.43 17.3041 179.736 18.2221 179.736 19.3171C179.736 20.2548 179.481 21.097 178.97 21.8438C178.464 22.585 177.774 23.169 176.898 23.5957C176.022 24.0225 175.025 24.2358 173.908 24.2358Z\" fill=\"white\"/><path d=\"M85.7846 103.383V100.206L115.241 52.9229H117.656V59.0557H115.59L90.5828 99.3476V99.6972H128.174V103.383H85.7846ZM115.908 118V102.303V100.873V52.9229H119.785V118H115.908ZM158.174 52.9229V118H154.202V57.1174H153.82L139.203 66.809V62.5511L153.693 52.9229H158.174Z\" fill=\"white\"/><path d=\"M71.5675 72.8489C73.1404 72.8489 74.4512 71.5381 74.4512 69.9215C74.4512 68.3486 73.1404 67.0378 71.5675 67.0378C69.9509 67.0378 68.6401 68.3486 68.6401 69.9215C68.6401 71.5381 69.9509 72.8489 71.5675 72.8489ZM71.5675 104.581C73.1404 104.581 74.4512 103.271 74.4512 101.654C74.4512 100.081 73.1404 98.7703 71.5675 98.7703C69.9509 98.7703 68.6401 100.081 68.6401 101.654C68.6401 103.271 69.9509 104.581 71.5675 104.581Z\" fill=\"white\"/><path d=\"M34.4466 52.0331C37.1794 52.0331 39.7744 52.6157 42.2317 53.7808C44.6891 54.9459 46.8604 56.7465 48.7458 59.1827C50.6524 61.5977 52.1458 64.7329 53.2262 68.5884C54.3278 72.4227 54.8786 77.0408 54.8786 82.4427C54.8786 87.2938 54.4867 91.9119 53.7029 96.297C52.9402 100.661 51.7222 104.548 50.0486 107.959C48.3751 111.348 46.1931 114.017 43.5028 115.966C40.8124 117.915 37.5395 118.89 33.684 118.89C30.3157 118.89 27.3606 118.159 24.8185 116.697C22.2764 115.235 20.2322 113.212 18.6857 110.628C17.1605 108.022 16.239 105.014 15.9212 101.604H19.8615C20.3063 105.565 21.7256 108.827 24.1194 111.391C26.5132 113.933 29.7014 115.204 33.684 115.204C39.2977 115.204 43.5981 112.439 46.585 106.91C49.572 101.381 51.0654 93.469 51.0654 83.1735H50.7159C49.8686 85.2072 48.6081 87.0078 46.9346 88.5755C45.2822 90.1219 43.3651 91.3294 41.1831 92.1979C39.0012 93.0665 36.7027 93.5007 34.2877 93.5007C30.75 93.5007 27.5195 92.6004 24.5961 90.7998C21.6727 88.9991 19.3424 86.5312 17.6054 83.396C15.8683 80.2607 14.9997 76.7124 14.9997 72.751C14.9997 69.0227 15.8047 65.5803 17.4147 62.4238C19.0459 59.2674 21.3126 56.7465 24.2148 54.8612C27.1381 52.9546 30.5488 52.0119 34.4466 52.0331ZM34.4466 55.7191C31.4597 55.7191 28.7905 56.4817 26.4391 58.007C24.1088 59.5322 22.2658 61.5871 20.9101 64.1715C19.5755 66.756 18.9082 69.6158 18.9082 72.751C18.9082 75.9498 19.5967 78.8414 20.9736 81.4259C22.3718 83.9891 24.2571 86.0334 26.6297 87.5586C29.0235 89.0627 31.7139 89.8147 34.7008 89.8147C37.0311 89.8147 39.1918 89.3487 41.1831 88.4166C43.1744 87.4633 44.8797 86.1605 46.2991 84.5081C47.7396 82.8346 48.7988 80.9386 49.4767 78.8202C50.1545 76.6807 50.324 74.4457 49.9851 72.1155C49.519 68.7261 48.5657 65.8133 47.1252 63.3771C45.7059 60.9198 43.9053 59.0344 41.7233 57.721C39.5625 56.3864 37.137 55.7191 34.4466 55.7191Z\" fill=\"white\"/></svg>";
  var LOCK_SCREEN_ISLAND_SVG = "<svg class=\"pui-lock-screen__island\" aria-hidden=\"true\" focusable=\"false\" width=\"123\" height=\"38\" viewBox=\"0 0 123 38\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><g filter=\"url(#pui-ls-island-blur)\"><mask id=\"pui-ls-island-mask\" fill=\"white\"><path d=\"M4 19C4 10.7157 10.7157 4 19 4H104C112.284 4 119 10.7157 119 19V19C119 27.2843 112.284 34 104 34H19C10.7157 34 4 27.2843 4 19V19Z\"/></mask><path d=\"M19 34H104C112.284 34 119 27.2843 119 19V19C119 10.7157 112.284 4 104 4H19C10.7157 4 4 10.7157 4 19V19C4 27.2843 10.7157 34 19 34Z\" stroke-width=\"10.7809\" stroke=\"white\" stroke-opacity=\"0.39\" mask=\"url(#pui-ls-island-mask)\"/></g><path d=\"M4 19C4 10.7157 10.7157 4 19 4H104C112.284 4 119 10.7157 119 19V19C119 27.2843 112.284 34 104 34H19C10.7157 34 4 27.2843 4 19V19Z\" fill=\"#23303B\"/><path d=\"M17.1583 25.4966H23.744C24.6364 25.4966 25.0723 25.0539 25.0723 24.0854V19.0077C25.0723 18.1361 24.7125 17.6864 23.9723 17.6103V15.8671C23.9723 13.259 22.2636 12 20.4512 12C18.6387 12 16.93 13.259 16.93 15.8671V17.6449C16.2521 17.7487 15.8301 18.1914 15.8301 19.0077V24.0854C15.8301 25.0539 16.2659 25.4966 17.1583 25.4966ZM18.0438 15.7218C18.0438 13.9854 19.1575 13.0653 20.4512 13.0653C21.7448 13.0653 22.8586 13.9854 22.8586 15.7218V17.6034L18.0438 17.6103V15.7218Z\" fill=\"white\"/><g opacity=\"0.6\"><g style=\"mix-blend-mode:plus-darker\"><path d=\"M102.33 26C106.472 26 109.83 22.6421 109.83 18.5C109.83 14.3579 106.472 11 102.33 11C98.1879 11 94.8301 14.3579 94.8301 18.5C94.8301 22.6421 98.1879 26 102.33 26Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"#262C2D\"/></g><path d=\"M102.33 23.1875C104.919 23.1875 107.018 21.0888 107.018 18.5C107.018 15.9112 104.919 13.8125 102.33 13.8125C99.7412 13.8125 97.6426 15.9112 97.6426 18.5C97.6426 21.0888 99.7412 23.1875 102.33 23.1875Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"#121515\"/><path opacity=\"0.4\" d=\"M102.33 17.5625C102.848 17.5625 103.268 17.1428 103.268 16.625C103.268 16.1072 102.848 15.6875 102.33 15.6875C101.812 15.6875 101.393 16.1072 101.393 16.625C101.393 17.1428 101.812 17.5625 102.33 17.5625Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"#636F73\"/></g><defs><filter id=\"pui-ls-island-blur\" x=\"0\" y=\"0\" width=\"123\" height=\"38\" filterUnits=\"userSpaceOnUse\" color-interpolation-filters=\"sRGB\"><feFlood flood-opacity=\"0\" result=\"BackgroundImageFix\"/><feBlend mode=\"normal\" in=\"SourceGraphic\" in2=\"BackgroundImageFix\" result=\"shape\"/><feGaussianBlur stdDeviation=\"2\" result=\"effect1_foregroundBlur\"/></filter></defs></svg>";
  var LOCK_SCREEN_HOME_SVG = "<svg class=\"pui-lock-screen__home\" width=\"428\" height=\"37\" viewBox=\"0 0 428 37\" fill=\"none\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"141.768\" y=\"22.9849\" width=\"144.463\" height=\"5.39043\" rx=\"2.69521\" fill=\"white\"/></svg>";

  // Push notification: app icon, title (fixed: the bank app and the program), time, body (3 lines on the drawing).
  function PushNotification(props) {
    var p = props || {};
    var card = el("div", "pui-push-notification");
    var icon = el("img", "pui-push-notification__icon");
    icon.src = PUSH_APP_ICON; icon.alt = "";
    card.appendChild(icon);
    var text = el("div", "pui-push-notification__text");
    var row = el("div", "pui-push-notification__title-row");
    row.appendChild(el("p", "pui-push-notification__title", p.title != null ? p.title : "TaleBank \u2022 Money Mind"));
    row.appendChild(el("p", "pui-push-notification__time", p.time != null ? p.time : "34m ago"));
    text.appendChild(row);
    text.appendChild(el("p", "pui-push-notification__body", p.body));
    card.appendChild(text);
    return card;
  }

  // Lock screen: 428 × 926, corners radius-screen. wallpaperSrc: the photo, shown at 20% over #353535 (as drawn);
  // none = the dark ground alone. notification: PushNotification props.
  function LockScreen(props) {
    var p = props || {};
    var screen = el("div", "pui-lock-screen");
    if (p.wallpaperSrc) {
      var wp = el("img", "pui-lock-screen__wallpaper");
      wp.src = p.wallpaperSrc; wp.alt = "";
      screen.appendChild(wp);
    }
    var art = el("div", "pui-lock-screen__art");
    art.setAttribute("aria-hidden", "true");
    art.innerHTML = LOCK_SCREEN_ISLAND_SVG + LOCK_SCREEN_CLOCK_SVG + LOCK_SCREEN_HOME_SVG;
    screen.appendChild(art);
    var note = PushNotification(p.notification);
    note.classList.add("pui-lock-screen__notification");
    screen.appendChild(note);
    screen._pui = { notification: note };
    return screen;
  }

  // Template tracker icon, exported from Figma (Tracker icon/Placeholder 684:6174). Stroke follows the box's colour (color-accent).
  var TRACKER_GLYPH_SVG = "<svg class=\"pui-tracker-card__glyph\" width=\"16\" height=\"16\" viewBox=\"0.6777 0.6777 16 16\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.35556\" stroke-linecap=\"round\" stroke-linejoin=\"round\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M6.27773 0.677734H11.0777C14.1705 0.677734 16.6777 3.18494 16.6777 6.27773V11.0777C16.6777 14.1705 14.1705 16.6777 11.0777 16.6777H6.27773C3.18494 16.6777 0.677734 14.1705 0.677734 11.0777V6.27773C0.677734 3.18494 3.18494 0.677734 6.27773 0.677734Z\"/><path d=\"M3.44141 8.67761H13.9141\"/><path d=\"M13.9142 6.20457C13.8197 4.37911 13.0051 3.56457 11.1797 3.47729\"/><path d=\"M3.44141 6.20457C3.53595 4.37911 4.35049 3.56457 6.17595 3.47729\"/><path d=\"M3.44141 11.1863C3.53595 13.0117 4.35049 13.8263 6.17595 13.9208\"/><path d=\"M13.9142 11.1863C13.8197 13.0117 13.0051 13.8263 11.1797 13.9208\"/></svg>";

  // Dashboard tracker card: icon + name, a headline (3 lines reserved), then the tracker's visual, edge to edge.
  // Every tracker (Look ahead, Balance monitor, …) is this card with its own visual passed in.
  function TrackerCard(props) {
    var p = props || {};
    var card = el("article", "pui-tracker-card");
    var header = el("div", "pui-tracker-card__header");
    var row = el("div", "pui-tracker-card__title-row");
    var icon = el("span", "pui-tracker-card__icon");
    icon.setAttribute("aria-hidden", "true");
    // The icon follows the tracker's fixed name; a tracker without one yet shows the template glyph.
    var iconName = p.icon || (TRACKER_ICONS.indexOf(p.name) > -1 ? p.name : null);
    icon.innerHTML = p.iconSvg || (iconName && iconSvg(iconName, 16, "pui-tracker-card__glyph")) || TRACKER_GLYPH_SVG;
    row.appendChild(icon);
    row.appendChild(el("h3", "pui-tracker-card__name text-dashboard-tracker-name", p.name));
    header.appendChild(row);
    header.appendChild(el("p", "pui-tracker-card__headline text-dashboard-tracker-headline", p.headline));
    card.appendChild(header);
    var visual = el("div", "pui-tracker-card__visual");
    if (p.visual) visual.appendChild(p.visual);
    else visual.classList.add("pui-tracker-card__visual--placeholder");
    card.appendChild(visual);
    return card;
  }

  // Look ahead marks, exported from Figma (Calendar day: Plus, Minus). Colour follows the text around them.
  var LOOK_AHEAD_PLUS_SVG = "<svg class=\"pui-look-ahead-mark\" width=\"5\" height=\"5\" viewBox=\"0 0 5 5\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\"><path fill=\"currentColor\" d=\"M2.50541 5C2.18564 5 1.92641 4.74077 1.92641 4.421V0.579004C1.92641 0.259229 2.18564 0 2.50541 0C2.82519 0 3.08442 0.259229 3.08442 0.579004V4.421C3.08442 4.74077 2.82519 5 2.50541 5ZM0.579004 3.08442C0.259229 3.08442 0 2.82519 0 2.50541C0 2.18564 0.259229 1.92641 0.579004 1.92641H4.421C4.74077 1.92641 5 2.18564 5 2.50541C5 2.82519 4.74077 3.08442 4.421 3.08442H0.579004Z\"/></svg>";
  var LOOK_AHEAD_MINUS_SVG = "<svg class=\"pui-look-ahead-mark\" width=\"5\" height=\"5\" viewBox=\"0 -1.921 5 5\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\"><path fill=\"currentColor\" d=\"M0.579004 1.15801C0.259229 1.15801 0 0.898779 0 0.579004C0 0.259229 0.259229 0 0.579004 0H4.421C4.74077 0 5 0.259229 5 0.579004C5 0.898779 4.74077 1.15801 4.421 1.15801H0.579004Z\"/></svg>";

  // One day in the Look ahead calendar. Rules copied from the Figma variants (353:2239):
  // Today: accent cell. Any event (income / expense): dark cell and a + or − mark (beats Muted).
  // Inside a range with no event and not today: no cell, the light-red band shows through.
  // The band reaches over the gap to the next cell by 1px so a range reads as one bar; End stops at the cell.
  function LookAheadCalendarDay(props) {
    var p = props || {};
    var state = p.state === "today" || p.state === "muted" ? p.state : "default";
    var event = p.event === "income" || p.event === "expense" ? p.event : "none";
    var range = p.range === "start" || p.range === "middle" || p.range === "end" ? p.range : "none";
    var day = el("div", "pui-look-ahead-day pui-look-ahead-day--" + state + " pui-look-ahead-day--event-" + event + " pui-look-ahead-day--range-" + range);
    if (range !== "none") day.appendChild(el("span", "pui-look-ahead-day__band"));
    if (state === "today" || event !== "none" || range === "none") day.appendChild(el("span", "pui-look-ahead-day__cell"));
    day.appendChild(el("span", "pui-look-ahead-day__date text-dashboard-calendar-date", p.date));
    var mark = el("span", "pui-look-ahead-day__mark");
    if (event === "income") mark.innerHTML = LOOK_AHEAD_PLUS_SVG;
    if (event === "expense") mark.innerHTML = LOOK_AHEAD_MINUS_SVG;
    day.appendChild(mark); // always there, so dates stay aligned
    return day;
  }

  // Key under the Look ahead calendar: + income, − expenses, light-red swatch for tight days. Part of the visual, not a component of its own.
  function LookAheadLegend(props) {
    var p = props || {};
    var legend = el("div", "pui-look-ahead-legend");
    function item(markHtml, swatch, label) {
      var it = el("div", "pui-look-ahead-legend__item");
      if (swatch) it.appendChild(el("span", "pui-look-ahead-legend__swatch"));
      else { var m = el("span", "pui-look-ahead-legend__mark"); m.innerHTML = markHtml; it.appendChild(m); }
      it.appendChild(el("span", "pui-look-ahead-legend__label text-dashboard-calendar-legend", label));
      return it;
    }
    legend.appendChild(item(LOOK_AHEAD_PLUS_SVG, false, p.incomeLabel || "Income"));
    legend.appendChild(item(LOOK_AHEAD_MINUS_SVG, false, p.expenseLabel || "Expenses"));
    legend.appendChild(item(null, true, p.tightLabel || "Tight"));
    return legend;
  }

  // The Look ahead tracker's visual, 250 × 204: weekday letters, 4 weeks of Calendar day, legend.
  function LookAheadVisual(props) {
    var p = props || {};
    var vis = el("div", "pui-look-ahead");
    var head = el("div", "pui-look-ahead__weekdays");
    (p.weekdays || ["S", "M", "T", "W", "T", "F", "S"]).forEach(function (w) {
      head.appendChild(el("span", "pui-look-ahead__weekday text-dashboard-calendar-weekday", w));
    });
    vis.appendChild(head);
    var weeks = el("div", "pui-look-ahead__weeks");
    (p.weeks || []).slice(0, 4).forEach(function (week) {
      var row = el("div", "pui-look-ahead__week");
      week.slice(0, 7).forEach(function (d) { row.appendChild(LookAheadCalendarDay(d)); });
      weeks.appendChild(row);
    });
    vis.appendChild(weeks);
    vis.appendChild(LookAheadLegend(p.legend));
    return vis;
  }

  // Balance monitor chart, copied as drawn from Figma (Balance monitor / Visual 358:18650): the curves are a fixed picture, not data.
  // Top line = balance, lower line = committed (the floor); the gap between them is what's left. Committed area hatched.
  // Past (left of today) solid; forecast dotted. Colours come from bundle.css (tokens).
  var BALANCE_MONITOR_CHART_SVG = "<svg class=\"pui-balance-monitor__svg\" width=\"250\" height=\"188.2\" viewBox=\"0 0 250 188.2\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><defs><clipPath id=\"pui-bm-past\"><rect x=\"0\" y=\"0\" width=\"83.3\" height=\"188.2\"/></clipPath><clipPath id=\"pui-bm-forecast\"><rect x=\"83.3\" y=\"0\" width=\"166.7\" height=\"188.2\"/></clipPath><pattern id=\"pui-bm-hatch\" width=\"8\" height=\"8\" patternUnits=\"userSpaceOnUse\"><path class=\"pui-balance-monitor__hatch\" d=\"M-1 -1L9 9M7 -1L9 1M-1 7L1 9\"/></pattern></defs><path class=\"pui-balance-monitor__area\" transform=\"translate(0 101.58)\" d=\"M 0 2.35 C 5.55 4.55 11.11 6.5 16.66 8.93 C 22.23 11.35 27.78 14.16 33.34 16.9 C 38.89 19.64 44.45 22.38 50 25.34 C 55.55 28.33 61.12 31.88 66.66 34.74 C 72.23 37.6 77.78 42.49 83.34 42.49 C 119.32 42.49 155.29 42.49 191.27 42.49 C 202.38 42.49 213.5 0 224.61 0 C 233.07 0 241.55 0 250.01 0 L 250.01 83.86 L 0 83.86 Z\" fill=\"url(#pui-bm-hatch)\"/><g clip-path=\"url(#pui-bm-past)\"><path class=\"pui-balance-monitor__balance\" transform=\"translate(0 50.19)\" d=\"M 0 2.35 C 5.55 4.53 11.11 6.5 16.66 8.92 C 22.23 11.35 27.78 14.16 33.34 16.9 C 38.89 19.63 44.45 22.38 50 25.34 C 55.55 28.33 61.12 31.88 66.66 34.73 C 72.23 37.58 77.78 42.21 83.34 42.47 C 91.8 42.87 100.27 42.57 108.74 43.42 C 121.97 44.74 135.18 82.2 148.41 84.72 C 155.29 86.02 162.18 85.61 169.06 86.13 C 175.93 86.65 182.81 93.88 189.69 93.88 C 191.81 93.88 193.92 93.88 196.04 93.4 C 205.56 91.29 215.09 0 224.61 0 C 233.07 0 241.55 0 250.01 0\"/><path class=\"pui-balance-monitor__committed\" transform=\"translate(0 101.58)\" d=\"M 0 2.35 C 5.55 4.55 11.11 6.5 16.66 8.93 C 22.23 11.35 27.78 14.16 33.34 16.9 C 38.89 19.64 44.45 22.38 50 25.34 C 55.55 28.33 61.12 31.88 66.66 34.74 C 72.23 37.6 77.78 42.49 83.34 42.49 C 119.32 42.49 155.29 42.49 191.27 42.49 C 202.38 42.49 213.5 0 224.61 0 C 233.07 0 241.55 0 250.01 0\"/></g><g clip-path=\"url(#pui-bm-forecast)\"><path class=\"pui-balance-monitor__balance pui-balance-monitor__balance--forecast\" transform=\"translate(0 50.19)\" d=\"M 0 2.35 C 5.55 4.53 11.11 6.5 16.66 8.92 C 22.23 11.35 27.78 14.16 33.34 16.9 C 38.89 19.63 44.45 22.38 50 25.34 C 55.55 28.33 61.12 31.88 66.66 34.73 C 72.23 37.58 76.44 42.04 82 42.31 C 90.46 42.7 100.27 42.57 108.74 43.42 C 121.97 44.74 135.18 82.2 148.41 84.72 C 155.29 86.02 162.18 85.61 169.06 86.13 C 175.93 86.65 182.81 93.88 189.69 93.88 C 191.81 93.88 193.92 93.88 196.04 93.4 C 205.56 91.29 215.09 0 224.61 0 C 233.07 0 241.55 0 250.01 0\"/><path class=\"pui-balance-monitor__committed pui-balance-monitor__committed--forecast\" transform=\"translate(0 101.58)\" d=\"M 0 2.35 C 5.55 4.55 11.11 6.5 16.66 8.93 C 22.23 11.35 27.78 14.16 33.34 16.9 C 38.89 19.64 44.45 22.38 50 25.34 C 55.55 28.33 61.12 31.88 66.66 34.74 C 72.23 37.6 77.78 42.49 83.34 42.49 C 119.32 42.49 155.29 42.49 191.27 42.49 C 202.5 48.42 213.5 0 224.61 0 C 233.07 0 241.55 0 250.01 0\"/></g><rect class=\"pui-balance-monitor__today-line\" x=\"82\" y=\"83.5\" width=\"2\" height=\"102\" rx=\"1\"/><circle class=\"pui-balance-monitor__today-dot\" cx=\"83.3\" cy=\"144.07\" r=\"3.56\"/></svg>";
  var BALANCE_MONITOR_BALANCE_KEY_SVG = "<svg class=\"pui-balance-monitor__key\" width=\"12\" height=\"3\" viewBox=\"0 0 12 3\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"12\" height=\"3\" rx=\"1.5\" fill=\"currentColor\"/></svg>";
  var BALANCE_MONITOR_COMMITTED_KEY_SVG = "<svg class=\"pui-balance-monitor__key\" width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"1\" y=\"1\" width=\"10\" height=\"10\" rx=\"3\"/><line x1=\"1.66\" y1=\"2.25\" x2=\"10.66\" y2=\"10.25\"/></svg>";

  // The Balance monitor tracker's visual, 250 × 204: two labelled amounts, then the chart with the Today marker.
  function BalanceMonitorVisual(props) {
    var p = props || {};
    var vis = el("div", "pui-balance-monitor");
    var labels = el("div", "pui-balance-monitor__labels");
    function line(keySvg, keyClass, label, value) {
      var row = el("div", "pui-balance-monitor__label-row");
      var key = el("span", "pui-balance-monitor__key-box " + keyClass);
      key.innerHTML = keySvg;
      row.appendChild(key);
      var text = el("p", "pui-balance-monitor__label text-item-meta");
      text.appendChild(document.createTextNode((label || "") + " "));
      text.appendChild(el("span", "pui-balance-monitor__value text-dashboard-balance-value", value));
      row.appendChild(text);
      return row;
    }
    labels.appendChild(line(BALANCE_MONITOR_BALANCE_KEY_SVG, "pui-balance-monitor__key-box--balance", p.balanceLabel || "Current Balance:", p.balance));
    labels.appendChild(line(BALANCE_MONITOR_COMMITTED_KEY_SVG, "pui-balance-monitor__key-box--committed", p.committedLabel || "Committed:", p.committed));
    vis.appendChild(labels);
    var chart = el("div", "pui-balance-monitor__chart");
    chart.setAttribute("aria-hidden", "true");
    chart.innerHTML = BALANCE_MONITOR_CHART_SVG;
    chart.appendChild(el("span", "pui-balance-monitor__pill text-dashboard-chart-pill", p.todayLabel || "Today"));
    vis.appendChild(chart);
    return vis;
  }

  // Button (Figma: Button 442:2754). Fills its container's width; one line of label.
  // style "filled" (default) or "outline": white with an accent border, a second action on a page that has its own.
  // For pages that do not scroll: it sits in the layout like any other block.
  function Button(props) {
    var p = props || {};
    var btn = el("button", "pui-button" + (p.style === "outline" ? " pui-button--outline" : ""));
    btn.type = "button";
    // Two layers (7 Dec): the accent fill (opacity 1 filled, 0 outline) over the outline's border, and the label on
    // top. Outline <-> Filled morphs by the fill's opacity and a label crossfade (motion.setButton).
    btn.appendChild(el("span", "pui-button__fill"));
    btn.appendChild(el("span", "pui-button__label text-button-label", p.label != null ? p.label : "Set up a grocery budget"));
    if (typeof p.onClick === "function") btn.addEventListener("click", p.onClick);
    // Disabled (8 Dec): 50% opacity, not clickable. Toggle later with button.disabled = true / false.
    if (p.disabled) btn.disabled = true;
    return btn;
  }

  // Floating button (Figma: Button / Floating 388:2315): a Button on a white fade, for pages that scroll.
  // The content scrolls behind it; pinning it to the bottom of the screen is the page's job.
  function ButtonFloating(props) {
    var wrap = el("div", "pui-button-floating");
    wrap.appendChild(Button(props));
    return wrap;
  }

  // ---- Icon assets (Figma, System section). Line icons drawn on a 24 grid; stroke follows currentColor,
  // so the component that uses an icon sets its colour. Exported as drawn: geometry is never redrawn.
  var ICON_PATHS = {
    chevron: { viewBox: "0 0 8 10", d: "M2 8.75L6 4.62097L2 0.75", width: 1.5 },
    plus: { viewBox: "0 0 24 24", d: "M12 5V19M5 12H19", width: 2 },
    Groceries: { viewBox: "0 0 24 24", d: "M2 2H3.30616C3.55218 2 3.67519 2 3.77418 2.04524C3.86142 2.08511 3.93535 2.14922 3.98715 2.22995C4.04593 2.32154 4.06333 2.44332 4.09812 2.68686L4.57143 6M4.57143 6L5.62332 13.7314C5.75681 14.7125 5.82355 15.2031 6.0581 15.5723C6.26478 15.8977 6.56108 16.1564 6.91135 16.3174C7.30886 16.5 7.80394 16.5 8.79411 16.5H17.352C18.2945 16.5 18.7658 16.5 19.151 16.3304C19.4905 16.1809 19.7818 15.9398 19.9923 15.6342C20.2309 15.2876 20.3191 14.8247 20.4955 13.8988L21.8191 6.94969C21.8812 6.62381 21.9122 6.46087 21.8672 6.3335C21.8278 6.22177 21.7499 6.12768 21.6475 6.06802C21.5308 6 21.365 6 21.0332 6H4.57143ZM10 21C10 21.5523 9.55228 22 9 22C8.44772 22 8 21.5523 8 21C8 20.4477 8.44772 20 9 20C9.55228 20 10 20.4477 10 21ZM18 21C18 21.5523 17.5523 22 17 22C16.4477 22 16 21.5523 16 21C16 20.4477 16.4477 20 17 20C17.5523 20 18 20.4477 18 21Z", width: 2 },
    Dining: { viewBox: "0 0 24 24", d: "M3.11133 2V7.55556C3.11133 9.3965 4.60372 10.8889 6.44466 10.8889C8.28561 10.8889 9.77799 9.3965 9.77799 7.55556V2M6.44466 2V22M20.8891 14.2222H17.5558C16.3284 14.2222 15.3335 13.2273 15.3335 12V7.55556C15.3335 4.48731 17.8209 2 20.8891 2V22", width: 2.08718 },
    Transportation: { viewBox: "0 0 24 24", d: "M5 13H8M2 9L4 10L5.27064 6.18807C5.53292 5.40125 5.66405 5.00784 5.90729 4.71698C6.12208 4.46013 6.39792 4.26132 6.70951 4.13878C7.06236 4 7.47705 4 8.30643 4H15.6936C16.523 4 16.9376 4 17.2905 4.13878C17.6021 4.26132 17.8779 4.46013 18.0927 4.71698C18.3359 5.00784 18.4671 5.40125 18.7294 6.18807L20 10L22 9M16 13H19M6.8 10H17.2C18.8802 10 19.7202 10 20.362 10.327C20.9265 10.6146 21.3854 11.0735 21.673 11.638C22 12.2798 22 13.1198 22 14.8V17.5C22 17.9647 22 18.197 21.9616 18.3902C21.8038 19.1836 21.1836 19.8038 20.3902 19.9616C20.197 20 19.9647 20 19.5 20H19C17.8954 20 17 19.1046 17 18C17 17.7239 16.7761 17.5 16.5 17.5H7.5C7.22386 17.5 7 17.7239 7 18C7 19.1046 6.10457 20 5 20H4.5C4.03534 20 3.80302 20 3.60982 19.9616C2.81644 19.8038 2.19624 19.1836 2.03843 18.3902C2 18.197 2 17.9647 2 17.5V14.8C2 13.1198 2 12.2798 2.32698 11.638C2.6146 11.0735 3.07354 10.6146 3.63803 10.327C4.27976 10 5.11984 10 6.8 10Z", width: 2 },
    Utilities: { viewBox: "0 0 24 24", d: "M6 6L10.5 10.5M6 6H3L2 3L3 2L6 3V6ZM19.259 2.74101L16.6314 5.36863C16.2354 5.76465 16.0373 5.96265 15.9632 6.19098C15.8979 6.39183 15.8979 6.60817 15.9632 6.80902C16.0373 7.03735 16.2354 7.23535 16.6314 7.63137L16.8686 7.86863C17.2646 8.26465 17.4627 8.46265 17.691 8.53684C17.8918 8.6021 18.1082 8.6021 18.309 8.53684C18.5373 8.46265 18.7354 8.26465 19.1314 7.86863L21.5893 5.41072C21.854 6.05488 22 6.76039 22 7.5C22 10.5376 19.5376 13 16.5 13C16.1338 13 15.7759 12.9642 15.4298 12.8959C14.9436 12.8001 14.7005 12.7521 14.5532 12.7668C14.3965 12.7824 14.3193 12.8059 14.1805 12.8802C14.0499 12.9501 13.919 13.081 13.657 13.343L6.5 20.5C5.67157 21.3284 4.32843 21.3284 3.5 20.5C2.67157 19.6716 2.67157 18.3284 3.5 17.5L10.657 10.343C10.919 10.081 11.0499 9.95005 11.1198 9.81949C11.1941 9.68068 11.2176 9.60347 11.2332 9.44681C11.2479 9.29945 11.1999 9.05638 11.1041 8.57024C11.0358 8.22406 11 7.86621 11 7.5C11 4.46243 13.4624 2 16.5 2C17.5055 2 18.448 2.26982 19.259 2.74101ZM12.0001 14.9999L17.5 20.4999C18.3284 21.3283 19.6716 21.3283 20.5 20.4999C21.3284 19.6715 21.3284 18.3283 20.5 17.4999L15.9753 12.9753C15.655 12.945 15.3427 12.8872 15.0408 12.8043C14.6517 12.6975 14.2249 12.7751 13.9397 13.0603L12.0001 14.9999Z", width: 2 },
    Entertainment: { viewBox: "0 0 24 24", d: "M9 3L8 8M16 3L15 8M22 8H2M6.8 21H17.2C18.8802 21 19.7202 21 20.362 20.673C20.9265 20.3854 21.3854 19.9265 21.673 19.362C22 18.7202 22 17.8802 22 16.2V7.8C22 6.11984 22 5.27976 21.673 4.63803C21.3854 4.07354 20.9265 3.6146 20.362 3.32698C19.7202 3 18.8802 3 17.2 3H6.8C5.11984 3 4.27976 3 3.63803 3.32698C3.07354 3.6146 2.6146 4.07354 2.32698 4.63803C2 5.27976 2 6.11984 2 7.8V16.2C2 17.8802 2 18.7202 2.32698 19.362C2.6146 19.9265 3.07354 20.3854 3.63803 20.673C4.27976 21 5.11984 21 6.8 21Z", width: 2 },
    Healthcare: { viewBox: "0 0 24 24", d: "M15.5 11.5H14.5L13 14.5L11 8.5L9.5 11.5H8.5M11.9932 5.13581C9.9938 2.7984 6.65975 2.16964 4.15469 4.31001C1.64964 6.45038 1.29697 10.029 3.2642 12.5604C4.75009 14.4724 8.97129 18.311 10.948 20.0749C11.3114 20.3991 11.4931 20.5613 11.7058 20.6251C11.8905 20.6805 12.0958 20.6805 12.2805 20.6251C12.4932 20.5613 12.6749 20.3991 13.0383 20.0749C15.015 18.311 19.2362 14.4724 20.7221 12.5604C22.6893 10.029 22.3797 6.42787 19.8316 4.31001C17.2835 2.19216 13.9925 2.7984 11.9932 5.13581Z", width: 2 },
    // Tracker icons (Figma: Tracker icon/…, System section), by tracker name. Used by Tracker card.
    "Look ahead": { viewBox: "0 0 24 24", d: "M17.5 6.5L6.5 17.5M8.5 10.5V6.5M6.5 8.5H10.5M13.5 15.5H17.5M7.8 21H16.2C17.8802 21 18.7202 21 19.362 20.673C19.9265 20.3854 20.3854 19.9265 20.673 19.362C21 18.7202 21 17.8802 21 16.2V7.8C21 6.11984 21 5.27976 20.673 4.63803C20.3854 4.07354 19.9265 3.6146 19.362 3.32698C18.7202 3 17.8802 3 16.2 3H7.8C6.11984 3 5.27976 3 4.63803 3.32698C4.07354 3.6146 3.6146 4.07354 3.32698 4.63803C3 5.27976 3 6.11984 3 7.8V16.2C3 17.8802 3 18.7202 3.32698 19.362C3.6146 19.9265 4.07354 20.3854 4.63803 20.673C5.27976 21 6.11984 21 7.8 21Z", width: 2 },
    "Spending watch": { viewBox: "0 0 24 24", d: "M17.7453 16C18.5362 14.8661 19 13.4872 19 12C19 11.4851 18.9444 10.9832 18.8389 10.5M6.25469 16C5.46381 14.8662 5 13.4872 5 12C5 8.13401 8.13401 5 12 5C12.4221 5 12.8355 5.03737 13.2371 5.10897M16.4999 7.5L11.9999 12M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12ZM13 12C13 12.5523 12.5523 13 12 13C11.4477 13 11 12.5523 11 12C11 11.4477 11.4477 11 12 11C12.5523 11 13 11.4477 13 12Z", width: 2 },
    "Saving goal": { viewBox: "0 0 24 24", d: "M16 8V5L19 2L20 4L22 5L19 8H16ZM16 8L12 11.9999M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2M17 12C17 14.7614 14.7614 17 12 17C9.23858 17 7 14.7614 7 12C7 9.23858 9.23858 7 12 7", width: 2 },
    "Pocket money": { viewBox: "0 0 24 24", d: "M8.46445 8.46448L4.92893 4.92896M4.92893 19.0711L8.46448 15.5355M15.5355 15.5355L19.0711 19.071M19.0711 4.92891L15.5355 8.46445M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12ZM17 12C17 14.7614 14.7614 17 12 17C9.23858 17 7 14.7614 7 12C7 9.23858 9.23858 7 12 7C14.7614 7 17 9.23858 17 12Z", width: 2 },
    // Setting icons (Figma: Setting list 483:3446), by setting title. Used by Setting row.
    "Set and forget": { viewBox: "0 0 24 24", d: "M22.7 11.5L20.7005 13.5L18.7 11.5M20.9451 13C20.9814 12.6717 21 12.338 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21C14.8273 21 17.35 19.6963 19 17.6573M12 7V12L15 14", width: 2 },
    "Loose cents": { viewBox: "0 0 24 24", d: "M13.5295 8.35186C12.9571 8.75995 12.2566 9 11.5 9C9.567 9 8 7.433 8 5.5C8 3.567 9.567 2 11.5 2C12.753 2 13.8522 2.65842 14.4705 3.64814M6 20.0872H8.61029C8.95063 20.0872 9.28888 20.1277 9.61881 20.2086L12.3769 20.8789C12.9753 21.0247 13.5988 21.0388 14.2035 20.9214L17.253 20.3281C18.0585 20.1712 18.7996 19.7854 19.3803 19.2205L21.5379 17.1217C22.154 16.5234 22.154 15.5524 21.5379 14.9531C20.9832 14.4134 20.1047 14.3527 19.4771 14.8103L16.9626 16.6449C16.6025 16.9081 16.1643 17.0498 15.7137 17.0498H13.2855L14.8311 17.0498C15.7022 17.0498 16.4079 16.3633 16.4079 15.5159V15.2091C16.4079 14.5055 15.9156 13.892 15.2141 13.7219L12.8286 13.1417C12.4404 13.0476 12.0428 13 11.6431 13C10.6783 13 8.93189 13.7988 8.93189 13.7988L6 15.0249M20 6.5C20 8.433 18.433 10 16.5 10C14.567 10 13 8.433 13 6.5C13 4.567 14.567 3 16.5 3C18.433 3 20 4.567 20 6.5ZM2 14.6L2 20.4C2 20.9601 2 21.2401 2.10899 21.454C2.20487 21.6422 2.35785 21.7951 2.54601 21.891C2.75992 22 3.03995 22 3.6 22H4.4C4.96005 22 5.24008 22 5.45399 21.891C5.64215 21.7951 5.79513 21.6422 5.89101 21.454C6 21.2401 6 20.9601 6 20.4V14.6C6 14.0399 6 13.7599 5.89101 13.546C5.79513 13.3578 5.64215 13.2049 5.45399 13.109C5.24008 13 4.96005 13 4.4 13L3.6 13C3.03995 13 2.75992 13 2.54601 13.109C2.35785 13.2049 2.20487 13.3578 2.10899 13.546C2 13.7599 2 14.0399 2 14.6Z", width: 2 },
    "Spending watch bonus": { viewBox: "0 0 24 24", d: "M7.86866 15.4599L7 22L11.5884 19.247C11.7381 19.1572 11.8129 19.1123 11.8928 19.0947C11.9634 19.0792 12.0366 19.0792 12.1072 19.0947C12.1871 19.1123 12.2619 19.1572 12.4116 19.247L17 22L16.1319 15.4571M16.4259 4.24888C16.5803 4.6224 16.8768 4.9193 17.25 5.0743L18.5589 5.61648C18.9325 5.77121 19.2292 6.06799 19.384 6.44154C19.5387 6.81509 19.5387 7.23481 19.384 7.60836L18.8422 8.91635C18.6874 9.29007 18.6872 9.71021 18.8427 10.0837L19.3835 11.3913C19.4602 11.5764 19.4997 11.7747 19.4997 11.975C19.4998 12.1752 19.4603 12.3736 19.3837 12.5586C19.3071 12.7436 19.1947 12.9118 19.0531 13.0534C18.9114 13.195 18.7433 13.3073 18.5582 13.3839L17.2503 13.9256C16.8768 14.0801 16.5799 14.3765 16.4249 14.7498L15.8827 16.0588C15.728 16.4323 15.4312 16.7291 15.0577 16.8838C14.6841 17.0386 14.2644 17.0386 13.8909 16.8838L12.583 16.342C12.2094 16.1877 11.7899 16.188 11.4166 16.3429L10.1077 16.8843C9.73434 17.0387 9.31501 17.0386 8.94178 16.884C8.56854 16.7293 8.27194 16.4329 8.11711 16.0598L7.57479 14.7504C7.42035 14.3769 7.12391 14.08 6.75064 13.925L5.44175 13.3828C5.06838 13.2282 4.77169 12.9316 4.61691 12.5582C4.46213 12.1849 4.46192 11.7654 4.61633 11.3919L5.1581 10.0839C5.31244 9.71035 5.31213 9.29079 5.15722 8.91746L4.61623 7.60759C4.53953 7.42257 4.50003 7.22426 4.5 7.02397C4.49997 6.82369 4.5394 6.62536 4.61604 6.44032C4.69268 6.25529 4.80504 6.08716 4.94668 5.94556C5.08832 5.80396 5.25647 5.69166 5.44152 5.61508L6.74947 5.07329C7.12265 4.91898 7.41936 4.6229 7.57448 4.25004L8.11664 2.94111C8.27136 2.56756 8.56813 2.27078 8.94167 2.11605C9.3152 1.96132 9.7349 1.96132 10.1084 2.11605L11.4164 2.65784C11.7899 2.81218 12.2095 2.81187 12.5828 2.65696L13.8922 2.11689C14.2657 1.96224 14.6853 1.96228 15.0588 2.11697C15.4322 2.27167 15.729 2.56837 15.8837 2.94182L16.426 4.25115L16.4259 4.24888Z", width: 2 },
    // Budget setup card feedback icons (Figma: check-verified-02, info-hexagon).
    "check-verified": { viewBox: "0 0 24 24", d: "M9 12L11 14L15.5 9.5M17.9012 4.99851C18.1071 5.49653 18.5024 5.8924 19.0001 6.09907L20.7452 6.82198C21.2433 7.02828 21.639 7.42399 21.8453 7.92206C22.0516 8.42012 22.0516 8.97974 21.8453 9.47781L21.1229 11.2218C20.9165 11.7201 20.9162 12.2803 21.1236 12.7783L21.8447 14.5218C21.9469 14.7685 21.9996 15.0329 21.9996 15.2999C21.9997 15.567 21.9471 15.8314 21.8449 16.0781C21.7427 16.3249 21.5929 16.549 21.4041 16.7378C21.2152 16.9266 20.991 17.0764 20.7443 17.1785L19.0004 17.9009C18.5023 18.1068 18.1065 18.5021 17.8998 18.9998L17.1769 20.745C16.9706 21.2431 16.575 21.6388 16.0769 21.8451C15.5789 22.0514 15.0193 22.0514 14.5212 21.8451L12.7773 21.1227C12.2792 20.9169 11.7198 20.9173 11.2221 21.1239L9.47689 21.8458C8.97912 22.0516 8.42001 22.0514 7.92237 21.8453C7.42473 21.6391 7.02925 21.2439 6.82281 20.7464L6.09972 19.0006C5.8938 18.5026 5.49854 18.1067 5.00085 17.9L3.25566 17.1771C2.75783 16.9709 2.36226 16.5754 2.15588 16.0777C1.94951 15.5799 1.94923 15.0205 2.1551 14.5225L2.87746 12.7786C3.08325 12.2805 3.08283 11.7211 2.8763 11.2233L2.15497 9.47678C2.0527 9.2301 2.00004 8.96568 2 8.69863C1.99996 8.43159 2.05253 8.16715 2.15472 7.92043C2.25691 7.67372 2.40671 7.44955 2.59557 7.26075C2.78442 7.07195 3.00862 6.92222 3.25537 6.8201L4.9993 6.09772C5.49687 5.89197 5.89248 5.4972 6.0993 5.00006L6.82218 3.25481C7.02848 2.75674 7.42418 2.36103 7.92222 2.15473C8.42027 1.94842 8.97987 1.94842 9.47792 2.15473L11.2218 2.87712C11.7199 3.08291 12.2793 3.08249 12.7771 2.87595L14.523 2.15585C15.021 1.94966 15.5804 1.9497 16.0784 2.15597C16.5763 2.36223 16.972 2.75783 17.1783 3.25576L17.9014 5.00153L17.9012 4.99851Z", width: 2 },
    "info-hexagon": { viewBox: "0 0 24 24", d: "M12 16V12M12 7.99999H12.01M3 7.94144V16.0585C3 16.4012 3 16.5725 3.05048 16.7253C3.09515 16.8605 3.16816 16.9846 3.26463 17.0893C3.37369 17.2076 3.52345 17.2908 3.82297 17.4572L11.223 21.5683C11.5066 21.7259 11.6484 21.8046 11.7985 21.8355C11.9315 21.8629 12.0685 21.8629 12.2015 21.8355C12.3516 21.8046 12.4934 21.7259 12.777 21.5683L20.177 17.4572C20.4766 17.2908 20.6263 17.2076 20.7354 17.0893C20.8318 16.9846 20.9049 16.8605 20.9495 16.7253C21 16.5725 21 16.4012 21 16.0585V7.94144C21 7.5988 21 7.42747 20.9495 7.27467C20.9049 7.1395 20.8318 7.01542 20.7354 6.91073C20.6263 6.79239 20.4766 6.70919 20.177 6.54279L12.777 2.43168C12.4934 2.27412 12.3516 2.19534 12.2015 2.16445C12.0685 2.13712 11.9315 2.13712 11.7985 2.16445C11.6484 2.19534 11.5066 2.27412 11.223 2.43167L3.82297 6.54279C3.52345 6.70919 3.37369 6.79239 3.26463 6.91073C3.16816 7.01542 3.09515 7.1395 3.05048 7.27467C3 7.42747 3 7.59879 3 7.94144Z", width: 2 }
  };
  var CATEGORIES = ["Groceries", "Dining", "Transportation", "Utilities", "Entertainment", "Healthcare"];
  var TRACKER_ICONS = ["Look ahead", "Spending watch", "Saving goal", "Pocket money"];
  var SETTING_ICONS = ["Set and forget", "Loose cents", "Spending watch bonus"];

  // Returns the icon as an inline SVG string. size: the box in px (the stroke scales with it, as in Figma).
  function iconSvg(name, size, className) {
    var ic = ICON_PATHS[name];
    if (!ic) return "";
    var vb = ic.viewBox.split(" ");
    var w = size || +vb[2], h = size ? size * (+vb[3] / +vb[2]) : +vb[3];
    return '<svg class="pui-icon' + (className ? " " + className : "") + '" width="' + w + '" height="' + h +
      '" viewBox="' + ic.viewBox + '" fill="none" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="' + ic.d + '" stroke="currentColor" stroke-width="' + ic.width + '" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  // Public: the icon assets, for consumers that place one on their own (e.g. a category list of their own).
  function Icon(props) {
    var p = props || {};
    var span = el("span", "pui-icon-wrap");
    span.innerHTML = iconSvg(p.name, p.size);
    return span;
  }

  // Icon button (Figma: Icon button 429:2448): an accent square with one white icon.
  // Large 36 (radius-item-large, plus) · Small 17 (radius-item-small, chevron). Swap the icon with `icon`.
  function IconButton(props) {
    var p = props || {};
    var small = p.size === "small";
    var btn = el("button", "pui-icon-button " + (small ? "pui-icon-button--small" : "pui-icon-button--large"));
    btn.type = "button";
    btn.setAttribute("aria-label", p.label || (small ? "Open" : "Add"));
    btn.innerHTML = iconSvg(p.icon || (small ? "chevron" : "plus"), small ? 6.72 : 26);
    if (typeof p.onClick === "function") btn.addEventListener("click", p.onClick);
    return btn;
  }

  // Progress bar (Figma: Progress bar 436:2537): spent so far of the budget, with 5 week markers.
  // value: share spent, 0–1 (fill width). The markers sit on top of fill and track alike.
  function ProgressBar(props) {
    var p = props || {};
    var v = Math.max(0, Math.min(1, p.value != null ? p.value : 0.675));
    var bar = el("div", "pui-progress-bar");
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute("aria-valuenow", String(Math.round(v * 100)));
    if (p.label) bar.setAttribute("aria-label", p.label);
    var fill = el("span", "pui-progress-bar__fill");
    fill.style.width = (v * 100) + "%";
    bar.appendChild(fill);
    for (var i = 0; i < 5; i++) bar.appendChild(el("span", "pui-progress-bar__marker"));
    return bar;
  }

  // Toggle (Figma: Toggle 445:2796): On (accent, knob right) / Off (muted, knob left). A real switch.
  function Toggle(props) {
    var p = props || {};
    var on = p.on !== false;
    var t = el("button", "pui-toggle" + (on ? " pui-toggle--on" : ""));
    t.type = "button";
    t.setAttribute("role", "switch");
    t.setAttribute("aria-checked", on ? "true" : "false");
    if (p.label) t.setAttribute("aria-label", p.label);
    t.appendChild(el("span", "pui-toggle__knob"));
    t.addEventListener("click", function () {
      on = !on;
      t.classList.toggle("pui-toggle--on", on);
      t.setAttribute("aria-checked", on ? "true" : "false");
      if (typeof p.onChange === "function") p.onChange(on);
    });
    return t;
  }

  // Chart / Month (Figma: Chart / Month 414:2508): one month of the Spending chart — a grey bar on the baseline and the
  // month under it. barHeight: the bar in px. freedUp: px from the baseline to the budget; the semi-black hatch fills
  // that height behind the bar, so it shows only above a bar that stayed under the budget. Bottom-aligned.
  function ChartMonth(props) {
    var p = props || {};
    var month = el("div", "pui-chart-month");
    var slot = el("div", "pui-chart-month__slot");
    if (p.freedUp) {
      var hatch = el("span", "pui-chart-month__freed-up");
      hatch.style.height = p.freedUp + "px";
      slot.appendChild(hatch);
    }
    slot.appendChild(Bar({ style: "secondary", height: p.barHeight || 0, label: p.ariaLabel }));
    month.appendChild(slot);
    month.appendChild(el("p", "pui-chart-month__label text-item-meta", p.month));
    return month;
  }

  // Spending chart (Figma: Spending chart 442:2805): six months of one category, with two dotted reference lines across
  // the bars, one meaning per colour on every screen (Hadar, 6 Dec): Highest (red) = avg. highest spend, Lowest (accent)
  // = avg. lowest spend. Each line sits on a white halo so its dots stay visible over the hatch. planned: the budget;
  // months under it show Freed up (semi-black hatch up to the budget's height); the budget itself has no line.
  // amount: the slider's amount on Manage your spending, a solid black line that follows it. Values are in money; the
  // chart scales them to its own height (default 108, as in Figma). `lines: false` hides the lines (e.g. Budget setup).
  // Height-flexible: bars stay on the baseline, lines keep their value.
  // Scale (Hadar, 5 Dec): the baseline is not 0 but a round number below the lowest value, so month-to-month
  // differences show.
  function niceStep(v) { var p10 = Math.pow(10, Math.floor(Math.log10(v))); return p10 / 2; }
  function SpendingChart(props) {
    var p = props || {};
    var months = (p.months || []).slice(0, 6);
    var height = p.height || 108;
    var LABEL = 22; // month label (16) + bar → month (space-item-large, 6)
    var TOP = 16;   // space-group-small above the tallest bar or line (Hadar, 6 Dec); the CSS pads the same
    var slotH = height - LABEL - TOP;
    var refs = [p.highest, p.lowest, p.planned];
    var values = months.map(function (m) { return m.value || 0; }).concat(refs.filter(function (v) { return v != null; }));
    var max = p.max != null ? p.max : Math.max.apply(null, values);
    var low = Math.min.apply(null, values);
    // Baseline: the largest round number (a multiple of half the top value's order of magnitude, e.g. 50 for 520)
    // at or below the lowest value minus half the spread; always below the lowest value, never below 0.
    var base = p.min;
    if (base == null) {
      var step = max > 0 ? niceStep(max) : 1;
      base = Math.floor((low - (max - low) / 2) / step) * step;
      if (base >= low) base -= step;
      base = Math.max(0, base);
    }
    var span = max - base;
    var px = function (v) {
      if (!span) return 0;
      var h = ((v - base) / span) * slotH;
      return Math.round(Math.max(0, Math.min(slotH, h)) * 100) / 100;
    };
    // edit (7 Dec): on an editable page the chart carries both marks, Freed up (planned) and the Amount line (amount);
    // edit false shows Freed up only, edit true the Amount line only. motion.chartIn / chartOut fade one for the other.
    var chart = el("div", "pui-spending-chart" + (p.edit === true ? " pui-spending-chart--edit" : p.edit === false ? " pui-spending-chart--view" : ""));
    chart.style.height = height + "px";
    chart.setAttribute("role", "img");
    if (p.ariaLabel) chart.setAttribute("aria-label", p.ariaLabel);
    months.forEach(function (m) {
      var under = p.planned != null && m.value < p.planned;
      chart.appendChild(ChartMonth({ month: m.month, barHeight: px(m.value), freedUp: under && m.freedUp !== false ? px(p.planned) : 0 }));
    });
    if (p.lines !== false) {
      var line = function (v, cls) {
        if (v == null) return;
        var l = el("span", "pui-spending-chart__line " + cls);
        l.style.bottom = (LABEL + px(v)) + "px";
        chart.appendChild(l);
      };
      line(p.highest, "pui-spending-chart__line--highest");
      line(p.lowest, "pui-spending-chart__line--lowest");
      // The slider's amount, drawn last so it paints over the dotted lines; outside the scale it stops at the edge.
      line(p.amount, "pui-spending-chart__line--amount");
    }
    return chart;
  }

  // Tracker insight box (Figma: Tracker insight box 438:2742 / Off 438:2735): the one insight on top of a tracker page.
  // Header (h3) + body (teaser body) with an optional arrow; a visual below takes any element (a Slot in Figma).
  // bottomPadding false: the visual runs to the bottom edge (e.g. a line chart).
  function TrackerInsightBox(props) {
    var p = props || {};
    var box = el("section", "pui-tracker-insight-box" + (p.bottomPadding === false ? " pui-tracker-insight-box--flush" : ""));
    var text = el("div", "pui-tracker-insight-box__text");
    text.appendChild(el("h3", "pui-tracker-insight-box__header text-heading-h3", p.header));
    var row = el("div", "pui-tracker-insight-box__body-row");
    row.appendChild(el("p", "pui-tracker-insight-box__body text-teaser-body", p.body));
    if (p.arrow !== false) row.appendChild(IconButton({ size: "small", label: p.arrowLabel || p.body, onClick: p.onArrow }));
    text.appendChild(row);
    box.appendChild(text);
    if (p.visual) {
      var visual = el("div", "pui-tracker-insight-box__visual");
      visual.appendChild(p.visual);
      box.appendChild(visual);
    }
    return box;
  }

  // Category row (Figma: Category row 436:2547): one category on a budget tracker page. Always 120 tall, content centred,
  // icon in the same place in both states. watched: amount, Progress bar, meta. Not watched: meta and an add button.
  function CategoryRow(props) {
    var p = props || {};
    var watched = p.state !== "notWatched";
    var row = el("div", "pui-category-row " + (watched ? "pui-category-row--watched" : "pui-category-row--not-watched"));
    var content = el("div", "pui-category-row__content");
    var iconBox = el("span", "pui-category-row__icon");
    iconBox.innerHTML = iconSvg(p.category, 24);
    content.appendChild(iconBox);
    var text = el("div", "pui-category-row__text");
    var title = el("div", "pui-category-row__title-row");
    title.appendChild(el("p", "pui-category-row__name text-item-title", p.name || p.category));
    if (watched && p.amount != null) title.appendChild(el("p", "pui-category-row__amount text-item-title", p.amount));
    text.appendChild(title);
    if (watched) text.appendChild(ProgressBar({ value: p.progress, label: p.progressLabel }));
    text.appendChild(el("p", "pui-category-row__meta text-item-meta", p.meta));
    content.appendChild(text);
    if (!watched) content.appendChild(IconButton({ size: "large", label: p.addLabel || ("Watch " + (p.name || p.category)), onClick: p.onAdd }));
    row.appendChild(content);
    if (typeof p.onClick === "function") { row.classList.add("pui-category-row--link"); row.addEventListener("click", p.onClick); }
    return row;
  }

  // Category list (Figma: Category list 437:2596): a title and Category rows, all gaps 24. Watched rows first.
  function CategoryList(props) {
    var p = props || {};
    var list = el("section", "pui-category-list");
    list.appendChild(el("h3", "pui-category-list__title text-heading-h3", p.title != null ? p.title : "Top spending categories"));
    (p.rows || []).forEach(function (r) { list.appendChild(CategoryRow(r)); });
    return list;
  }

  // Category tag (Figma: Category tag 442:2751): switches categories at the top of a category page.
  // budget "set" (filled) / "notSet" (outlined) × selected (icon shows, turns blue).
  function CategoryTag(props) {
    var p = props || {};
    var set = p.budget !== "notSet";
    var tag = el("button", "pui-category-tag pui-category-tag--" + (set ? "set" : "not-set") + (p.selected ? " pui-category-tag--selected" : ""));
    tag.type = "button";
    tag.setAttribute("aria-pressed", p.selected ? "true" : "false");
    if (p.selected) tag.insertAdjacentHTML("beforeend", iconSvg(p.category, 20, "pui-category-tag__icon"));
    tag.appendChild(el("span", "pui-category-tag__label text-dashboard-category-tag", p.label || p.category));
    if (typeof p.onClick === "function") tag.addEventListener("click", p.onClick);
    return tag;
  }

  // Amount slider (Figma: Amount slider 447:2883): the budget amount. value: share of the track, 0–1. zone "normal"
  // (accent fill) / "off" (light-red: the amount left the reasonable range). dragging: the knob's ring and shadow.
  // Static here: range, step and live dragging are behaviour, decided later.
  function AmountSlider(props) {
    var p = props || {};
    var off = p.zone === "off";
    var v = Math.max(0, Math.min(1, p.value != null ? p.value : 0.536));
    var s = el("div", "pui-amount-slider" + (off ? " pui-amount-slider--off" : "") + (p.dragging ? " pui-amount-slider--dragging" : ""));
    var tipRow = el("div", "pui-amount-slider__tooltip-row");
    var tip = el("div", "pui-amount-slider__tooltip");
    tip.appendChild(el("p", "pui-amount-slider__value text-item-amount-large", p.label));
    tip.appendChild(el("span", "pui-amount-slider__pointer"));
    tipRow.appendChild(tip);
    var track = el("div", "pui-amount-slider__track");
    track.setAttribute("role", "slider");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-valuenow", String(Math.round(v * 100)));
    if (p.label) track.setAttribute("aria-valuetext", p.label);
    // The fill's width follows --amount-slider-value in the CSS (it always reaches the knob).
    track.appendChild(el("span", "pui-amount-slider__fill"));
    track.appendChild(el("span", "pui-amount-slider__knob"));
    s.style.setProperty("--amount-slider-value", String(v));
    s.appendChild(tipRow);
    s.appendChild(track);
    return s;
  }

  // Budget setup card (Figma: Budget setup card 447:2915): Amount slider and feedback at the top, settings pinned to the
  // bottom. zone "normal" (check icon) / "off" (info icon, slider Off). Fills the height its container gives it.
  function budgetFeedback(off, title, body) {
    var content = el("div", "pui-budget-setup-card__feedback-content");
    var tr = el("div", "pui-budget-setup-card__title-row");
    tr.innerHTML = iconSvg(off ? "info-hexagon" : "check-verified", 24, "pui-budget-setup-card__icon");
    tr.appendChild(el("h3", "pui-budget-setup-card__title text-heading-h3", title));
    content.appendChild(tr);
    content.appendChild(el("p", "pui-budget-setup-card__body text-body", body));
    return content;
  }
  function BudgetSetupCard(props) {
    var p = props || {};
    var off = p.zone === "off";
    var card = el("section", "pui-budget-setup-card");
    var top = el("div", "pui-budget-setup-card__top");
    var sp = p.slider || {};
    top.appendChild(AmountSlider({ zone: off ? "off" : "normal", value: sp.value, label: sp.label, dragging: sp.dragging }));
    // Feedback: one content block (icon + title, body) in a grid cell, so an old and a new block can crossfade in
    // place when the zone changes (motion.updateBudgetCard, 7 Dec). Same look as before.
    var fb = el("div", "pui-budget-setup-card__feedback");
    fb.appendChild(budgetFeedback(off, p.title, p.body));
    top.appendChild(fb);
    card.appendChild(top);
    var settings = el("div", "pui-budget-setup-card__settings");
    settings.appendChild(el("hr", "pui-budget-setup-card__divider"));
    var row = el("label", "pui-budget-setup-card__notify");
    row.appendChild(el("span", "pui-budget-setup-card__notify-label text-item-title", p.notifyLabel != null ? p.notifyLabel : "Notify when something is off track"));
    row.appendChild(Toggle({ on: p.notify !== false, onChange: p.onNotifyChange, label: p.notifyLabel || "Notify when something is off track" }));
    settings.appendChild(row);
    card.appendChild(settings);
    return card;
  }

  // Device and host-app artwork, copied as drawn from Figma (iPhone X (or newer) 236:8882, Nav 260:9691).
  // Not our design, so copied as drawn: raw colours and sizes inside the SVGs are correct here,
  // except the Nav's icon and label colours, which are on tokens (muted / primary black).
  var STATUS_BAR_SVG = "<svg class=\"pui-status-bar__art\" width=\"428\" height=\"48\" viewBox=\"0 0 428 48\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M44.3208 32.7563C47.0088 32.7563 48.6055 30.6543 48.6055 27.0947C48.6055 25.7544 48.3491 24.6265 47.8584 23.7549C47.1479 22.3999 45.9248 21.6675 44.3794 21.6675C42.0796 21.6675 40.4536 23.2129 40.4536 25.3809C40.4536 27.417 41.9185 28.8965 43.9326 28.8965C45.1704 28.8965 46.1738 28.3179 46.6719 27.3145H46.6938C46.6938 27.3145 46.7231 27.3145 46.7305 27.3145C46.7451 27.3145 46.7964 27.3145 46.7964 27.3145C46.7964 29.7314 45.8809 31.1743 44.3354 31.1743C43.4272 31.1743 42.7241 30.6763 42.4824 29.8779H40.6001C40.915 31.6138 42.3872 32.7563 44.3208 32.7563ZM44.3867 27.395C43.1709 27.395 42.3066 26.5308 42.3066 25.3223C42.3066 24.1431 43.2148 23.2422 44.394 23.2422C45.5732 23.2422 46.4814 24.1577 46.4814 25.3516C46.4814 26.5308 45.5952 27.395 44.3867 27.395Z\" fill=\"#8E949A\"/><path d=\"M51.6966 32.6538C52.3924 32.6538 52.8685 32.1558 52.8685 31.4966C52.8685 30.8301 52.3924 30.3394 51.6966 30.3394C51.0081 30.3394 50.5247 30.8301 50.5247 31.4966C50.5247 32.1558 51.0081 32.6538 51.6966 32.6538ZM51.6966 27.1606C52.3924 27.1606 52.8685 26.6699 52.8685 26.0107C52.8685 25.3442 52.3924 24.8535 51.6966 24.8535C51.0081 24.8535 50.5247 25.3442 50.5247 26.0107C50.5247 26.6699 51.0081 27.1606 51.6966 27.1606Z\" fill=\"#8E949A\"/><path d=\"M59.7242 32.5H61.5333V30.5298H62.9615V28.9331H61.5333V21.9312H58.8673C56.9996 24.7437 55.5128 27.0947 54.5606 28.8452V30.5298H59.7242V32.5ZM56.3111 28.8672C57.5416 26.6992 58.6402 24.9634 59.651 23.4692H59.7535V28.9771H56.3111V28.8672Z\" fill=\"#8E949A\"/><path d=\"M66.9901 32.5H68.8798V21.9312H66.9975L64.2362 23.8647V25.6812L66.8656 23.8354H66.9901V32.5Z\" fill=\"#8E949A\"/><g filter=\"url(#filter0_f_236_8882)\"><mask id=\"stroke0_236_8882\" fill=\"white\"><path d=\"M153.669 27C153.669 18.7157 160.385 12 168.669 12H253.669C261.954 12 268.669 18.7157 268.669 27V27C268.669 35.2843 261.954 42 253.669 42H168.669C160.385 42 153.669 35.2843 153.669 27V27Z\"/></mask><path d=\"M168.669 42H253.669C261.954 42 268.669 35.2843 268.669 27V27C268.669 18.7157 261.954 12 253.669 12H168.669C160.385 12 153.669 18.7157 153.669 27V27C153.669 35.2843 160.385 42 168.669 42Z\" stroke-width=\"10.7809\" stroke=\"white\" stroke-opacity=\"0.39\" mask=\"url(#stroke0_236_8882)\"/></g><path d=\"M153.669 27C153.669 18.7157 160.385 12 168.669 12H253.669C261.954 12 268.669 18.7157 268.669 27V27C268.669 35.2843 261.954 42 253.669 42H168.669C160.385 42 153.669 35.2843 153.669 27V27Z\" fill=\"#23303B\"/><path d=\"M166.828 33.4966H173.414C174.306 33.4966 174.742 33.0539 174.742 32.0854V27.0077C174.742 26.1361 174.382 25.6864 173.642 25.6103V23.8671C173.642 21.259 171.934 20 170.121 20C168.309 20 166.6 21.259 166.6 23.8671V25.6449C165.922 25.7487 165.5 26.1914 165.5 27.0077V32.0854C165.5 33.0539 165.936 33.4966 166.828 33.4966ZM167.714 23.7218C167.714 21.9854 168.827 21.0653 170.121 21.0653C171.415 21.0653 172.528 21.9854 172.528 23.7218V25.6034L167.714 25.6103V23.7218Z\" fill=\"white\"/><g opacity=\"0.6\"><g style=\"mix-blend-mode:plus-darker\"><path d=\"M252 34C256.142 34 259.5 30.6421 259.5 26.5C259.5 22.3579 256.142 19 252 19C247.858 19 244.5 22.3579 244.5 26.5C244.5 30.6421 247.858 34 252 34Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"#262C2D\"/></g><path d=\"M252 31.1875C254.589 31.1875 256.688 29.0888 256.688 26.5C256.688 23.9112 254.589 21.8125 252 21.8125C249.411 21.8125 247.312 23.9112 247.312 26.5C247.312 29.0888 249.411 31.1875 252 31.1875Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"#121515\"/><path opacity=\"0.4\" d=\"M252 25.5625C252.518 25.5625 252.938 25.1428 252.938 24.625C252.938 24.1072 252.518 23.6875 252 23.6875C251.482 23.6875 251.062 24.1072 251.062 24.625C251.062 25.1428 251.482 25.5625 252 25.5625Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"#636F73\"/></g><mask id=\"stroke1_236_8882\" fill=\"white\"><path d=\"M382.672 24.001C382.672 22.5283 383.866 21.3344 385.339 21.3344H402.005C403.478 21.3344 404.672 22.5283 404.672 24.001V30.001C404.672 31.4738 403.478 32.6677 402.005 32.6677H385.339C383.866 32.6677 382.672 31.4738 382.672 30.001V24.001Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\"/></mask><path opacity=\"0.35\" d=\"M385.339 32.6677H402.005C403.478 32.6677 404.672 31.4738 404.672 30.001V24.001C404.672 22.5283 403.478 21.3344 402.005 21.3344H385.339C383.866 21.3344 382.672 22.5283 382.672 24.001V30.001C382.672 31.4738 383.866 32.6677 385.339 32.6677Z\" stroke-width=\"2\" stroke=\"#8E949A\" mask=\"url(#stroke1_236_8882)\"/><path opacity=\"0.4\" d=\"M405.672 25.0004V29.0004C406.477 28.6616 407 27.8735 407 27.0004C407 26.1272 406.477 25.3391 405.672 25.0004\" fill=\"#8E949A\"/><path d=\"M384.672 24.6677C384.672 23.9313 385.269 23.3344 386.005 23.3344H401.339C402.075 23.3344 402.672 23.9313 402.672 24.6677V29.3343C402.672 30.0707 402.075 30.6677 401.339 30.6677H386.005C385.269 30.6677 384.672 30.0707 384.672 29.3344V24.6677Z\" fill=\"#8E949A\"/><path d=\"M367.793 29.7338C369.069 28.6549 370.936 28.6549 372.212 29.7338C372.276 29.7918 372.314 29.8738 372.315 29.9603C372.317 30.0467 372.283 30.1303 372.222 30.1908L370.225 32.2064C370.166 32.2656 370.086 32.2982 370.003 32.2982C369.92 32.2982 369.84 32.2655 369.781 32.2064L367.783 30.1908C367.721 30.1301 367.688 30.0459 367.689 29.9594C367.691 29.8731 367.729 29.7916 367.793 29.7338ZM365.128 27.0443C367.876 24.4883 372.132 24.4882 374.88 27.0443C374.942 27.1042 374.978 27.1867 374.979 27.2728C374.979 27.359 374.945 27.4421 374.885 27.5033L373.729 28.6703C373.611 28.7891 373.419 28.7918 373.297 28.6761C372.394 27.859 371.22 27.4066 370.003 27.4066C368.786 27.4071 367.613 27.8595 366.711 28.6761C366.589 28.792 366.396 28.7894 366.277 28.6703L365.123 27.5033C365.062 27.4422 365.028 27.359 365.029 27.2728C365.03 27.1867 365.066 27.1042 365.128 27.0443ZM362.463 24.3617C366.678 20.3225 373.328 20.3223 377.543 24.3617C377.604 24.4216 377.638 24.5038 377.639 24.5892C377.639 24.6748 377.605 24.757 377.545 24.8177L376.389 25.9847C376.27 26.1042 376.077 26.1055 375.956 25.9877C374.35 24.4609 372.219 23.6099 370.003 23.6097C367.787 23.6097 365.655 24.4608 364.049 25.9877C363.928 26.1057 363.735 26.1044 363.616 25.9847L362.46 24.8177C362.4 24.757 362.366 24.6748 362.366 24.5892C362.367 24.5037 362.402 24.4216 362.463 24.3617Z\" fill=\"#8E949A\"/><path d=\"M351.672 24.0023C352.224 24.0023 352.672 24.45 352.672 25.0023V31.3353C352.672 31.8876 352.224 32.3353 351.672 32.3353H350.672C350.12 32.3353 349.672 31.8876 349.672 31.3353V25.0023C349.672 24.45 350.12 24.0023 350.672 24.0023H351.672ZM356.339 21.6683C356.891 21.6683 357.339 22.1161 357.339 22.6683V31.3353C357.339 31.8875 356.891 32.3353 356.339 32.3353H355.339C354.787 32.3353 354.339 31.8875 354.339 31.3353V22.6683C354.339 22.1161 354.787 21.6683 355.339 21.6683H356.339ZM342.339 28.3344C342.891 28.3344 343.339 28.7821 343.339 29.3344V31.3344C343.339 31.8866 342.891 32.3344 342.339 32.3344H341.339C340.787 32.3344 340.339 31.8866 340.339 31.3344V29.3344C340.339 28.7821 340.787 28.3344 341.339 28.3344H342.339ZM347.006 26.3344C347.558 26.3344 348.006 26.7821 348.006 27.3344V31.3344C348.006 31.8866 347.558 32.3344 347.006 32.3344H346.006C345.454 32.3344 345.006 31.8866 345.006 31.3344V27.3344C345.006 26.7821 345.454 26.3344 346.006 26.3344H347.006Z\" fill=\"#8E949A\"/><defs><filter id=\"filter0_f_236_8882\" x=\"149.669\" y=\"8\" width=\"123\" height=\"38\" filterUnits=\"userSpaceOnUse\" color-interpolation-filters=\"sRGB\"><feFlood flood-opacity=\"0\" result=\"BackgroundImageFix\"/><feBlend mode=\"normal\" in=\"SourceGraphic\" in2=\"BackgroundImageFix\" result=\"shape\"/><feGaussianBlur stdDeviation=\"2\" result=\"effect1_foregroundBlur_236_8882\"/></filter></defs></svg>";
  var NAV_SVG = "<svg class=\"pui-nav__art\" width=\"428\" height=\"86\" viewBox=\"47 63 428 86\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M47 63H475V114C475 133.33 459.33 149 440 149H82C62.67 149 47 133.33 47 114V63Z\" fill=\"url(#paint0_linear_260_9691)\"/><g filter=\"url(#filter0_d_260_9691)\"><path d=\"M63 86C63 73.2975 73.2975 63 86 63H436C448.703 63 459 73.2975 459 86V110C459 122.703 448.703 133 436 133H86C73.2974 133 63 122.703 63 110V86Z\" fill=\"#F9F9FB\" shape-rendering=\"crispEdges\"/><path d=\"M92.4167 94.75V103.417M97.2917 94.75V103.417M102.708 94.75V103.417M107.583 94.75V103.417M90.25 105.15L90.25 106.017C90.25 106.623 90.25 106.927 90.3681 107.158C90.4719 107.362 90.6377 107.528 90.8415 107.632C91.0732 107.75 91.3766 107.75 91.9833 107.75H108.017C108.623 107.75 108.927 107.75 109.158 107.632C109.362 107.528 109.528 107.362 109.632 107.158C109.75 106.927 109.75 106.623 109.75 106.017V105.15C109.75 104.543 109.75 104.24 109.632 104.008C109.528 103.804 109.362 103.639 109.158 103.535C108.927 103.417 108.623 103.417 108.017 103.417H91.9833C91.3766 103.417 91.0732 103.417 90.8415 103.535C90.6377 103.639 90.4719 103.804 90.3681 104.008C90.25 104.24 90.25 104.543 90.25 105.15ZM99.624 88.3336L91.6073 90.115C91.123 90.2227 90.8808 90.2765 90.7001 90.4067C90.5406 90.5216 90.4155 90.6776 90.3379 90.8582C90.25 91.0629 90.25 91.311 90.25 91.8071L90.25 93.0167C90.25 93.6234 90.25 93.9268 90.3681 94.1585C90.4719 94.3623 90.6377 94.5281 90.8415 94.6319C91.0732 94.75 91.3766 94.75 91.9833 94.75H108.017C108.623 94.75 108.927 94.75 109.158 94.6319C109.362 94.5281 109.528 94.3623 109.632 94.1585C109.75 93.9268 109.75 93.6234 109.75 93.0167V91.8071C109.75 91.311 109.75 91.0629 109.662 90.8582C109.585 90.6776 109.459 90.5216 109.3 90.4067C109.119 90.2765 108.877 90.2227 108.393 90.115L100.376 88.3336C100.236 88.3024 100.166 88.2868 100.095 88.2806C100.032 88.275 99.9683 88.275 99.9054 88.2806C99.8345 88.2868 99.7643 88.3024 99.624 88.3336Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"stroke:var(--color-text-muted)\"/><path d=\"M155.157 94.0479C154.537 94.49 153.778 94.75 152.958 94.75C150.864 94.75 149.167 93.0524 149.167 90.9584C149.167 88.8643 150.864 87.1667 152.958 87.1667C154.316 87.1667 155.507 87.88 156.176 88.9522M147 106.761H149.828C150.196 106.761 150.563 106.805 150.92 106.893L153.908 107.619C154.557 107.777 155.232 107.792 155.887 107.665L159.191 107.022C160.063 106.852 160.866 106.434 161.495 105.822L163.833 103.549C164.5 102.9 164.5 101.848 163.833 101.199C163.232 100.615 162.28 100.549 161.6 101.045L158.876 103.032C158.486 103.317 158.011 103.471 157.523 103.471H154.893L156.567 103.471C157.511 103.471 158.275 102.727 158.275 101.809V101.477C158.275 100.714 157.742 100.05 156.982 99.8654L154.398 99.2369C153.977 99.1349 153.546 99.0834 153.113 99.0834C152.068 99.0834 150.176 99.9487 150.176 99.9487L147 101.277M162.167 92.0417C162.167 94.1358 160.469 95.8334 158.375 95.8334C156.281 95.8334 154.583 94.1358 154.583 92.0417C154.583 89.9476 156.281 88.25 158.375 88.25C160.469 88.25 162.167 89.9476 162.167 92.0417ZM142.667 100.817L142.667 107.1C142.667 107.707 142.667 108.01 142.785 108.242C142.889 108.446 143.054 108.611 143.258 108.715C143.49 108.833 143.793 108.833 144.4 108.833H145.267C145.873 108.833 146.177 108.833 146.408 108.715C146.612 108.611 146.778 108.446 146.882 108.242C147 108.01 147 107.707 147 107.1V100.817C147 100.21 147 99.9066 146.882 99.6749C146.778 99.471 146.612 99.3053 146.408 99.2014C146.177 99.0834 145.873 99.0834 145.267 99.0834L144.4 99.0834C143.793 99.0834 143.49 99.0834 143.258 99.2014C143.054 99.3053 142.889 99.471 142.785 99.6749C142.667 99.9066 142.667 100.21 142.667 100.817Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"stroke:var(--color-text-muted)\"/><path d=\"M217.833 95.8334H196.167M196.167 93.8834L196.167 102.117C196.167 103.33 196.167 103.937 196.403 104.4C196.611 104.808 196.942 105.139 197.35 105.347C197.813 105.583 198.42 105.583 199.633 105.583L214.367 105.583C215.58 105.583 216.187 105.583 216.65 105.347C217.058 105.139 217.389 104.808 217.597 104.4C217.833 103.937 217.833 103.33 217.833 102.117V93.8834C217.833 92.6699 217.833 92.0632 217.597 91.5997C217.389 91.192 217.058 90.8606 216.65 90.6528C216.187 90.4167 215.58 90.4167 214.367 90.4167L199.633 90.4167C198.42 90.4167 197.813 90.4167 197.35 90.6528C196.942 90.8606 196.611 91.192 196.403 91.5997C196.167 92.0632 196.167 92.6699 196.167 93.8834Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"stroke:var(--color-text-muted)\"/><rect x=\"247.5\" y=\"80\" width=\"134\" height=\"36\" rx=\"12\" fill=\"#E1E1E1\"/><path d=\"M266.5 89.3333V106.667M273 91.5L260 104.5M275.167 98H257.833M273 104.5L260 91.5\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"stroke:var(--color-text-primary-black)\"/><path d=\"M286.745 103.5V93H288.605L291.905 97.86L295.175 93H297.05V103.5H295.31V95.745L291.89 100.8L288.485 95.775V103.5H286.745ZM302.668 103.68C301.918 103.68 301.248 103.515 300.658 103.185C300.078 102.845 299.623 102.38 299.293 101.79C298.963 101.2 298.798 100.52 298.798 99.75C298.798 98.98 298.958 98.3 299.278 97.71C299.608 97.12 300.063 96.66 300.643 96.33C301.223 95.99 301.888 95.82 302.638 95.82C303.388 95.82 304.053 95.99 304.633 96.33C305.213 96.66 305.663 97.12 305.983 97.71C306.313 98.3 306.478 98.98 306.478 99.75C306.478 100.52 306.318 101.2 305.998 101.79C305.678 102.38 305.228 102.845 304.648 103.185C304.068 103.515 303.408 103.68 302.668 103.68ZM302.668 102.135C303.078 102.135 303.443 102.035 303.763 101.835C304.083 101.625 304.333 101.345 304.513 100.995C304.693 100.635 304.783 100.22 304.783 99.75C304.783 99.28 304.688 98.87 304.498 98.52C304.318 98.16 304.068 97.88 303.748 97.68C303.428 97.47 303.058 97.365 302.638 97.365C302.218 97.365 301.848 97.465 301.528 97.665C301.208 97.865 300.958 98.145 300.778 98.505C300.598 98.865 300.508 99.28 300.508 99.75C300.508 100.22 300.598 100.635 300.778 100.995C300.968 101.345 301.223 101.625 301.543 101.835C301.873 102.035 302.248 102.135 302.668 102.135ZM307.934 103.5V96H309.509L309.584 97.065C309.824 96.665 310.134 96.36 310.514 96.15C310.904 95.93 311.349 95.82 311.849 95.82C312.449 95.82 312.959 95.94 313.379 96.18C313.809 96.42 314.134 96.795 314.354 97.305C314.584 97.805 314.699 98.46 314.699 99.27V103.5H313.019V99.66C313.019 99.06 312.949 98.6 312.809 98.28C312.679 97.95 312.489 97.72 312.239 97.59C311.999 97.46 311.714 97.395 311.384 97.395C310.824 97.385 310.389 97.57 310.079 97.95C309.769 98.33 309.614 98.875 309.614 99.585V103.5H307.934ZM319.746 103.68C319.016 103.68 318.366 103.515 317.796 103.185C317.236 102.845 316.791 102.38 316.461 101.79C316.141 101.2 315.981 100.52 315.981 99.75C315.981 98.98 316.146 98.3 316.476 97.71C316.806 97.12 317.256 96.66 317.826 96.33C318.406 95.99 319.066 95.82 319.806 95.82C320.476 95.82 321.081 95.995 321.621 96.345C322.161 96.685 322.586 97.18 322.896 97.83C323.216 98.48 323.376 99.255 323.376 100.155H317.721C317.771 100.785 318.001 101.28 318.411 101.64C318.831 102 319.326 102.18 319.896 102.18C320.356 102.18 320.736 102.08 321.036 101.88C321.336 101.67 321.571 101.4 321.741 101.07L323.226 101.7C323.016 102.1 322.746 102.45 322.416 102.75C322.096 103.05 321.711 103.28 321.261 103.44C320.821 103.6 320.316 103.68 319.746 103.68ZM317.826 98.865H321.561C321.531 98.505 321.426 98.21 321.246 97.98C321.066 97.74 320.846 97.56 320.586 97.44C320.326 97.32 320.051 97.26 319.761 97.26C319.481 97.26 319.196 97.32 318.906 97.44C318.626 97.55 318.386 97.725 318.186 97.965C317.986 98.205 317.866 98.505 317.826 98.865ZM325.569 106.68C325.329 106.68 325.059 106.635 324.759 106.545C324.469 106.455 324.189 106.34 323.919 106.2L324.549 104.835C324.739 104.925 324.914 104.995 325.074 105.045C325.234 105.105 325.364 105.135 325.464 105.135C325.704 105.135 325.904 105.07 326.064 104.94C326.234 104.82 326.369 104.64 326.469 104.4L326.874 103.44L323.544 96H325.374L327.654 101.52L329.889 96H331.719L328.239 104.295C328.029 104.775 327.814 105.195 327.594 105.555C327.384 105.915 327.119 106.19 326.799 106.38C326.479 106.58 326.069 106.68 325.569 106.68ZM336.652 103.5V93H338.512L341.812 97.86L345.082 93H346.957V103.5H345.217V95.745L341.797 100.8L338.392 95.775V103.5H336.652ZM349.23 103.5V96H350.895V103.5H349.23ZM350.07 94.575C349.8 94.575 349.565 94.48 349.365 94.29C349.175 94.09 349.08 93.855 349.08 93.585C349.08 93.315 349.175 93.085 349.365 92.895C349.565 92.705 349.8 92.61 350.07 92.61C350.34 92.61 350.57 92.705 350.76 92.895C350.96 93.085 351.06 93.315 351.06 93.585C351.06 93.855 350.96 94.09 350.76 94.29C350.57 94.48 350.34 94.575 350.07 94.575ZM352.875 103.5V96H354.45L354.525 97.065C354.765 96.665 355.075 96.36 355.455 96.15C355.845 95.93 356.29 95.82 356.79 95.82C357.39 95.82 357.9 95.94 358.32 96.18C358.75 96.42 359.075 96.795 359.295 97.305C359.525 97.805 359.64 98.46 359.64 99.27V103.5H357.96V99.66C357.96 99.06 357.89 98.6 357.75 98.28C357.62 97.95 357.43 97.72 357.18 97.59C356.94 97.46 356.655 97.395 356.325 97.395C355.765 97.385 355.33 97.57 355.02 97.95C354.71 98.33 354.555 98.875 354.555 99.585V103.5H352.875ZM364.312 103.68C363.632 103.68 363.037 103.52 362.527 103.2C362.027 102.87 361.632 102.41 361.342 101.82C361.062 101.23 360.922 100.54 360.922 99.75C360.922 98.95 361.062 98.26 361.342 97.68C361.632 97.09 362.027 96.635 362.527 96.315C363.037 95.985 363.632 95.82 364.312 95.82C364.832 95.82 365.292 95.935 365.692 96.165C366.092 96.385 366.422 96.7 366.682 97.11V93H368.347V103.5H366.757L366.697 102.36C366.447 102.78 366.117 103.105 365.707 103.335C365.307 103.565 364.842 103.68 364.312 103.68ZM364.732 102.15C365.102 102.15 365.432 102.055 365.722 101.865C366.012 101.665 366.237 101.395 366.397 101.055C366.567 100.705 366.662 100.305 366.682 99.855V99.645C366.662 99.195 366.567 98.8 366.397 98.46C366.237 98.11 366.012 97.84 365.722 97.65C365.432 97.46 365.097 97.365 364.717 97.365C364.317 97.365 363.957 97.465 363.637 97.665C363.327 97.865 363.082 98.145 362.902 98.505C362.732 98.865 362.647 99.28 362.647 99.75C362.647 100.22 362.737 100.635 362.917 100.995C363.097 101.355 363.342 101.64 363.652 101.85C363.972 102.05 364.332 102.15 364.732 102.15Z\" style=\"fill:var(--color-text-primary-black)\"/><path d=\"M423.083 90.4166C423.083 91.015 422.598 91.5 422 91.5C421.402 91.5 420.917 91.015 420.917 90.4166C420.917 89.8183 421.402 89.3333 422 89.3333C422.598 89.3333 423.083 89.8183 423.083 90.4166ZM423.083 98C423.083 98.5983 422.598 99.0833 422 99.0833C421.402 99.0833 420.917 98.5983 420.917 98C420.917 97.4017 421.402 96.9166 422 96.9166C422.598 96.9166 423.083 97.4017 423.083 98ZM423.083 105.583C423.083 106.182 422.598 106.667 422 106.667C421.402 106.667 420.917 106.182 420.917 105.583C420.917 104.985 421.402 104.5 422 104.5C422.598 104.5 423.083 104.985 423.083 105.583ZM430.667 90.4166C430.667 91.015 430.182 91.5 429.583 91.5C428.985 91.5 428.5 91.015 428.5 90.4166C428.5 89.8183 428.985 89.3333 429.583 89.3333C430.182 89.3333 430.667 89.8183 430.667 90.4166ZM430.667 98C430.667 98.5983 430.182 99.0833 429.583 99.0833C428.985 99.0833 428.5 98.5983 428.5 98C428.5 97.4017 428.985 96.9166 429.583 96.9166C430.182 96.9166 430.667 97.4017 430.667 98ZM430.667 105.583C430.667 106.182 430.182 106.667 429.583 106.667C428.985 106.667 428.5 106.182 428.5 105.583C428.5 104.985 428.985 104.5 429.583 104.5C430.182 104.5 430.667 104.985 430.667 105.583ZM415.5 90.4166C415.5 91.015 415.015 91.5 414.417 91.5C413.818 91.5 413.333 91.015 413.333 90.4166C413.333 89.8183 413.818 89.3333 414.417 89.3333C415.015 89.3333 415.5 89.8183 415.5 90.4166ZM415.5 98C415.5 98.5983 415.015 99.0833 414.417 99.0833C413.818 99.0833 413.333 98.5983 413.333 98C413.333 97.4017 413.818 96.9166 414.417 96.9166C415.015 96.9166 415.5 97.4017 415.5 98ZM415.5 105.583C415.5 106.182 415.015 106.667 414.417 106.667C413.818 106.667 413.333 106.182 413.333 105.583C413.333 104.985 413.818 104.5 414.417 104.5C415.015 104.5 415.5 104.985 415.5 105.583Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"stroke:var(--color-text-muted)\"/></g><defs><filter id=\"filter0_d_260_9691\" x=\"0\" y=\"0\" width=\"522\" height=\"196\" filterUnits=\"userSpaceOnUse\" color-interpolation-filters=\"sRGB\"><feFlood flood-opacity=\"0\" result=\"BackgroundImageFix\"/><feColorMatrix in=\"SourceAlpha\" type=\"matrix\" values=\"0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0\" result=\"hardAlpha\"/><feMorphology radius=\"19\" operator=\"dilate\" in=\"SourceAlpha\" result=\"effect1_dropShadow_260_9691\"/><feOffset/><feGaussianBlur stdDeviation=\"22\"/><feComposite in2=\"hardAlpha\" operator=\"out\"/><feColorMatrix type=\"matrix\" values=\"0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.15 0\"/><feBlend mode=\"normal\" in2=\"BackgroundImageFix\" result=\"effect1_dropShadow_260_9691\"/><feBlend mode=\"normal\" in=\"SourceGraphic\" in2=\"effect1_dropShadow_260_9691\" result=\"shape\"/></filter><linearGradient id=\"paint0_linear_260_9691\" x1=\"261\" y1=\"63\" x2=\"261\" y2=\"149\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#D9D9D9\" stop-opacity=\"0\"/><stop offset=\"0.836538\" stop-color=\"white\"/></linearGradient></defs></svg>";

  // Phone status bar (time, island, signal, wifi, battery). Top of every screen.
  function StatusBar() {
    var bar = el("div", "pui-status-bar");
    bar.setAttribute("aria-hidden", "true");
    bar.innerHTML = STATUS_BAR_SVG;
    return bar;
  }

  // The bank app's bottom nav: a static picture, nothing clickable. Dashboards only.
  // Scroll hide/show is the page's job (see Nav README); this builds the still state.
  function Nav() {
    var nav = el("div", "pui-nav");
    nav.setAttribute("aria-hidden", "true");
    nav.innerHTML = NAV_SVG;
    return nav;
  }


  // ---- Pocket money setup (1 Dec) ----

  // Amount input (Figma: Amount input 483:3270): the minimum balance to keep, and feedback under it.
  // state "fits" (check icon) / "above" / "below" (info icon + "Reset to normal" = back to our recommendation).
  // Static: the field shows the amount and a caret; typing is the page's job.
  function AmountInput(props) {
    var p = props || {};
    var state = p.state === "above" || p.state === "below" ? p.state : "fits";
    var off = state !== "fits";
    var wrap = el("div", "pui-amount-input pui-amount-input--" + state);
    var field = el("div", "pui-amount-input__field");
    field.appendChild(el("span", "pui-amount-input__amount", p.amount != null ? p.amount : "$25"));
    field.appendChild(el("span", "pui-amount-input__caret"));
    wrap.appendChild(field);
    var row = el("div", "pui-amount-input__feedback");
    var status = el("div", "pui-amount-input__status");
    status.innerHTML = iconSvg(off ? "info-hexagon" : "check-verified", 24, "pui-amount-input__icon");
    var labels = { fits: "Fits your normal", above: "Above your normal", below: "Below your normal" };
    status.appendChild(el("p", "pui-amount-input__label text-heading-h3", p.label != null ? p.label : labels[state]));
    row.appendChild(status);
    if (off) {
      var reset = el("button", "pui-amount-input__reset", p.resetLabel != null ? p.resetLabel : "Reset to normal");
      reset.type = "button";
      if (typeof p.onReset === "function") reset.addEventListener("click", p.onReset);
      row.appendChild(reset);
    }
    wrap.appendChild(row);
    return wrap;
  }

  // Setting row (Figma: Setting row 482:3238): one saving setting with a Toggle. Same card as Category row (Watched);
  // height follows the text (meta wraps).
  function SettingRow(props) {
    var p = props || {};
    var row = el("div", "pui-setting-row");
    var icon = el("span", "pui-setting-row__icon");
    // The icon follows the setting's title; a setting without one yet shows the Groceries placeholder.
    icon.innerHTML = iconSvg(p.icon || (SETTING_ICONS.indexOf(p.title) > -1 ? p.title : "Groceries"), 24);
    row.appendChild(icon);
    var text = el("div", "pui-setting-row__text");
    text.appendChild(el("p", "pui-setting-row__title text-item-title", p.title));
    text.appendChild(el("p", "pui-setting-row__meta text-item-meta", p.meta));
    row.appendChild(text);
    row.appendChild(Toggle({ on: p.on !== false, onChange: p.onChange, label: p.title }));
    return row;
  }

  // Setting list (Figma: Setting list 483:3446): Setting rows, gap 16.
  function SettingList(props) {
    var p = props || {};
    var list = el("div", "pui-setting-list");
    (p.rows || []).forEach(function (r) { list.appendChild(SettingRow(r)); });
    return list;
  }

  // iOS numeric keyboard (Figma: NumericKeyboard, Apple iOS kit; stretched 390 → 428). Device artwork, copied as drawn.
  var KEYBOARD_SVG = "<svg class=\"pui-keyboard__art\" width=\"428\" height=\"290\" viewBox=\"0 0 428 290\" fill=\"none\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\"><defs><filter id=\"pui-kb-key-shadow\" x=\"-1%\" y=\"0\" width=\"102%\" height=\"104%\" color-interpolation-filters=\"sRGB\"><feOffset dy=\"1\" in=\"SourceAlpha\"/><feColorMatrix type=\"matrix\" values=\"0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.3 0\"/><feBlend mode=\"normal\" in=\"SourceGraphic\"/></filter></defs><rect width=\"428\" height=\"290\" fill=\"#D1D3D9\"/><rect x=\"147\" y=\"277\" width=\"134\" height=\"5\" rx=\"2.5\" fill=\"black\"/><g filter=\"url(#pui-kb-key-shadow)\" fill=\"white\"><rect x=\"6\" y=\"6\" width=\"135.333\" height=\"46\" rx=\"4.6\"/><rect x=\"146.333\" y=\"6\" width=\"135.333\" height=\"46\" rx=\"4.6\"/><rect x=\"286.667\" y=\"6\" width=\"135.333\" height=\"46\" rx=\"4.6\"/><rect x=\"6\" y=\"59\" width=\"135.333\" height=\"46\" rx=\"4.6\"/><rect x=\"146.333\" y=\"59\" width=\"135.333\" height=\"46\" rx=\"4.6\"/><rect x=\"286.667\" y=\"59\" width=\"135.333\" height=\"46\" rx=\"4.6\"/><rect x=\"6\" y=\"112\" width=\"135.333\" height=\"46\" rx=\"4.6\"/><rect x=\"146.333\" y=\"112\" width=\"135.333\" height=\"46\" rx=\"4.6\"/><rect x=\"286.667\" y=\"112\" width=\"135.333\" height=\"46\" rx=\"4.6\"/><rect x=\"146.333\" y=\"165\" width=\"135.333\" height=\"46\" rx=\"4.6\"/></g><g fill=\"black\"><path d=\"M73.8784 30V14.7168H73.8296L69.1665 18.0737V15.7544L73.854 12.3853H76.0024V30H73.8784Z\"/><path d=\"M201.35 44.75H202.898L203.42 43.041H205.906L206.428 44.75H207.981L205.53 37.7041H203.796L201.35 44.75ZM204.621 39.1104H204.709L205.569 41.9375H203.757L204.621 39.1104ZM211.177 44.75H214.341C215.845 44.75 216.778 43.9736 216.778 42.7383V42.7285C216.778 41.8252 216.099 41.127 215.166 41.0537V40.9658C215.889 40.8584 216.441 40.209 216.441 39.4668V39.457C216.441 38.373 215.625 37.7041 214.258 37.7041H211.177V44.75ZM213.882 38.7979C214.585 38.7979 214.99 39.1396 214.99 39.7109V39.7207C214.99 40.3018 214.556 40.6338 213.76 40.6338H212.652V38.7979H213.882ZM213.931 41.6055C214.8 41.6055 215.274 41.957 215.274 42.6113V42.6211C215.274 43.29 214.815 43.6514 213.965 43.6514H212.652V41.6055H213.931ZM223.104 44.9307C224.803 44.9307 226.009 43.9248 226.16 42.4502L226.165 42.3965H224.73L224.72 42.4355C224.564 43.1875 223.953 43.6807 223.109 43.6807C221.995 43.6807 221.307 42.7432 221.307 41.2295V41.2197C221.307 39.7061 221.995 38.7734 223.104 38.7734C223.944 38.7734 224.573 39.3105 224.725 40.1016V40.1357H226.16V40.0771C226.024 38.5879 224.774 37.5234 223.104 37.5234C221.058 37.5234 219.798 38.9346 219.798 41.2197V41.2295C219.798 43.5146 221.063 44.9307 223.104 44.9307Z\"/><path d=\"M208.072 17.4634C208.072 14.3872 210.562 12.0923 213.882 12.0923C217.031 12.0923 219.51 14.2285 219.51 16.9263C219.51 18.8916 218.618 20.3564 215.677 23.396L211.221 27.998V28.0469H219.802V30H208.181V28.4863L214.383 21.9556C216.751 19.4653 217.312 18.5254 217.312 17.0605C217.312 15.3638 215.762 14.0088 213.821 14.0088C211.758 14.0088 210.196 15.498 210.196 17.4634V17.4756H208.072V17.4634Z\"/><path d=\"M343.182 44.75H345.956C348.065 44.75 349.261 43.4609 349.261 41.1855V41.1758C349.261 38.9688 348.051 37.7041 345.956 37.7041H343.182V44.75ZM344.657 43.5342V38.9199H345.721C347.001 38.9199 347.758 39.75 347.758 41.2002V41.21C347.758 42.7139 347.025 43.5342 345.721 43.5342H344.657ZM352.663 44.75H357.331V43.5342H354.137V41.752H357.15V40.6191H354.137V38.9199H357.331V37.7041H352.663V44.75ZM360.884 44.75H362.358V41.9766H365.224V40.8096H362.358V38.9199H365.498V37.7041H360.884V44.75Z\"/><path d=\"M351.786 21.8701V20.0146H353.898C355.925 20.0146 357.341 18.7085 357.341 16.9263C357.341 15.1807 356.156 13.9966 353.923 13.9966C351.896 13.9966 350.553 15.1562 350.358 16.9995H348.246C348.49 14.0088 350.712 12.0923 354.02 12.0923C357.17 12.0923 359.55 13.9844 359.55 16.6333C359.55 18.8428 358.134 20.4297 355.937 20.8203V20.8691C358.598 21.0278 360.307 22.6758 360.307 25.1538C360.307 28.1812 357.548 30.293 354.094 30.293C350.407 30.293 348.051 28.2544 347.892 25.3369H350.004C350.199 27.1436 351.701 28.3887 354.069 28.3887C356.401 28.3887 358.073 27.0703 358.073 25.2271C358.073 23.1519 356.51 21.8701 353.996 21.8701H351.786Z\"/><path d=\"M66.1094 97.9307C68.0332 97.9307 69.2344 96.7588 69.2344 94.8887V93.9951H66.2754V95.0693H67.7988L67.7939 95.2012C67.7646 96.0898 67.1006 96.6807 66.1338 96.6807C64.9717 96.6807 64.2344 95.7383 64.2344 94.21V94.2002C64.2344 92.7012 64.9375 91.7734 66.0752 91.7734C66.9004 91.7734 67.501 92.1885 67.7012 92.8867L67.7109 92.9355H69.1758L69.166 92.8867C68.9561 91.4805 67.7402 90.5234 66.0752 90.5234C64.0244 90.5234 62.7305 91.9541 62.7305 94.2148V94.2246C62.7305 96.5195 64.0146 97.9307 66.1094 97.9307ZM72.6504 97.75H74.125V94.7812H77.2988V97.75H78.7734V90.7041H77.2988V93.5654H74.125V90.7041H72.6504V97.75ZM82.4824 97.75H83.957V90.7041H82.4824V97.75Z\"/><path d=\"M75.7339 83V79.3379H66.8838V77.3481C68.3853 74.5649 70.4482 71.3545 74.6108 65.3853H77.8579V77.4092H80.3481V79.3379H77.8579V83H75.7339ZM69.0566 77.3604V77.4092H75.7339V67.2163H75.6973C72.3647 71.9771 70.4482 74.9189 69.0566 77.3604Z\"/><path d=\"M205.051 97.9307C206.574 97.9307 207.458 97.0664 207.458 95.582V90.7041H205.984V95.5723C205.984 96.2803 205.656 96.6562 205.031 96.6562C204.455 96.6562 204.133 96.2754 204.104 95.7334V95.7041H202.673V95.7432C202.712 97.0664 203.596 97.9307 205.051 97.9307ZM211.172 97.75H212.647V95.5967L213.345 94.7568L215.391 97.75H217.158L214.409 93.79L216.978 90.7041H215.337L212.735 93.8682H212.647V90.7041H211.172V97.75ZM220.272 97.75H224.881V96.5342H221.746V90.7041H220.272V97.75Z\"/><path d=\"M214.004 83.293C210.635 83.293 208.145 81.1934 207.962 78.1904H210.122C210.318 80.0703 211.917 81.3643 214.029 81.3643C216.421 81.3643 218.081 79.7041 218.081 77.3359C218.081 74.9678 216.409 73.271 214.065 73.271C212.417 73.271 211.013 74.0156 210.293 75.2485H208.23L209.195 65.3853H219.278V67.3384H211.001L210.464 73.0757H210.513C211.306 72.0137 212.771 71.3789 214.456 71.3789C217.837 71.3789 220.279 73.8569 220.279 77.2749C220.279 80.8149 217.678 83.293 214.004 83.293Z\"/><path d=\"M340.707 97.75H342.02V92.9551H342.118L343.925 97.75H344.847L346.654 92.9551H346.752V97.75H348.065V90.7041H346.376L344.432 95.8604H344.344L342.396 90.7041H340.707V97.75ZM351.779 97.75H353.19V93.2432H353.268L356.53 97.75H357.751V90.7041H356.34V95.1914H356.261L353.01 90.7041H351.779V97.75ZM364.546 97.9307C366.626 97.9307 367.934 96.5049 367.934 94.2295V94.2197C367.934 91.9443 366.621 90.5234 364.546 90.5234C362.47 90.5234 361.152 91.9395 361.152 94.2197V94.2295C361.152 96.5049 362.451 97.9307 364.546 97.9307ZM364.546 96.6807C363.384 96.6807 362.656 95.7188 362.656 94.2295V94.2197C362.656 92.7256 363.398 91.7734 364.546 91.7734C365.688 91.7734 366.43 92.7256 366.43 94.2197V94.2295C366.43 95.7188 365.693 96.6807 364.546 96.6807Z\"/><path d=\"M354.484 83.3052C351.847 83.3052 349.748 81.877 348.661 79.3379C348.075 77.9829 347.795 76.396 347.795 74.4917C347.795 68.5591 350.322 65.0801 354.631 65.0801C357.621 65.0801 359.916 66.8745 360.478 69.6455H358.244C357.768 68.0464 356.352 67.021 354.606 67.021C351.664 67.021 349.992 69.6333 349.919 74.3208H349.955C350.749 72.5996 352.69 71.4644 354.875 71.4644C358.232 71.4644 360.722 73.9424 360.722 77.2871C360.722 80.7661 358.097 83.3052 354.484 83.3052ZM354.46 81.3521C356.706 81.3521 358.488 79.582 358.488 77.3604C358.488 75.0532 356.828 73.3931 354.496 73.3931C352.165 73.3931 350.444 75.0532 350.444 77.2993C350.444 79.5576 352.201 81.3521 354.46 81.3521Z\"/><path d=\"M57.1992 150.75H58.6738V148.528H60.1045C61.5889 148.528 62.5801 147.571 62.5801 146.121V146.111C62.5801 144.661 61.5889 143.704 60.1045 143.704H57.1992V150.75ZM59.7432 144.871C60.5879 144.871 61.0859 145.315 61.0859 146.116V146.126C61.0859 146.927 60.5879 147.376 59.7432 147.376H58.6738V144.871H59.7432ZM69.0186 150.931C69.4727 150.931 69.8926 150.862 70.2686 150.73L70.8057 151.448H72.1777L71.2305 150.184C71.9824 149.549 72.4072 148.528 72.4072 147.229V147.22C72.4072 144.944 71.0938 143.523 69.0186 143.523C66.9434 143.523 65.625 144.939 65.625 147.22V147.229C65.625 149.505 66.9238 150.931 69.0186 150.931ZM69.0186 149.681C67.8564 149.681 67.1289 148.719 67.1289 147.229V147.22C67.1289 145.726 67.8711 144.773 69.0186 144.773C70.1611 144.773 70.9033 145.726 70.9033 147.22V147.229C70.9033 147.991 70.708 148.611 70.3662 149.041L69.9121 148.431H68.54L69.4434 149.632C69.3066 149.666 69.165 149.681 69.0186 149.681ZM75.8086 150.75H77.2832V148.172H78.4893L79.8027 150.75H81.4727L79.9883 147.952C80.7939 147.635 81.2627 146.858 81.2627 145.955V145.945C81.2627 144.559 80.3447 143.704 78.7432 143.704H75.8086V150.75ZM77.2832 147.098V144.856H78.5625C79.2998 144.856 79.7539 145.296 79.7539 145.975V145.984C79.7539 146.678 79.3193 147.098 78.582 147.098H77.2832ZM87.2715 150.931C89.0293 150.931 90.1133 150.047 90.1133 148.65V148.646C90.1133 147.547 89.4639 146.951 87.9746 146.644L87.2275 146.492C86.3975 146.321 86.0557 146.048 86.0557 145.589V145.584C86.0557 145.057 86.5391 144.725 87.2666 144.72C88.0088 144.72 88.4971 145.071 88.5801 145.574L88.5898 145.633H89.9766L89.9717 145.569C89.8789 144.393 88.9121 143.523 87.2666 143.523C85.7041 143.523 84.5811 144.388 84.5811 145.696V145.701C84.5811 146.771 85.2109 147.454 86.6758 147.752L87.418 147.903C88.292 148.084 88.6387 148.343 88.6387 148.807V148.812C88.6387 149.354 88.0967 149.729 87.3105 149.729C86.4854 149.729 85.9141 149.373 85.8604 148.846L85.8555 148.797H84.4346L84.4395 148.875C84.5225 150.125 85.5869 150.931 87.2715 150.931Z\"/><path d=\"M69.1055 136L77.0767 120.387V120.338H67.5918V118.385H79.2495V120.424L71.4126 136H69.1055Z\"/><path d=\"M203.684 150.75H205.158V144.92H207.273V143.704H201.57V144.92H203.684V150.75ZM213.526 150.931C215.342 150.931 216.475 149.881 216.475 148.318V143.704H215V148.187C215 149.1 214.473 149.681 213.526 149.681C212.578 149.681 212.046 149.1 212.046 148.187V143.704H210.572V148.318C210.572 149.886 211.719 150.931 213.526 150.931ZM222.03 150.75H223.846L226.195 143.704H224.534L222.982 149.109H222.894L221.336 143.704H219.681L222.03 150.75Z\"/><path d=\"M213.821 136.293C210.098 136.293 207.437 134.181 207.437 131.239C207.437 129.042 208.95 127.235 211.221 126.71V126.662C209.317 126.076 208.133 124.574 208.133 122.719C208.133 120.058 210.55 118.092 213.821 118.092C217.117 118.092 219.497 120.045 219.497 122.731C219.497 124.562 218.338 126.051 216.421 126.662V126.71C218.704 127.248 220.218 129.054 220.218 131.239C220.218 134.193 217.556 136.293 213.821 136.293ZM213.821 134.376C216.25 134.376 217.971 132.997 217.971 131.081C217.971 129.14 216.25 127.772 213.821 127.772C211.404 127.772 209.671 129.152 209.671 131.081C209.671 132.997 211.404 134.376 213.821 134.376ZM213.821 125.844C215.872 125.844 217.324 124.635 217.324 122.926C217.324 121.193 215.884 119.984 213.821 119.984C211.758 119.984 210.318 121.205 210.318 122.926C210.318 124.635 211.758 125.844 213.821 125.844Z\"/><path d=\"M337.846 150.75H339.238L340.556 146.004H340.635L341.968 150.75H343.349L345.219 143.704H343.696L342.607 148.738H342.529L341.22 143.704H339.975L338.691 148.738H338.613L337.514 143.704H335.981L337.846 150.75ZM348.079 150.75H349.671L351.209 148.279H351.258L352.801 150.75H354.48L352.205 147.229V147.21L354.514 143.704H352.864L351.38 146.243H351.321L349.827 143.704H348.089L350.315 147.186V147.2L348.079 150.75ZM359.747 150.75H361.221V148.118L363.677 143.704H362.081L360.533 146.668H360.445L358.892 143.704H357.296L359.747 148.118V150.75ZM366.683 150.75H372.123V149.534H368.49V149.446L372.025 144.661V143.704H366.766V144.92H370.228V145.008L366.683 149.788V150.75Z\"/><path d=\"M353.715 136.293C350.712 136.293 348.405 134.486 347.868 131.728H350.102C350.566 133.327 351.994 134.376 353.74 134.376C356.669 134.376 358.354 131.715 358.415 127.04H358.403C358.39 127.04 358.39 127.04 358.378 127.04C357.634 128.786 355.705 129.921 353.459 129.921C350.102 129.921 347.612 127.443 347.612 124.098C347.612 120.619 350.236 118.08 353.849 118.08C356.498 118.08 358.598 119.508 359.672 122.035C360.258 123.39 360.539 124.977 360.539 126.894C360.539 132.826 358.024 136.293 353.715 136.293ZM353.837 127.992C356.169 127.992 357.902 126.332 357.902 124.086C357.902 121.828 356.144 120.058 353.874 120.058C351.615 120.058 349.833 121.815 349.833 124.025C349.833 126.32 351.53 127.992 353.837 127.992Z\"/><path d=\"M213.845 197.293C209.732 197.293 207.351 193.753 207.351 188.187C207.351 182.669 209.756 179.092 213.845 179.092C217.935 179.092 220.315 182.645 220.315 188.174C220.315 193.741 217.947 197.293 213.845 197.293ZM213.845 195.376C216.592 195.376 218.106 192.581 218.106 188.187C218.106 183.853 216.568 181.021 213.845 181.021C211.123 181.021 209.561 183.877 209.561 188.174C209.561 192.569 211.087 195.376 213.845 195.376Z\"/><path d=\"M353.381 185.025C353.088 184.732 353.088 184.257 353.381 183.964C353.674 183.672 354.149 183.672 354.442 183.964L356.917 186.439L359.392 183.964C359.684 183.672 360.159 183.672 360.452 183.964C360.745 184.257 360.745 184.732 360.452 185.025L357.977 187.5L360.452 189.975C360.745 190.268 360.745 190.743 360.452 191.036C360.159 191.328 359.684 191.328 359.392 191.036L356.917 188.561L354.442 191.036C354.149 191.328 353.674 191.328 353.381 191.036C353.088 190.743 353.088 190.268 353.381 189.975L355.856 187.5L353.381 185.025Z\"/><path d=\"M350.288 179.879L342.667 187.5L350.288 195.121C350.851 195.684 351.614 196 352.409 196H362.667C364.324 196 365.667 194.657 365.667 193V182C365.667 180.343 364.324 179 362.667 179H352.409C351.614 179 350.851 179.316 350.288 179.879ZM362.667 194.7H352.409C351.958 194.7 351.526 194.521 351.207 194.202L344.505 187.5L351.207 180.798C351.526 180.479 351.958 180.3 352.409 180.3H362.667C363.606 180.3 364.367 181.061 364.367 182V193C364.367 193.939 363.606 194.7 362.667 194.7Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\"/></g></svg>";
  // Key hit areas over the artwork (8 Dec): the kit's key rectangles, in the 428 × 290 drawing. "del" = the delete key.
  var KEYBOARD_KEYS = [
    ["1", 6, 6], ["2", 146.333, 6], ["3", 286.667, 6],
    ["4", 6, 59], ["5", 146.333, 59], ["6", 286.667, 59],
    ["7", 6, 112], ["8", 146.333, 112], ["9", 286.667, 112],
    ["0", 146.333, 165], ["del", 286.667, 165]
  ];
  // onKey(key): "0"–"9" or "del". Without onKey the keyboard is a picture, as before.
  function Keyboard(props) {
    var p = props || {};
    var k = el("div", "pui-keyboard");
    k.innerHTML = KEYBOARD_SVG;
    if (typeof p.onKey !== "function") { k.setAttribute("aria-hidden", "true"); return k; }
    var keys = el("div", "pui-keyboard__keys");
    KEYBOARD_KEYS.forEach(function (d) {
      var b = el("button", "pui-keyboard__key");
      b.type = "button";
      b.setAttribute("aria-label", d[0] === "del" ? "Delete" : d[0]);
      b.style.left = d[1] + "px"; b.style.top = d[2] + "px";
      b.addEventListener("click", function () { p.onKey(d[0]); });
      keys.appendChild(b);
    });
    k.appendChild(keys);
    return k;
  }

  // Page (Figma: Page 523:3719): the phone screen every mock is built on. 428 × 926, corners radius-screen,
  // Status bar, Page header, the content, and one choice at the bottom:
  // "none" · "button" (page doesn't scroll) · "buttonKeyboard" (typing) · "floating" (page scrolls; content runs behind)
  // · "nav" (scrolling dashboards). Nav and floating button never appear together.
  // Nav hide-on-scroll is behaviour, not built yet (motion values open; see Nav README).
  // Same structure as Page since 7 Dec (8 Dec fix): status bar, the body, and the header over the body, outside it.
  // Before, the header was still inside the body while the body's top padding already made room for it, so Intro slide
  // and Setup step sat 51px low (header row 27 + gap 24) and the slide's footer fell off the screen.
  function pageShell(header, extraClass) {
    var page = el("div", "pui-page" + (extraClass ? " " + extraClass : ""));
    var status = StatusBar(); status.classList.add("pui-page__status");
    page.appendChild(status);
    var body = el("div", "pui-page__body");
    page.appendChild(body);
    var head = PageHeader(header || {}); head.classList.add("pui-page__header");
    page.appendChild(head);
    return { page: page, body: body, status: status };
  }
  var PAGE_BOTTOMS = ["none", "button", "buttonKeyboard", "floating", "nav"];
  // The Page header sits over the body, outside the scroll (7 Dec, for Behaviour: it hides on scroll and the content
  // scrolls under it). The body's top padding keeps the static layout as before: padding + header row + gap.
  // editable: one page with a view mode and an edit mode (Category page ↔ Manage your spending; library README,
  // Screens and flows). Use bottom "floating": in edit mode the page stops scrolling and its button stays where it is,
  // exactly where Page bottom "button" puts it. editing: start in edit mode. See motion.enterEdit / exitEdit.
  // page._pui holds the parts the motion helpers use: header, body (the scroller), content, button, nav, dim.
  function Page(props) {
    var p = props || {};
    var bottom = PAGE_BOTTOMS.indexOf(p.bottom) >= 0 ? p.bottom : "none";
    var editable = !!p.editable;
    var page = el("div", "pui-page pui-page--" + bottom.replace("buttonKeyboard", "button-keyboard") +
      (editable && p.editing ? " pui-page--editing" : ""));
    var status = StatusBar(); status.classList.add("pui-page__status");
    page.appendChild(status);
    var header = PageHeader({ title: p.title, back: p.back, cancel: p.cancel, onBack: p.onBack, onCancel: p.onCancel,
      editable: editable, editing: p.editing });
    header.classList.add("pui-page__header");
    if (!editable && p.back === false) page.classList.add("pui-page--no-back");
    var body = el("div", "pui-page__body");
    var content = el("div", "pui-page__content");
    if (p.content) content.appendChild(p.content);
    body.appendChild(content);
    page.appendChild(body);
    page.appendChild(header);
    var btn = p.button || {}, button = null, nav = null;
    if (bottom === "button" || bottom === "buttonKeyboard") { button = Button(btn); body.appendChild(button); }
    if (bottom === "buttonKeyboard") page.appendChild(Keyboard());
    if (bottom === "floating") { var f = ButtonFloating(btn); f.classList.add("pui-page__floating"); page.appendChild(f); button = f.querySelector(".pui-button"); }
    if (bottom === "nav") { nav = Nav(); nav.classList.add("pui-page__nav"); page.appendChild(nav); }
    var dim = el("div", "pui-page__dim"); // the drill-down's dim over the page underneath (motion.push / pop)
    page.appendChild(dim);
    page._pui = { status: status, header: header, body: body, content: content, button: button, nav: nav, dim: dim, locked: !!(editable && p.editing) };
    return page;
  }

  // Edit swap (7 Dec): the lower content of an editable Page, the part that changes between view and edit mode
  // (library README, Screens and flows). view: the transaction list; edit: the Budget setup card. Both sit in one
  // grid cell; the one not in use is display none. In edit mode it fills the height the page leaves it.
  function EditSwap(props) {
    var p = props || {};
    var swap = el("div", "pui-edit-swap");
    var view = el("div", "pui-edit-swap__view"), edit = el("div", "pui-edit-swap__edit");
    if (p.view) view.appendChild(p.view);
    if (p.edit) edit.appendChild(p.edit);
    if (p.editing) view.style.display = "none"; else edit.style.display = "none";
    swap.appendChild(view); swap.appendChild(edit);
    swap._pui = { view: view, edit: edit };
    return swap;
  }

  // Intro slide (Figma: Intro slide 483:3349): one Pocket money intro screen, 428 × 926.
  // image: an element for the fixed 380 × 497 image area (empty = a placeholder outline). headline, body: final copy.
  function IntroSlide(props) {
    var p = props || {};
    var shell = pageShell({ title: p.title != null ? p.title : "Pocket money", cancel: true, onBack: p.onBack, onCancel: p.onCancel }, "pui-intro-slide");
    var screen = shell.page, body = shell.body;
    var content = el("div", "pui-intro-slide__content");
    var img = el("div", "pui-intro-slide__image" + (p.image ? "" : " pui-intro-slide__image--empty"));
    if (p.image) img.appendChild(p.image);
    content.appendChild(img);
    var text = el("div", "pui-intro-slide__text");
    text.appendChild(el("h1", "pui-intro-slide__headline text-heading-h1", p.headline));
    text.appendChild(el("p", "pui-intro-slide__copy text-body", p.body));
    content.appendChild(text);
    body.appendChild(content);
    var foot = el("div", "pui-intro-slide__footer");
    var pager = Pager({ count: p.count || 3, active: p.active || 0 });
    foot.appendChild(pager);
    var skip = el("button", "pui-intro-slide__skip text-button-label", p.skipLabel != null ? p.skipLabel : "Skip");
    skip.type = "button";
    if (typeof p.onSkip === "function") skip.addEventListener("click", p.onSkip);
    foot.appendChild(skip);
    body.appendChild(foot);
    // The parts the motion helpers use (8 Dec, gate B): the status bar and the pager.
    screen._pui = { status: shell.status, pager: pager, active: p.active || 0 };
    return screen;
  }

  // Setup step (Figma: Setup step 483:3397): one Pocket money setup screen, 428 × 926. The headline sits at the same
  // place (163 from the top) with the keyboard on or off; the button pins to the bottom, the keyboard (on) under it.
  // content: the step's element (AmountInput, SettingList).
  function SetupStep(props) {
    var p = props || {};
    var shell = pageShell({ title: p.title != null ? p.title : "Pocket money", cancel: true, onBack: p.onBack, onCancel: p.onCancel }, "pui-setup-step");
    var screen = shell.page, body = shell.body;
    var content = el("div", "pui-setup-step__content");
    var tb = el("div", "pui-setup-step__title-block");
    tb.appendChild(el("h1", "pui-setup-step__headline text-heading-h1", p.headline));
    tb.appendChild(el("p", "pui-setup-step__copy text-body", p.body));
    content.appendChild(tb);
    if (p.content) { var slot = el("div", "pui-setup-step__slot"); slot.appendChild(p.content); content.appendChild(slot); }
    body.appendChild(content);
    var button = Button({ label: p.buttonLabel != null ? p.buttonLabel : "Next", onClick: p.onNext, disabled: p.buttonDisabled });
    body.appendChild(button);
    var keyboard = p.keyboard ? Keyboard({ onKey: p.onKey }) : null;
    if (keyboard) screen.appendChild(keyboard);
    // The parts a caller changes in place (8 Dec): the step content's slot, the button, the keyboard.
    screen._pui = { slot: screen.querySelector(".pui-setup-step__slot"), button: button, keyboard: keyboard, status: shell.status };
    return screen;
  }

  // ---- Motion (7 Dec). The approved reference, artifact "Spending watch transitions" 1796553862-7a01, proposal B
  // (Hadar, 6 Dec), ported to this library's elements. Values, curves and order are the reference's; only names change
  // (port notes in the Page, Page header, Button READMEs and Screens and flows). UI motion, 300ms ceiling.
  var EO = "cubic-bezier(0.23, 1, 0.32, 1)", EIO = "cubic-bezier(0.77, 0, 0.175, 1)";
  var reducedQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(reducedQuery && reducedQuery.matches); }

  // Every motion runs through this: Web Animations, then the end state is written to style.
  function anim(elm, kf, dur, ease, delay) {
    ease = ease || EO; delay = delay || 0;
    if (reduced()) kf = kf.map(function (f) { var o = Object.assign({}, f); delete o.transform; return o; });
    var a = elm.animate(kf, { duration: dur, delay: delay, easing: ease, fill: "both" });
    return a.finished.then(function () { var l = Object.assign({}, kf[kf.length - 1]); delete l.offset; Object.assign(elm.style, l); a.cancel(); });
  }

  // Button: outline <-> filled, label crossfades. 200ms, morph curve. Also updates the label alone (instant).
  function setButton(btn, filled, text, instant) {
    var fill = btn.querySelector(".pui-button__fill"), old = btn.querySelector(".pui-button__label:not(.pui-button__label--out)");
    var color = filled ? "var(--color-surface-item)" : "var(--color-accent)";
    btn.classList.toggle("pui-button--outline", !filled);
    if (instant) { fill.style.opacity = filled ? 1 : 0; old.textContent = text; old.style.color = color; return Promise.resolve(); }
    var from = +getComputedStyle(fill).opacity;
    var nl = el("span", "pui-button__label text-button-label", text); nl.style.color = color; nl.style.opacity = 0; btn.appendChild(nl);
    old.classList.add("pui-button__label--out");
    return Promise.all([
      anim(fill, [{ opacity: from }, { opacity: filled ? 1 : 0 }], 200, EIO),
      anim(old, [{ opacity: 1 }, { opacity: 0 }], 120),
      anim(nl, [{ opacity: 0 }, { opacity: 1 }], 160, EO, 80)
    ]).then(function () { old.remove(); });
  }

  // The edit swap, proposal B (rises from the button). swap: an EditSwap.
  function swapIn(swap) {
    var list = swap._pui.view, card = swap._pui.edit;
    card.style.display = "";
    return Promise.all([
      anim(list, [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(40px)" }], 150),
      anim(card, [{ opacity: 0, transform: "translateY(100%)" }, { opacity: 1, offset: .5 }, { opacity: 1, transform: "translateY(0)" }], 300)
    ]).then(function () { list.style.display = "none"; });
  }
  function swapOut(swap) {
    var list = swap._pui.view, card = swap._pui.edit;
    list.style.display = "";
    return Promise.all([
      anim(card, [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(100%)" }], 200),
      anim(list, [{ opacity: 0, transform: "translateY(40px)" }, { opacity: 1, transform: "translateY(0)" }], 250, EO, 50)
    ]).then(function () { card.style.display = "none"; });
  }

  // Chart in edit: hatching out fast, Amount line in, alongside the swap. Reverse on exit. The red and blue lines
  // don't change. In the reference .hatch is Freed up and pline the Amount line.
  function chartIn(chart) {
    var pline = chart.querySelector(".pui-spending-chart__line--amount");
    var jobs = [].slice.call(chart.querySelectorAll(".pui-chart-month__freed-up")).map(function (x) { return anim(x, [{ opacity: 1 }, { opacity: 0 }], 120); });
    if (pline) jobs.push(anim(pline, [{ opacity: 0 }, { opacity: 1 }], 200, EO, 100));
    return Promise.all(jobs);
  }
  function chartOut(chart) {
    var pline = chart.querySelector(".pui-spending-chart__line--amount");
    var jobs = [].slice.call(chart.querySelectorAll(".pui-chart-month__freed-up")).map(function (x) { return anim(x, [{ opacity: 0 }, { opacity: 1 }], 200, EO, 100); });
    if (pline) jobs.push(anim(pline, [{ opacity: 1 }, { opacity: 0 }], 120));
    return Promise.all(jobs);
  }

  // Facebook-style: hide on scroll down, show on scroll up. Header and nav move together (the CSS moves them).
  function hideOnScroll(page) {
    var parts = page._pui, s = parts.body, last = 0, acc = 0;
    var show = function () { page.classList.remove("pui-page--chrome-hidden"); }, hide = function () { page.classList.add("pui-page--chrome-hidden"); };
    s.addEventListener("scroll", function () {
      var st = s.scrollTop, d = st - last; last = st;
      if (parts.locked) return;
      if (st <= 8) { acc = 0; show(); return; }
      if (st + s.clientHeight >= s.scrollHeight - 1) return;
      if (Math.sign(d) !== Math.sign(acc)) acc = 0;
      acc += d;
      if (acc > 12) hide(); else if (acc < -12) show();
    }, { passive: true });
  }

  // Busy (8 Dec, gate B pre-flight): a phone box runs one motion at a time. motion.busy(container) tells a host whether
  // one is running; motion.whenIdle(container) resolves when it has ended (at once if none). Every helper that moves
  // screens in a box sets and clears it through setBusy.
  function setBusy(c, v) {
    c._puiBusy = v;
    if (!v && c._puiIdle) { var fs = c._puiIdle; c._puiIdle = null; fs.forEach(function (f) { f(); }); }
  }
  function busy(c) { return !!c._puiBusy; }
  function whenIdle(c) {
    if (!c._puiBusy) return Promise.resolve();
    return new Promise(function (resolve) { (c._puiIdle = c._puiIdle || []).push(resolve); });
  }

  // iOS drill-down: new page in from the right, previous moves 30% left and dims. container: the phone box that holds
  // the pages (position relative, clips). The status bar stays still, as in the reference, where it sits above the
  // pages: the incoming page's is hidden while it moves, the outgoing page's is counter-moved.
  // A drill-down's still frame: one status bar over both pages, their own hidden, and the pages square while they move
  // (only the phone has round corners). Returns the cleanup. 29 Dec.
  function holdStatus(container, pages) {
    var pin = StatusBar(); pin.classList.add("pui-status-bar--pinned");
    container.appendChild(pin);
    pages.forEach(function (p) { p.classList.add("pui-page--moving"); p._pui.status.style.visibility = "hidden"; });
    return function () {
      pages.forEach(function (p) { p.classList.remove("pui-page--moving"); p._pui.status.style.visibility = ""; });
      pin.remove();
    };
  }
  function push(container, from, to) {
    if (container._puiBusy) return Promise.resolve(false);
    setBusy(container, true);
    to.classList.add("pui-page--pushed");
    container.appendChild(to);
    var done = holdStatus(container, [from, to]);
    var inKf = reduced() ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: "translateX(100%)" }, { transform: "translateX(0)" }];
    return Promise.all([
      anim(to, inKf, 300),
      anim(from, [{ transform: "translateX(0)" }, { transform: "translateX(-30%)" }], 300),
      anim(from._pui.dim, [{ opacity: 0 }, { opacity: .1 }], 300)
    ]).then(function () { done(); setBusy(container, false); return true; });
  }
  function pop(container, top, prev) {
    if (container._puiBusy) return Promise.resolve(false);
    setBusy(container, true);
    var done = holdStatus(container, [top, prev]);
    var outKf = reduced() ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: "translateX(0)" }, { transform: "translateX(100%)" }];
    return Promise.all([
      anim(top, outKf, 300),
      anim(prev, [{ transform: "translateX(-30%)" }, { transform: "translateX(0)" }], 300),
      anim(prev._pui.dim, [{ opacity: .1 }, { opacity: 0 }], 300)
    ]).then(function () { top.remove(); done(); setBusy(container, false); return true; });
  }

  // The reference's enter() / exit(), without the prototype's app state (busy, the category, renderRow): the caller
  // keeps those. page: an editable Page; swap: its EditSwap; chart: its Spending chart; label: the button's label in
  // the mode it goes to; filled (exit): the button's style in view mode (not set: filled; set: outline).
  function enterEdit(page, swap, chart, label) {
    var p = page._pui;
    p.locked = true;
    page.classList.remove("pui-page--chrome-hidden"); p.header.classList.add("pui-page-header--editing");
    var s = p.body.scrollTop; page.classList.add("pui-page--editing"); p.body.scrollTop = 0;
    var jobs = [swapIn(swap), setButton(p.button, true, label), chartIn(chart)];
    // Edit doesn't scroll: if scrolled, the content glides back to the top with the swap.
    if (s > 0) jobs.push(anim(p.content, [{ transform: "translateY(" + (-s) + "px)" }, { transform: "translateY(0)" }], 300, EIO));
    return Promise.all(jobs);
  }
  function exitEdit(page, swap, chart, label, filled) {
    var p = page._pui;
    p.header.classList.remove("pui-page-header--editing");
    return Promise.all([swapOut(swap), setButton(p.button, filled, label), chartOut(chart)]).then(function () {
      page.classList.remove("pui-page--editing"); p.locked = false;
    });
  }

  // Slider drag and feedback (Hadar, 7 Dec, approved on a playable comparison). While dragging, the knob and the fill
  // follow the finger smoothly (value is continuous); the amount shown is rounded to the step. When the zone changes, the
  // feedback crossfades: the old block fades out and rises 4px, 120ms; the new one fades in and rises 6px into place,
  // 200ms after 60ms; ease-out. The fill's colour changes over 200ms (CSS). Updates the card in place, no re-render.
  // p: { value (0..1, continuous), label, zone "normal" | "off", title, body, dragging }.
  function updateBudgetCard(card, p) {
    var slider = card.querySelector(".pui-amount-slider");
    var v = Math.max(0, Math.min(1, p.value));
    slider.style.setProperty("--amount-slider-value", String(v));
    slider.classList.toggle("pui-amount-slider--off", p.zone === "off");
    slider.classList.toggle("pui-amount-slider--dragging", !!p.dragging);
    var track = slider.querySelector(".pui-amount-slider__track");
    track.setAttribute("aria-valuenow", String(Math.round(v * 100)));
    if (p.label != null) { slider.querySelector(".pui-amount-slider__value").textContent = p.label; track.setAttribute("aria-valuetext", p.label); }
    var fb = card.querySelector(".pui-budget-setup-card__feedback");
    var cur = fb.querySelector(".pui-budget-setup-card__feedback-content:not(.pui-budget-setup-card__feedback-content--out)");
    var curTitle = cur && cur.querySelector(".pui-budget-setup-card__title").textContent;
    if (p.title == null || p.title === curTitle) return Promise.resolve();
    var next = budgetFeedback(p.zone === "off", p.title, p.body);
    fb.appendChild(next);
    var jobs = [anim(next, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "translateY(0)" }], 200, EO, 60)];
    if (cur) {
      cur.classList.add("pui-budget-setup-card__feedback-content--out");
      jobs.push(anim(cur, [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-4px)" }], 120).then(function () { cur.remove(); }));
    }
    return Promise.all(jobs);
  }
  // On release, the knob glides to the value of the rounded amount: 150ms, ease-out (cubic). to: 0..1.
  function settleSlider(card, to) {
    var slider = card.querySelector(".pui-amount-slider");
    var from = parseFloat(slider.style.getPropertyValue("--amount-slider-value") || getComputedStyle(slider).getPropertyValue("--amount-slider-value")) || 0;
    slider.classList.remove("pui-amount-slider--dragging");
    if (reduced() || from === to) { slider.style.setProperty("--amount-slider-value", String(to)); return Promise.resolve(); }
    return new Promise(function (resolve) {
      var t0 = performance.now();
      function frame(now) {
        var q = Math.min(1, (now - t0) / 150), e = 1 - Math.pow(1 - q, 3);
        slider.style.setProperty("--amount-slider-value", String(from + (to - from) * e));
        if (q < 1) requestAnimationFrame(frame); else resolve();
      }
      requestAnimationFrame(frame);
    });
  }


  // ---- Pocket money motion (8 Dec, gate B). Approved by Hadar on a playable comparison in chat, 8 Dec: values by eye.
  // Round 2 (Hadar, 8 Dec, second comparison: the keyboard felt lazy and left a dead moment).
  // Screen to screen in the flow: both screens move together, the whole width, 280ms ease-in-out; the old screen fades
  // out as it leaves. A swipe follows the finger (the old screen fading with it); on release it glides the rest, 300ms
  // ease-out; under 50px it glides back. Past either end the drag stops at 15% of the width. The pager follows the
  // finger: the pill shrinks to a dot and the next dot grows into the pill. Keyboard: 220ms, standard ease-out
  // cubic-bezier(0.2, 0, 0, 1), rising and dropping; it overlaps the screen move by 30%: arriving at step 1, it starts
  // rising when the move is 70% done; leaving step 1, the screen starts moving when the drop is 70% done.
  // The status bar stays still while the screens move.
  // No reduced-motion variant in new motion work (Hadar, Oct 2026): these helpers run through play, which keeps transforms.
  function play(elm, kf, dur, ease, delay) {
    var a = elm.animate(kf, { duration: dur, delay: delay || 0, easing: ease || EO, fill: "both" });
    return a.finished.then(function () { var l = Object.assign({}, kf[kf.length - 1]); delete l.offset; Object.assign(elm.style, l); a.cancel(); });
  }
  var SLIDE_MS = 280, SETTLE_MS = 300, KB_MS = 220, KB_OVERLAP = 0.3, SWIPE_PX = 50, SWIPE_END = 0.15;
  var KB_EASE = "cubic-bezier(0.2, 0, 0, 1)";

  // Pager at a position between pages: x = 0..count-1, fractional while a swipe runs. Each page grows from the dot to
  // the pill and from muted 25% to accent as x reaches it.
  function setPager(pager, x) {
    var pages = pager.children, cs = getComputedStyle(pages[0]);
    var dot = parseFloat(cs.getPropertyValue("--pager-dot")) || 8, pill = parseFloat(cs.getPropertyValue("--pager-active-length")) || 20;
    for (var i = 0; i < pages.length; i++) {
      var a = Math.max(0, 1 - Math.abs(x - i));
      pages[i].style.width = (dot + (pill - dot) * a) + "px";
      pages[i].style.background = "color-mix(in srgb, var(--color-accent) " + (a * 100) + "%, var(--color-text-muted))";
      pages[i].style.opacity = String(0.25 + 0.75 * a);
    }
  }

  // Keyboard on a Setup step: shown (in place) or down (off the screen, the button down by the keyboard's height).
  function keyboardSet(screen, shown) {
    var kb = screen._pui && screen._pui.keyboard; if (!kb) return;
    var h = kb.offsetHeight || 290;
    kb.style.transform = shown ? "" : "translateY(100%)";
    screen._pui.button.style.transform = shown ? "" : "translateY(" + h + "px)";
  }
  function keyboardIn(screen, delay) {
    var kb = screen._pui && screen._pui.keyboard; if (!kb) return Promise.resolve();
    var h = kb.offsetHeight || 290;
    return Promise.all([
      play(kb, [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], KB_MS, KB_EASE, delay || 0),
      play(screen._pui.button, [{ transform: "translateY(" + h + "px)" }, { transform: "translateY(0)" }], KB_MS, KB_EASE, delay || 0)
    ]);
  }
  function keyboardOut(screen) {
    var kb = screen._pui && screen._pui.keyboard; if (!kb) return Promise.resolve();
    var h = kb.offsetHeight || 290;
    return Promise.all([
      play(kb, [{ transform: "translateY(0)" }, { transform: "translateY(100%)" }], KB_MS, KB_EASE),
      play(screen._pui.button, [{ transform: "translateY(0)" }, { transform: "translateY(" + h + "px)" }], KB_MS, KB_EASE)
    ]);
  }

  // A still status bar over the moving screens (each screen's own is hidden meanwhile), and a still pager when both
  // screens are intro slides. Returns the pieces and a cleanup.
  function holdChrome(container, from, to) {
    var bar = StatusBar(); bar.classList.add("pui-slide__status");
    container.appendChild(bar);
    var hidden = [from._pui && from._pui.status, to && to._pui && to._pui.status].filter(Boolean);
    hidden.forEach(function (s) { s.style.visibility = "hidden"; });
    var pager = null, pagers = [];
    if (to && from._pui && from._pui.pager && to._pui && to._pui.pager) {
      var r = from._pui.pager.getBoundingClientRect(), c = container.getBoundingClientRect();
      var scale = c.width / container.offsetWidth || 1; // the box may be zoomed (board previews at half size)
      pager = Pager({ count: from._pui.pager.children.length, active: from._pui.active });
      pager.classList.add("pui-slide__pager");
      pager.style.left = ((r.left - c.left) / scale) + "px"; pager.style.top = ((r.top - c.top) / scale) + "px";
      container.appendChild(pager);
      pagers = [from._pui.pager, to._pui.pager];
      pagers.forEach(function (p) { p.style.visibility = "hidden"; });
    }
    return { pager: pager, done: function () {
      bar.remove(); if (pager) pager.remove();
      hidden.forEach(function (s) { s.style.visibility = ""; });
      pagers.forEach(function (p) { p.style.visibility = ""; });
    } };
  }

  // Place two screens side by side in container for a move: from in place, to beside it (dir 1: to on the right).
  function stage(container, from, to, dir) {
    from.style.zIndex = "1";
    // Square corners while two screens sit side by side: the phone box rounds the outer corners, so no gap shows at the seam.
    from.style.borderRadius = "0"; to.style.borderRadius = "0";
    Object.assign(to.style, { position: "absolute", top: "0", left: "0", transform: "translateX(" + (dir * 100) + "%)" });
    if (to._pui && to._pui.keyboard) keyboardSet(to, false);
    container.appendChild(to);
  }
  function unstage(from, to) {
    from.remove(); from.style.zIndex = ""; from.style.borderRadius = "";
    ["position", "top", "left", "transform", "borderRadius"].forEach(function (k) { to.style[k] = ""; });
  }

  // Screen to screen inside a flow (Pocket money). container: the phone box (position relative, clips); from: the
  // screen shown; to: the next screen, not yet in the DOM; dir 1 = forward (to comes from the right), -1 = back.
  // Replaces from with to. Busy while running: a second call returns false.
  function slide(container, from, to, dir) {
    if (container._puiBusy) return Promise.resolve(false);
    setBusy(container, true);
    var hasKbOut = !!(from._pui && from._pui.keyboard);
    var kOut = keyboardOut(from);
    // Leaving step 1: the screen starts when the keyboard's drop is 70% done.
    var wait = hasKbOut ? new Promise(function (res) { setTimeout(res, KB_MS * (1 - KB_OVERLAP)); }) : Promise.resolve();
    return wait.then(function () {
      stage(container, from, to, dir);
      var hold = holdChrome(container, from, to);
      var fromX = from._pui ? from._pui.active : 0, toX = to._pui ? to._pui.active : 0;
      var moved = Promise.all([
        play(to, [{ transform: "translateX(" + (dir * 100) + "%)" }, { transform: "translateX(0)" }], SLIDE_MS, EIO),
        play(from, [{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(" + (-dir * 100) + "%)", opacity: 0 }], SLIDE_MS, EIO),
        hold.pager ? tween(SLIDE_MS, EIO_FN, function (e) { setPager(hold.pager, fromX + (toX - fromX) * e); }) : null
      ]).then(function () { hold.done(); unstage(from, to); from.style.opacity = ""; });
      // Arriving at step 1: the keyboard starts rising when the move is 70% done.
      var kIn = keyboardIn(to, SLIDE_MS * (1 - KB_OVERLAP));
      return Promise.all([kOut, moved, kIn]).then(function () { setBusy(container, false); return true; });
    });
  }

  // A per-frame tween for what Web Animations can't drive (the pager's widths). ease: a function of 0..1.
  function tween(dur, ease, f) {
    return new Promise(function (resolve) {
      var t0 = null;
      function frame(now) {
        if (t0 === null) t0 = now;
        var q = Math.min(1, (now - t0) / dur);
        f(ease(q));
        if (q < 1) requestAnimationFrame(frame); else resolve();
      }
      requestAnimationFrame(frame);
    });
  }
  function bezier(x1, y1, x2, y2) {
    return function (x) {
      var t = x;
      for (var i = 0; i < 8; i++) {
        var cx = 3 * x1 * t * (1 - t) * (1 - t) + 3 * x2 * t * t * (1 - t) + t * t * t - x;
        var dx = 3 * x1 * (1 - t) * (1 - t) + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t;
        if (Math.abs(dx) < 1e-6) break;
        t = Math.min(1, Math.max(0, t - cx / dx));
      }
      return 3 * y1 * t * (1 - t) * (1 - t) + 3 * y2 * t * t * (1 - t) + t * t * t;
    };
  }
  var EO_FN = bezier(0.23, 1, 0.32, 1), EIO_FN = bezier(0.77, 0, 0.175, 1);

  // Swipe on a screen shown in container: the screen follows the finger, the next or previous screen beside it.
  // opts: { container, get(dir) → the screen dir away (1 next, -1 previous) or null at an end, commit(dir, to) → called
  // once to has replaced the screen (the caller updates its state; it must not rebuild the container's screen) }.
  // Vertical drags do nothing; taps (no move) reach the buttons as before.
  function attachSwipe(screen, opts) {
    var c = opts.container, g = null;
    screen.style.touchAction = "none";
    function place(dx) {
      var W = c.offsetWidth || 428;
      if (!g.to) dx = Math.max(-SWIPE_END * W, Math.min(SWIPE_END * W, dx));
      g.dx = dx;
      screen.style.transform = "translateX(" + dx + "px)";
      screen.style.opacity = g.to ? String(1 - Math.min(1, Math.abs(dx) / W)) : "";
      if (g.to) g.to.style.transform = "translateX(" + (dx + g.dir * W) + "px)";
      if (g.hold.pager) setPager(g.hold.pager, g.x0 + (g.to ? (g.to._pui.active - g.x0) * Math.min(1, Math.abs(dx) / W) : 0));
    }
    function side(dir) {
      if (g.dir === dir) return;
      if (g.hold) g.hold.done();
      if (g.to) { g.to.remove(); screen.style.zIndex = ""; screen.style.borderRadius = ""; screen.style.opacity = ""; }
      g.dir = dir;
      g.to = opts.get(dir) || null;
      if (g.to) stage(c, screen, g.to, dir);
      g.hold = holdChrome(c, screen, g.to);
    }
    screen.addEventListener("pointerdown", function (e) {
      if (c._puiBusy || g) return;
      g = { x: e.clientX, y: e.clientY, id: e.pointerId, live: false, dir: 0, to: null, dx: 0, hold: null, x0: screen._pui ? screen._pui.active : 0 };
    });
    screen.addEventListener("pointermove", function (e) {
      if (!g || e.pointerId !== g.id) return;
      var scale = c.getBoundingClientRect().width / (c.offsetWidth || 1) || 1;
      var dx = (e.clientX - g.x) / scale, dy = (e.clientY - g.y) / scale;
      if (!g.live) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dx) <= Math.abs(dy)) { g = null; return; }
        g.live = true; setBusy(c, true);
        try { screen.setPointerCapture(e.pointerId); } catch (err) {}
      }
      side(dx < 0 ? 1 : -1);
      place(dx);
    });
    function end() {
      if (!g) return;
      var s = g; g = null;
      if (!s.live) return;
      var kIn = null;
      var W = c.offsetWidth || 428, go = !!s.to && Math.abs(s.dx) >= SWIPE_PX;
      var from = s.dx, target = go ? -s.dir * W : 0;
      var x0 = s.x0, x1 = s.to && s.to._pui ? s.to._pui.active : x0;
      var p0 = Math.min(1, Math.abs(from) / W), p1 = go ? 1 : 0;
      // Landing on step 1: the keyboard starts rising when the glide is 70% done.
      if (go) kIn = keyboardIn(s.to, SETTLE_MS * (1 - KB_OVERLAP));
      tween(SETTLE_MS, EO_FN, function (e) {
        var dx = from + (target - from) * e;
        screen.style.transform = "translateX(" + dx + "px)";
        if (s.to) { screen.style.opacity = String(1 - Math.min(1, Math.abs(dx) / W)); s.to.style.transform = "translateX(" + (dx + s.dir * W) + "px)"; }
        if (s.hold.pager) setPager(s.hold.pager, x0 + (x1 - x0) * (p0 + (p1 - p0) * e));
      }).then(function () {
        s.hold.done();
        if (go) {
          screen.style.transform = ""; screen.style.opacity = "";
          unstage(screen, s.to);
          if (typeof opts.commit === "function") opts.commit(s.dir, s.to);
          kIn.then(function () { setBusy(c, false); });
        } else {
          screen.style.transform = ""; screen.style.zIndex = ""; screen.style.borderRadius = ""; screen.style.opacity = "";
          if (s.to) s.to.remove();
          setBusy(c, false);
        }
      });
    }
    screen.addEventListener("pointerup", end);
    screen.addEventListener("pointercancel", end);
  }

  // Toast (System, Figma: 972:18833, 29 Dec) and its motion. In a scope of its own: its helpers have common names.
  var toastParts = (function () {
    function toastContent(p) {
      var content = el("div", "pui-toast__content");
      var icon = el("span", "pui-toast__icon");
      if (p.icon) icon.appendChild(Icon({ name: p.icon, size: 24 }));
      content.appendChild(icon);
      var text = el("div", "pui-toast__text");
      text.appendChild(el("p", "pui-toast__title text-item-title-large", p.title));
      text.appendChild(el("p", "pui-toast__meta text-item-title", p.meta));
      content.appendChild(text);
      return content;
    }

    // icon: an Icon name (the category's). title, meta: one line each.
    function Toast(props) {
      var p = props || {};
      var toast = el("div", "pui-toast");
      toast.appendChild(el("span", "pui-toast__shadow"));
      var content = toastContent(p);
      toast.appendChild(content);
      toast._pui = { content: content, say: [p.title, p.meta].filter(Boolean).join(", ") };
      return toast;
    }

    // ---- Motion ----
    // One path, 0 (at rest) to 1 (tucked behind the island), used by the entrance, the exit and the finger alike, so an
    // interrupted toast always carries on from where it is. TRAVEL and SHIFT join the toast's centre to the island's;
    // at TUCKED the whole toast is smaller than the island and can't be seen.
    var TRAVEL = 64, SHIFT = -2.5, TUCKED = 0.26;
    // IN: the standard's card entrance (300–500), strong ease-out: quick to appear, long soft landing. OUT, left alone: it
    // morphs back into the island on screen, so ease-in-out. LET_GO: it already has the finger's speed, so ease-out.
    var IN = 400, OUT = 250, LET_GO = 200, SWAP_OUT = 120, SWAP_IN = 160, SWAP_DELAY = 80;
    var STAY = 4000, STAY_AFTER_HOLD = 1500;
    var SWIPE = TRAVEL / 2, FLICK = 0.3, PULL = 0.15; // px, px/ms, share of a pull down that shows

    function at(q) {
      return "translate(" + SHIFT * q + "px," + -TRAVEL * q + "px) scale(" + (1 - (1 - TUCKED) * q) + ")";
    }
    function fade(q) { return Math.max(0, 1 - q / 0.6); } // the words are only there once the toast has room for them
    function where(toast) { // the path position on screen right now, mid-motion included
      var m = new DOMMatrix(getComputedStyle(toast).transform);
      return Math.max(0, Math.min(1, (1 - m.a) / (1 - TUCKED)));
    }
    function place(s, q, pull) {
      s.toast.style.transform = pull ? "translateY(" + pull + "px)" : at(q);
      var o = String(fade(q));
      s.shadow.style.opacity = o; s.inner().forEach(function (c) { c.style.opacity = o; });
    }
    function stop(s) { // freeze where it is
      var q = where(s.toast);
      s.jobs.forEach(function (a) { a.cancel(); }); s.jobs = [];
      place(s, q);
      return q;
    }
    function travel(s, to, dur, ease) {
      var from = stop(s), run = ++s.run;
      if (from === to) { place(s, to); return Promise.resolve(true); }
      var fades = [{ opacity: fade(from) }, { opacity: fade(to) }];
      // fade() bends at 0.6: keep the bend, so the words follow the path and not a straight line between its ends
      if ((from - 0.6) * (to - 0.6) < 0) fades.splice(1, 0, { opacity: 0, offset: (0.6 - from) / (to - from) });
      var opt = { duration: dur, easing: ease || EO, fill: "both" };
      s.jobs = [s.toast.animate([{ transform: at(from) }, { transform: at(to) }], opt)]
        .concat([s.shadow].concat(s.inner()).map(function (e) { return e.animate(fades, opt); }));
      return s.jobs[0].finished.then(function () {
        if (s.run !== run) return false;
        s.jobs.forEach(function (a) { a.cancel(); }); s.jobs = [];
        place(s, to);
        return true;
      }, function () { return false; });
    }

    function layerOf(box) {
      if (box._puiToastLayer) return box._puiToastLayer;
      var layer = el("div", "pui-toast-layer");
      var live = el("div", "pui-toast-layer__live");
      live.setAttribute("role", "status"); live.setAttribute("aria-live", "polite");
      layer.appendChild(live);
      layer._pui = { live: live, status: null };
      box.appendChild(layer);
      box._puiToastLayer = layer;
      return layer;
    }

    function arm(s, ms) { clearTimeout(s.timer); s.timer = setTimeout(function () { leave(s, OUT, EIO); }, ms); }
    function leave(s, dur, ease) {
      clearTimeout(s.timer); s.leaving = true;
      return travel(s, 1, dur, ease).then(function (done) {
        if (!done) return false;
        s.toast.remove(); s.status.remove(); s.box._puiToast = null;
        return true;
      });
    }
    function enter(s) {
      s.leaving = false;
      arm(s, IN + STAY);
      return travel(s, 0, IN);
    }

    // The finger: up follows it 1:1 along the path; down gives a little and springs back.
    function attach(s) {
      var t = s.toast, id = null, y0, q0, last, lastT, speed;
      t.addEventListener("pointerdown", function (e) {
        if (id !== null || e.button > 0) return;
        id = e.pointerId; t.setPointerCapture(id); t.classList.add("pui-toast--held");
        clearTimeout(s.timer); s.run++; s.leaving = false; s.held = true;
        q0 = stop(s); y0 = last = e.clientY; lastT = e.timeStamp; speed = 0;
      });
      t.addEventListener("pointermove", function (e) {
        if (e.pointerId !== id) return;
        var scale = t.offsetWidth && s.box.getBoundingClientRect().width / s.box.offsetWidth || 1; // the phone may be shown scaled
        var dt = e.timeStamp - lastT;
        if (dt > 0) { speed = (last - e.clientY) / scale / dt; last = e.clientY; lastT = e.timeStamp; }
        var y = q0 * TRAVEL + (y0 - e.clientY) / scale;
        if (y >= 0) place(s, Math.min(1, y / TRAVEL)); else place(s, 0, -y * PULL);
      });
      function end(e) {
        if (e.pointerId !== id) return;
        id = null; s.held = false; t.classList.remove("pui-toast--held");
        if (e.timeStamp - lastT > 80) speed = 0; // it had stopped before letting go
        var m = new DOMMatrix(getComputedStyle(t).transform);
        if (m.f > 0) { // pulled down: back to rest
          var a = t.animate([{ transform: "translateY(" + m.f + "px)" }, { transform: "translateY(0)" }], { duration: LET_GO, easing: EO });
          s.jobs = [a]; t.style.transform = at(0); arm(s, STAY_AFTER_HOLD); return;
        }
        var gone = e.type !== "pointercancel" && (speed > FLICK || where(t) * TRAVEL > SWIPE);
        if (gone) leave(s, LET_GO); else { travel(s, 0, LET_GO); arm(s, STAY_AFTER_HOLD); }
      }
      t.addEventListener("pointerup", end); t.addEventListener("pointercancel", end);
    }

    // A toast is already there: it keeps its place and its words change. Nothing stacks, nothing leaves and re-enters.
    function replace(s, toast) {
      var next = toast._pui.content, old = s.inner();
      var q = where(s.toast);
      s.toast.appendChild(next);
      s.content = next;
      old.forEach(function (c) { c.animate([{ opacity: getComputedStyle(c).opacity }, { opacity: 0 }], { duration: SWAP_OUT, easing: EO, fill: "both" }).finished.then(function () { c.remove(); }, function () { c.remove(); }); });
      next.style.opacity = "0";
      if (q > 0 || s.leaving) { old.forEach(function (c) { c.remove(); }); enter(s); return; }
      next.style.opacity = "1";
      next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SWAP_IN, delay: SWAP_DELAY, easing: EO, fill: "backwards" });
      if (!s.held) arm(s, STAY);
    }

    // box: the phone box that holds the pages (position relative). The toast belongs to it, not to a page, so it stays
    // while pages change under it. Waits for a page change that is still running.
    function showToast(box, toast) {
      return whenIdle(box).then(function () {
        var layer = layerOf(box), s = box._puiToast;
        layer._pui.live.textContent = "";
        setTimeout(function () { layer._pui.live.textContent = toast._pui.say; }, 50); // a fresh change, so it is read out
        if (s) { replace(s, toast); return true; }
        toast.setAttribute("aria-hidden", "true"); // the live line is what gets read
        var status = StatusBar(); status.classList.add("pui-toast-layer__status");
        // The drawn island has a soft white rim; on this copy it would show as a light line where the toast meets it.
        var rim = status.querySelector("g[filter]"); if (rim) rim.remove();
        s = box._puiToast = { box: box, toast: toast, status: status, content: toast._pui.content, shadow: toast.querySelector(".pui-toast__shadow"),
          jobs: [], run: 0, timer: 0, leaving: false, held: false };
        s.inner = function () { return [s.content]; };
        place(s, 1);
        layer.appendChild(toast); layer.appendChild(status);
        attach(s);
        return enter(s);
      });
    }
    function hideToast(box) { var s = box._puiToast; return s ? leave(s, OUT, EIO) : Promise.resolve(false); }

    // Confirm, then move (Hadar, 29 Dec): the button turns disabled at the tap, the toast lands, a short beat, and only
    // then the page goes back under it. move: starts the page change and returns its promise. Taps on the page wait.
    var BEAT = 200; // ms after the toast has landed
    function toastThenMove(box, toast, move, button) {
      var pages = [].slice.call(box.querySelectorAll(":scope > .pui-page"));
      pages.forEach(function (p) { p.inert = true; });
      if (button) button.disabled = true;
      return whenIdle(box).then(function () {
        showToast(box, toast);
        return new Promise(function (go) { setTimeout(go, IN + BEAT); });
      }).then(function () {
        pages.forEach(function (p) { p.inert = false; });
        return move();
      }).then(function (r) { if (button) button.disabled = false; return r; });
    }

    return { Toast: Toast, showToast: showToast, hideToast: hideToast, toastThenMove: toastThenMove };
  })();

  var motion = { EO: EO, EIO: EIO, updateBudgetCard: updateBudgetCard, settleSlider: settleSlider, reduced: reduced, anim: anim, setButton: setButton, swapIn: swapIn, swapOut: swapOut,
    chartIn: chartIn, chartOut: chartOut, hideOnScroll: hideOnScroll, push: push, pop: pop, enterEdit: enterEdit, exitEdit: exitEdit,
    slide: slide, attachSwipe: attachSwipe, busy: busy, whenIdle: whenIdle, keyboardIn: keyboardIn, keyboardOut: keyboardOut, keyboardSet: keyboardSet, setPager: setPager,
    showToast: toastParts.showToast, hideToast: toastParts.hideToast, toastThenMove: toastParts.toastThenMove };

  window.PersoneticsUI = {
    StatusBar: StatusBar,
    Nav: Nav,
    TransactionRow: TransactionRow,
    TransactionTable: TransactionTable,
    AccountTile: AccountTile,
    Pager: Pager,
    AccountSelector: AccountSelector,
    DataBlock: DataBlock,
    DataBlocks: DataBlocks,
    HeroBlock: HeroBlock,
    BackButton: BackButton,
    PageHeader: PageHeader,
    MonthTab: MonthTab,
    MonthPicker: MonthPicker,
    Bar: Bar,
    BarChart: BarChart,
    TeaserText: TeaserText,
    BarCompare: BarCompare,
    MiniBarChart: MiniBarChart,
    TeaserImage: TeaserImage,
    InboxTeaser: InboxTeaser,
    DashboardTeaser: DashboardTeaser,
    DashboardInsightsBox: DashboardInsightsBox,
    PushNotification: PushNotification,
    LockScreen: LockScreen,
    TrackerCard: TrackerCard,
    LookAheadCalendarDay: LookAheadCalendarDay,
    LookAheadVisual: LookAheadVisual,
    BalanceMonitorVisual: BalanceMonitorVisual,
    Button: Button,
    ButtonFloating: ButtonFloating,
    Icon: Icon,
    IconButton: IconButton,
    ProgressBar: ProgressBar,
    Toggle: Toggle,
    ChartMonth: ChartMonth,
    SpendingChart: SpendingChart,
    TrackerInsightBox: TrackerInsightBox,
    CategoryRow: CategoryRow,
    CategoryList: CategoryList,
    CategoryTag: CategoryTag,
    AmountSlider: AmountSlider,
    BudgetSetupCard: BudgetSetupCard,
    Page: Page,
    EditSwap: EditSwap,
    AmountInput: AmountInput,
    SettingRow: SettingRow,
    SettingList: SettingList,
    Keyboard: Keyboard,
    IntroSlide: IntroSlide,
    SetupStep: SetupStep,
    Toast: toastParts.Toast,
    motion: motion,
    categories: CATEGORIES.slice(),
    trackerIcons: TRACKER_ICONS.slice(),
    settingIcons: SETTING_ICONS.slice()
  };
})();
