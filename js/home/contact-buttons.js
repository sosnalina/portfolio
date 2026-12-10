(function () {
  // Ways to find me (home-page-spec §9.1, Hadar 10 Dec). Static build: state
  // changes are instant. Motion (the check drawing in, the close after
  // Copied) is a separate gate and is not here yet.
  //
  // - Email: one click opens AND copies the address. Copy copies again and
  //   shows the check in place of "Copy". Width never changes.
  // - Phone: click opens to icon + number. No copy.
  // - One open at a time. An open button stays open until another button is
  //   clicked or the block leaves the viewport (ViewportGate onExit).
  var ADDRESS = 'sosnalina@gmail.com';

  var block = document.querySelector('[data-contact-block]');
  if (!block) return;

  var email = block.querySelector('[data-contact="email"]');
  var phone = block.querySelector('[data-contact="phone"]');
  var status = email.querySelector('.home-previously__contact-status');

  function setState(el, state) {
    el.dataset.state = state;
    var expander = el === email ? el.querySelector('.home-previously__contact-toggle') : el;
    expander.setAttribute('aria-expanded', state === 'closed' ? 'false' : 'true');
  }

  function closeAll(except) {
    [email, phone].forEach(function (el) {
      if (el !== except) setState(el, 'closed');
    });
    status.textContent = '';
  }

  function copyAddress() {
    if (!navigator.clipboard) return Promise.reject();
    return navigator.clipboard.writeText(ADDRESS);
  }

  email.querySelector('.home-previously__contact-toggle').addEventListener('click', function () {
    closeAll(email);
    setState(email, 'open');
    copyAddress().then(function () { status.textContent = 'Email address copied'; }, function () {});
  });

  email.querySelector('.home-previously__contact-copy').addEventListener('click', function () {
    copyAddress().then(function () {
      setState(email, 'copied');
      status.textContent = 'Email address copied';
    }, function () {});
  });

  phone.addEventListener('click', function () {
    if (phone.dataset.state === 'open') return;
    closeAll(phone);
    setState(phone, 'open');
  });

  // LinkedIn and WhatsApp: clicking another button closes the open one.
  block.querySelectorAll('[data-contact="link"]').forEach(function (a) {
    a.addEventListener('click', function () { closeAll(null); });
  });

  if (window.ViewportGate) {
    window.ViewportGate.observe(block, {
      onEnter: function () {},
      onExit: function () { closeAll(null); }
    });
  }
})();
