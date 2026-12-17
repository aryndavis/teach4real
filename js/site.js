/* Teach4Real site: tab routing and mockup viewer */
{
  const $ = s => document.querySelector(s);
  const PAGES = ['overview', 'prototype', 'mockups', 'lesson', 'objectives', 'fundamentals'];

  const MOCKS = [
    {
      f: 'think',
      t: '1 · Stuck? Think first',
      c: 'Michael asks for "the theme." School Mode asks what surprised him, then gives Hint 1 of 3, pointing back to Act 1, Scene 5. His private jot and a turn-and-talk prompt sit beside the chat.',
    },
    {
      f: 'check',
      t: '2 · Check AI against the reading',
      c: 'An AI answer claims Juliet is 16. Michael marks it "Not supported," cites the Nurse in Act 1, Scene 3, and finishes the starter "The AI said ___, but the text shows ___."',
    },
    {
      f: 'exit',
      t: '3 · Ungraded exit ticket',
      c: 'Quick reflection questions at the end of class. The prototype version adds a new question students answer on their own, with hints turned off.',
    },
    {
      f: 'teacher',
      t: '4 · Teacher view',
      c: 'What Ms. Smith sees: student questions grouped by topic, with possible gaps flagged and never with names.',
    },
    {
      img: 'digital-prototype.png',
      t: '5 · Original wireframe',
      c: 'Our wireframe from before the prototype: a chat window with the reading for the week beside it, hint starters like "I\'m stuck" and "Does the text mention" below it, and a knowledge dump box. Select the image to see it full size.',
    },
    {
      f: 'wireframes',
      t: '6 · Clickable wireframes',
      c: 'A clickable version we made later from the original wireframe. Click a hint, a line, or a box to see what School Mode does next. Each click is added to the path at the bottom, and you can select any step to go back to it.',
    },
  ];

  let cur = 0;

  function showMock(i) {
    cur = i;
    const m = MOCKS[i];

    // Most mockups are HTML screens; a few are images
    $('#mframe').hidden = !!m.img;
    $('#mimg').hidden = !m.img;
    if (!m.img) {
      $('#mframe').style.height = '';
      $('#mframe').src = 'mockups/' + m.f + '.html';
    }

    $('#mcap').textContent = m.c;

    document
      .querySelectorAll('#mtabs button')
      .forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  }

  $('#mtabs').innerHTML = MOCKS.map(
    (m, i) => `<button type="button" data-m="${i}">${m.t}</button>`,
  ).join('');

  $('#mtabs').addEventListener('click', e => {
    const b = e.target.closest('[data-m]');
    if (b) showMock(+b.dataset.m);
  });

  // The wireframes report their own height
  window.addEventListener('message', e => {
    const h = e.data && e.data.wireframeHeight;
    if (e.source === $('#mframe').contentWindow && MOCKS[cur].f === 'wireframes' && h > 0) {
      $('#mframe').style.height = h + 'px';
    }
  });

  // Loads a fresh copy of the demo, so it works even if the demo itself gets stuck
  $('#resetDemo').addEventListener('click', () => {
    $('#demo').contentWindow.location.replace(`school-mode/index.html?reset=${Date.now()}`);
  });

  function route() {
    const h = location.hash.slice(1);
    const p = PAGES.includes(h) ? h : 'overview';

    PAGES.forEach(k => {
      $('#pg-' + k).hidden = k !== p;
    });

    document.querySelectorAll('.tabs a').forEach(a => {
      if (a.getAttribute('href') === '#' + p) {
        a.setAttribute('aria-current', 'page');
      } else {
        a.removeAttribute('aria-current');
      }
    });

    if (p === 'mockups' && !$('#mframe').getAttribute('src')) showMock(cur);
  }

  window.addEventListener('hashchange', () => {
    route();
    window.scrollTo(0, 0);
  });

  route();
}
