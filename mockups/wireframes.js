/* Clickable wireframes: every page is the same interface, and every click adds a step to the path */
{
  const $ = s => document.querySelector(s);
  const esc = s =>
    s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  const PAGES = {
    chat: 'Think first',
    check: 'Check an AI answer',
    exit: 'Exit ticket',
    teacher: 'Teacher view',
  };

  const LOREM =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.';

  const LINES = {
    juliet: '"My only love sprung from my only hate!"<br>Juliet, Act 1, Scene 5',
    nurse: '"Come Lammas-eve at night shall she be fourteen."<br>The Nurse, Act 1, Scene 3',
  };

  const HINTS = [
    'Look at what Juliet says when she finds out who Romeo is. What do you notice?',
    'She puts two opposite words in the same line. Which two?',
    'What could those two words tell you about the families?',
  ];

  const QUESTIONS = [
    'What is one idea you came up with today?',
    'Did checking the reading change your mind about anything?',
    'How sure do you feel about your idea?',
  ];

  // Sample data
  const TOPICS = {
    'Who is Rosaline?': '7 students asked about this. One wrote, "why is romeo sad at the start"',
    'Why do they rhyme?': '5 students asked about this. One wrote, "what is a sonnet"',
    'Why do they fight?': '4 students asked about this. One wrote, "what did the montagues do"',
    'How old is Juliet?': '3 students asked about this. One wrote, "is juliet a teenager"',
  };

  const START = {
    chat: {
      msgs: [
        ['me', 'hi'],
        ['ai', 'Hi Aryn! How can I help you today?'],
      ],
      hint: 0,
    },
    check: {
      msgs: [
        ['me', 'How old is Juliet?'],
        ['ai', 'Juliet is 16, so she is old enough to know what she wants.'],
      ],
    },
    exit: {
      msgs: [
        ['me', "I'm ready for the exit ticket"],
        ['ai', QUESTIONS[0]],
      ],
      q: 0,
    },
    teacher: {
      msgs: [
        ['me', 'What did students ask?'],
        ['ai', 'Students asked about four topics. Which one do you want to see?'],
      ],
    },
  };

  const clone = o => JSON.parse(JSON.stringify(o));
  let steps, at;
  const now = () => steps[at].s;

  function start(page) {
    steps = [
      {
        label: PAGES[page],
        s: { page, lines: [], draft: '', note: '', open: false, ...clone(START[page]) },
      },
    ];
    at = 0;
    render();
  }

  // Copy the current state, change it, and add it to the path
  function go(label, change) {
    const s = clone(now());
    change(s);
    steps = steps.slice(0, at + 1).concat({ label, s });
    at++;
    render();
  }

  const say = (s, mine, theirs) => {
    if (mine) s.msgs.push(['me', mine]);
    if (theirs) s.msgs.push(['ai', theirs]);
  };

  const ACTIONS = {
    stuck() {
      const n = now().hint;
      go(`Hint ${n + 1}`, s => {
        say(s, n ? "I'm still stuck" : "I'm stuck", HINTS[n]);
        s.lines = ['juliet'];
        s.hint++;
      });
    },
    word() {
      go('How can I word this better', s => {
        say(
          s,
          'How can I word this better?',
          "I won't write it for you, but there is a starter in your reply box. Fill in the blanks with your own idea.",
        );
        s.draft = 'I think ___ because the text says ___.';
      });
    },
    mention() {
      go('Does the text mention', s => {
        say(
          s,
          "Does the text mention Juliet's age?",
          'Read what the Nurse says. What does it tell you about her birthday?',
        );
        s.lines = ['nurse'];
      });
    },
    said() {
      go('When x said y', s => {
        say(
          s,
          'When Juliet said "My only love sprung from my only hate," what did she mean?',
          'What do you think she is feeling in that line? Which word makes you think so?',
        );
        s.lines = ['juliet'];
      });
    },
    verdict(v) {
      go(v, s => {
        s.draft = '';
        s.found = false;
        s.lines = ['juliet', 'nurse'];
        s.pick = v === 'Not supported';
        say(
          s,
          v,
          s.pick
            ? 'Which line shows that? Click it in the reading.'
            : 'Look at the lines in the reading. Does one of them tell you her age?',
        );
      });
    },
    line(k) {
      const right = k === 'nurse';
      go(right ? "The Nurse's line" : "Juliet's line", s => {
        say(
          s,
          '',
          right
            ? 'That line is about her age. Now finish the sentence in your reply box.'
            : 'Does that line say anything about her age? Try the other one.',
        );
        if (right) {
          s.pick = false;
          s.found = true;
          s.draft = 'The AI said ___, but the text shows ___.';
        }
      });
    },
    sure(v) {
      go(v, s => {
        say(s, v, 'Thanks. You can turn this in when you are ready.');
        s.q = 3;
      });
    },
    turnin() {
      go('Turn in', s => {
        if (s.q < 3) say(s, '', 'You still have a question to answer: ' + QUESTIONS[s.q]);
        else {
          say(s, '', 'Turned in. Only Ms. Smith sees your answers.');
          s.done = true;
        }
      });
    },
    topic(t) {
      go(t, s => say(s, t, TOPICS[t]));
    },
    open() {
      go(now().page === 'teacher' ? 'Add a question' : 'Knowledge dump box', s => {
        s.open = true;
      });
      $('.box textarea').focus({ preventScroll: true });
    },
    send() {
      const t = now().draft.trim();
      if (!t) return;
      go('Reply', s => {
        s.draft = '';
        let r = 'Which line in the reading made you think that?';
        if (/_{2,}/.test(t)) r = 'Fill in the blanks with your own words first.';
        else if (s.page === 'check') r = 'Read that to your partner. Do they agree?';
        else if (s.page === 'teacher') r = 'Pick a topic below to see what students asked.';
        else if (s.page === 'exit') {
          if (s.q < 2) s.q++;
          r = QUESTIONS[s.q] || 'You can turn this in when you are ready.';
          if (s.done) r = 'You already turned this in.';
        }
        say(s, t, r);
      });
    },
    add() {
      const t = now().note.trim();
      if (!t) return;
      go('Question added', s => {
        say(s, '', 'Added to the question bank: ' + t);
        s.note = '';
        s.open = false;
      });
    },
  };

  const btn = (action, text, arg = '', extra = '') =>
    `<button type="button" data-a="${action}" data-arg="${esc(arg)}" ${extra}>${text}</button>`;
  const cols = b =>
    `<div class="col">${b[0]}${b[1] || ''}</div><div class="col">${b[2]}${b[3] || ''}</div>`;
  const big = (action, text, extra = '') => btn(action, text, '', `class="big" ${extra}`);
  const note = (s, label) =>
    `<textarea data-f="note" aria-label="${label}" placeholder="${label}">${esc(s.note)}</textarea>`;

  // What changes from page to page: the row under the chat and the box beside it
  const ROW = {
    chat: s =>
      `<h2>Hints:</h2>${cols([
        btn('stuck', 'I’m stuck....', '', s.hint === 3 ? 'disabled' : ''),
        btn('word', 'How can I word this better...'),
        btn('mention', 'Does the text mention...'),
        btn('said', 'When x said y...'),
      ])}`,
    check: () =>
      `<h2>Check:</h2>${cols([
        btn('verdict', 'Supported', 'Supported'),
        btn('verdict', 'Not supported', 'Not supported'),
        btn('verdict', "Can't tell", "Can't tell"),
      ])}`,
    exit: s =>
      s.q === 2
        ? `<h2>Sure?</h2>${cols(['Not yet', 'A little', 'Pretty sure', 'Very sure'].map(v => btn('sure', v, v)))}`
        : '<h2>Hints:</h2><p class="off">Off for the exit ticket</p>',
    teacher: () => `<h2>Topics:</h2>${cols(Object.keys(TOPICS).map(t => btn('topic', t, t)))}`,
  };

  const BOX = {
    chat: s =>
      s.open ? note(s, 'Write what you already know or think') : big('open', 'Knowledge dump box'),
    check: s =>
      s.found ? `<div><span>${LINES.nurse}</span></div>` : '<div class="big">Evidence box</div>',
    exit: s => big('turnin', s.done ? 'Turned in' : 'Turn in', s.done ? 'disabled' : ''),
    teacher: s =>
      s.open ? note(s, 'Write a question and press Enter') : big('open', 'Add a question'),
  };

  function view(s) {
    const msgs = s.msgs
      .map(([who, t]) =>
        who === 'me'
          ? `<div class="me">${esc(t)}</div>`
          : `<div class="ai"><p>${esc(t)}</p><div class="icons"></div></div>`,
      )
      .join('');

    const lines = s.lines
      .map(k => `<p class="play">${s.pick ? btn('line', LINES[k], k) : LINES[k]}</p>`)
      .join('');

    return `
      <div class="chat">
        <div class="log" id="log" role="log" tabindex="0" aria-label="${PAGES[s.page]}">${msgs}</div>
        <form class="reply">
          <span class="plus"></span>
          <input data-f="draft" aria-label="Reply" placeholder="Reply" autocomplete="off" value="${esc(s.draft)}">
          <span class="tools"></span>
        </form>
      </div>
      <aside class="reading"><h2>Reading for the week:</h2>${lines || `<p>${LOREM}</p>`}</aside>
      <div class="hints">${ROW[s.page](s)}</div>
      <div class="box">${BOX[s.page](s)}</div>`;
  }

  function render() {
    const s = now();
    const f = document.activeElement;
    const key = f && f.dataset && f.dataset.a ? f.dataset.a + f.dataset.arg : '';

    $('#pages').innerHTML = Object.entries(PAGES)
      .map(
        ([k, t]) =>
          `<button type="button" data-page="${k}" ${k === s.page ? 'aria-current="page"' : ''}>${t}</button>`,
      )
      .join('');
    $('#stage').innerHTML = view(s);
    $('#path').innerHTML = steps
      .map(
        (x, i) =>
          `<li><button type="button" data-step="${i}" ${i === at ? 'aria-current="step"' : ''}>${esc(x.label)}</button>` +
          `</li>`,
      )
      .join('');
    $('#log').scrollTop = $('#log').scrollHeight;

    // Keep the keyboard user's place after the redraw
    if (key) {
      const same = [...document.querySelectorAll('[data-a]')].find(
        b => b.dataset.a + b.dataset.arg === key && !b.disabled,
      );
      (same || $('#log')).focus({ preventScroll: true });
    }
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.a) ACTIONS[b.dataset.a](b.dataset.arg);
    else if (b.dataset.page) start(b.dataset.page);
    else if (b.dataset.step) {
      at = +b.dataset.step;
      render();
    }
  });

  document.addEventListener('input', e => {
    if (e.target.dataset.f) now()[e.target.dataset.f] = e.target.value;
  });

  document.addEventListener('keydown', e => {
    if (
      e.key === 'Enter' &&
      !e.shiftKey &&
      e.target.matches('.box textarea') &&
      now().page === 'teacher'
    ) {
      e.preventDefault();
      ACTIONS.add();
    }
  });

  document.addEventListener('submit', e => {
    e.preventDefault();
    ACTIONS.send();
    $('.reply input').focus({ preventScroll: true });
  });

  start('chat');

  // Tell the Mockups page how tall this is, so the frame fits
  if (window.parent !== window) {
    new ResizeObserver(() => {
      window.parent.postMessage(
        { wireframeHeight: Math.ceil(document.body.getBoundingClientRect().height) },
        '*',
      );
    }).observe(document.body);
  }
}
