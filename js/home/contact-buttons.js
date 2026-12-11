(function () {
  // Ways to find me (home-page-spec §9.1, Hadar 10–11 Dec).
  //
  // - Email: one click opens AND copies the address. Copy copies again; the
  //   check draws in where "Copy" was, holds, then the button closes. Width
  //   never changes between Open and Copied.
  // - Phone: click opens to icon + number. No copy.
  // - One open at a time. An open button stays open until another button is
  //   clicked or the block leaves the viewport (ViewportGate onExit).
  // - Open and close morph the box's width (CSS .is-morphing), so the
  //   neighbours are pushed along. Leaving the viewport closes instantly.
  var ADDRESS = 'sosnalina@gmail.com';
  // Check draw (240ms) + hold 1s (Hadar, 11 Dec: longer than the
  // standard 0.5s, twice).
  var COPIED_CLOSE_MS = 1240;

  var block = document.querySelector('[data-contact-block]');
  if (!block) return;

  var email = block.querySelector('[data-contact="email"]');
  var phone = block.querySelector('[data-contact="phone"]');
  var status = email.querySelector('.home-previously__contact-status');
  var closeTimer = 0;

  function expanderOf(el) {
    return el === email ? el.querySelector('.home-previously__contact-toggle') : el;
  }

  function endMorph(el) {
    el.classList.remove('is-morphing');
    el.style.width = '';
  }

  // Changes the state; when animate is set and the width changes, morphs from
  // the old width to the new one. offsetWidth is the layout width, unaffected
  // by the page's scale transform.
  function setState(el, state, animate) {
    if (el.dataset.state === state) return;
    var from = el.offsetWidth;
    endMorph(el);
    el.dataset.state = state;
    expanderOf(el).setAttribute('aria-expanded', state === 'closed' ? 'false' : 'true');
    // Email's icon button sits under the open box: keep it out of the tab order.
    if (el === email) expanderOf(el).tabIndex = state === 'closed' ? 0 : -1;
    if (!animate) return;
    var to = el.offsetWidth;
    if (from === to) return;
    el.style.width = from + 'px';
    void el.offsetWidth; // commit the start width before the transition
    el.classList.add('is-morphing');
    el.style.width = to + 'px';
  }

  [email, phone].forEach(function (el) {
    el.addEventListener('transitionend', function (e) {
      if (e.target === el && e.propertyName === 'width') endMorph(el);
    });
  });

  function closeAll(except, animate) {
    clearTimeout(closeTimer);
    [email, phone].forEach(function (el) {
      if (el !== except) setState(el, 'closed', animate);
    });
    if (except !== email) status.textContent = '';
  }

  function copyAddress() {
    if (!navigator.clipboard) return Promise.reject();
    return navigator.clipboard.writeText(ADDRESS);
  }

  email.querySelector('.home-previously__contact-toggle').addEventListener('click', function () {
    closeAll(email, true);
    setState(email, 'open', true);
    copyAddress().then(function () { status.textContent = 'Email address copied'; }, function () {});
  });

  email.querySelector('.home-previously__contact-copy').addEventListener('click', function () {
    copyAddress().then(function () {
      setState(email, 'copied', false);
      status.textContent = 'Email address copied';
      clearTimeout(closeTimer);
      closeTimer = setTimeout(function () { setState(email, 'closed', true); }, COPIED_CLOSE_MS);
    }, function () {});
  });

  phone.addEventListener('click', function () {
    if (phone.dataset.state === 'open') return;
    closeAll(phone, true);
    setState(phone, 'open', true);
  });

  // LinkedIn and WhatsApp: clicking another button closes the open one.
  block.querySelectorAll('[data-contact="link"]').forEach(function (a) {
    a.addEventListener('click', function () { closeAll(null, true); });
  });

  if (window.ViewportGate) {
    window.ViewportGate.observe(block, {
      onEnter: function () {},
      onExit: function () { closeAll(null, false); }
    });
  }
})();
