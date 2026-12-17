/* School Mode prototype: rule-based (ELIZA-style) Socratic question engine.
   No AI model. It only knows the readings the teacher adds. */
{
  const $ = s => document.querySelector(s);

  const esc = s =>
    String(s).replace(
      /[&<>"']/g,
      c =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[c],
    );

  /* ---------- Readings: the only information School Mode has ---------- */
  const SAMPLE_READING = {
    id: 'r1',
    title: 'Romeo and Juliet, Act 1 (excerpts)',
    text: `CHORUS (Prologue): Two households, both alike in dignity,
CHORUS (Prologue): In fair Verona, where we lay our scene,
CHORUS (Prologue): From ancient grudge break to new mutiny,
CHORUS (Prologue): Where civil blood makes civil hands unclean.
CHORUS (Prologue): A pair of star-cross'd lovers take their life;
ROMEO (1.1): She hath forsworn to love, and in that vow
ROMEO (1.1): Do I live dead that live to tell it now.
ROMEO (1.1): Love is a smoke raised with the fume of sighs;
CAPULET (1.2): My child is yet a stranger in the world;
CAPULET (1.2): She hath not seen the change of fourteen years;
CAPULET (1.2): Let two more summers wither in their pride,
CAPULET (1.2): Ere we may think her ripe to be a bride.
NURSE (1.3): Come Lammas-eve at night shall she be fourteen;
JULIET (1.3): It is an honour that I dream not of.
ROMEO (1.5): Did my heart love till now? forswear it, sight!
ROMEO (1.5): For I ne'er saw true beauty till this night.
TYBALT (1.5): This, by his voice, should be a Montague.
TYBALT (1.5): Fetch me my rapier, boy.
ROMEO (1.5): If I profane with my unworthiest hand
ROMEO (1.5): This holy shrine, the gentle fine is this:
JULIET (1.5): My only love sprung from my only hate!
JULIET (1.5): Too early seen unknown, and known too late!
JULIET (1.5): Go ask his name: if he be married,
JULIET (1.5): My grave is like to be my wedding bed.`,
    defs: {
      mutiny: 'open fighting or rebellion',
      forsworn: 'sworn to give something up',
      rapier: 'a thin, sharp sword',
      profane: 'to treat something holy with disrespect',
    },
  };

  const EXAMPLE_AI = `In Act 1, Romeo has never been in love before he meets Juliet. Juliet is 16, and her father wants her to marry Paris right away. When they meet, Juliet says, "Love is a smoke raised with the fume of sighs." Romeo tells his friends, "Fortune favors the bold, and so do I." At the party, Tybalt recognizes Romeo by his voice.`;

  // Made-up student messages, one list per conversation. School Mode's own rules write the replies.
  const SAMPLE_CHATS = [
    ['why is romeo so sad at the start', 'who is rosaline', 'i think romeo falls in love too fast'],
    [
      'what does mutiny mean',
      'why do they fight, what is the grudge',
      'i think the grudge is never explained',
    ],
    [
      "i'm stuck on the prologue",
      "what does star-cross'd mean",
      'i think the prologue gives away the ending',
    ],
    [
      'is juliet really only 13',
      "i'm confused about the fourteen years part",
      "i think juliet's father wants her to wait",
    ],
    ['why does tybalt want his rapier', 'i think tybalt is looking for a fight'],
    ['what is the shrine thing', 'what does profane mean', 'why is it called a holy shrine'],
    ['just tell me the theme', 'idk what to write', 'help me start'],
    [
      'why does juliet say my only love sprung from my only hate',
      'i think she is scared because of the feud',
    ],
    [
      'can you write my paragraph',
      "i'm stuck",
      'i see it differently, i think romeo is just dramatic',
    ],
    ['why does the prologue say they take their life', 'what does dignity mean'],
  ];

  // Themes for the sample reading. Readings a teacher adds are grouped by their own words.
  const THEMES = [
    ['Romeo and Rosaline', /rosaline|romeo.*(sad|dramatic|too fast)|forsworn/],
    ['The feud', /fight|grudge|feud|tybalt|rapier|montague|my only hate/],
    ["Juliet's age and marriage", /\bage\b|how old|\b1[34]\b|fourteen|father|marr|lammas/],
    ['Romeo and Juliet meeting', /shrine|my only love|first sight|\bparty\b/],
    ['The prologue', /prologue|star-cross|take their life/],
  ];

  // The exit ticket students start with. Teachers can edit it in the demo.
  const TICKET_QUESTIONS = [
    {
      id: 'q1',
      type: 'text',
      q: "Pick a part of the reading you didn't talk about today. What does it show? Include a line from the text.",
    },
    { id: 'q2', type: 'text', q: 'Your idea from today, in your own words' },
    {
      id: 'q3',
      type: 'text',
      q: 'Did you keep your idea or change it? What in the reading made the difference?',
    },
    {
      id: 'q4',
      type: 'choice',
      q: 'How sure do you feel about your idea?',
      options: ['Not yet', 'A little', 'Pretty sure', 'Very sure'],
    },
    {
      id: 'q5',
      type: 'choice',
      q: 'Next class, how would you like to share?',
      options: ['Out loud', 'Out loud, after a partner', 'In writing'],
    },
  ];

  // Made-up class. Answers are in question order, and '' means the student skipped it.
  const SAMPLE_CLASS = [
    {
      name: 'Jasmine',
      answers: [
        'Juliet says "My only love sprung from my only hate!" so she already knows it will be hard.',
        "Romeo moves on from Rosaline too fast, so maybe his love isn't that deep yet.",
        'Kept it. The line about Rosaline in Scene 1 backs it up.',
        'A little',
        'Out loud, after a partner',
      ],
    },
    {
      name: 'Daniel',
      answers: [
        '',
        'The feud makes everyone ready to fight, even at a party.',
        "Changed it a bit after reading Tybalt's lines.",
        'Pretty sure',
        'In writing',
      ],
    },
    { name: 'Sofia' },
    { name: 'Marcus' },
    { name: 'Emily' },
  ];

  const SAMPLE_TICKETS = SAMPLE_CLASS.filter(s => s.answers).map(s => ({
    name: s.name,
    answers: TICKET_QUESTIONS.map((q, i) => ({ q: q.q, a: s.answers[i] })),
  }));

  const STOP = new Set(
    'the a an and or but if then of to in on at for with by from is are was were be been am i you he she it we they me my your his her its our their this that these those what why how when where who whom which do does did done not no yes so as can could would should will just really very about into out up down over again more most some any all there here than too also only own same such each other think thought feel like looking look because know knew really seems seem guess idea mean means meaning says said say part line lines reading read people thing things get got going want wants make makes'.split(
      ' ',
    ),
  );

  const words = s =>
    (s.toLowerCase().match(/[a-z][a-z'\-]*/g) || []).map(w => w.replace(/^'+|'+$/g, ''));

  const norm = s =>
    s
      .toLowerCase()
      .replace(/[“”‘’]/g, "'")
      .replace(/[^a-z0-9' ]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  /* ---------- Socratic question types + bank (generic) ---------- */
  const TYPES = {
    clarify: { name: 'Clarify', q: 'What do you mean?' },
    evidence: { name: 'Evidence', q: 'How do you know?' },
    views: { name: 'Other views', q: 'Who might disagree?' },
    implications: { name: 'What follows', q: 'So what?' },
    assumptions: { name: 'Assumptions', q: 'What are you assuming?' },
  };

  const MOVES = Object.keys(TYPES);

  const BANK = {
    clarify: [
      'What do you mean by that?',
      'Can you say that another way?',
      'Which part of the reading are you thinking about?',
      'Which part of your idea feels most important to you?',
    ],
    evidence: [
      'What in the reading makes you think that?',
      'Which line would you point to?',
      "How could you check whether that's true?",
      'Is there a moment in the reading that backs that up?',
    ],
    views: [
      'What might someone who disagrees with you say?',
      'How might a different character see this?',
      'Is there another way to read that part?',
      'What do you think your partner would say?',
    ],
    implications: [
      "If that's true, what might happen later?",
      'So what? Why does that matter for the reading as a whole?',
      'How does that connect to the rest of the reading?',
      'What does that suggest about the big idea of the reading?',
    ],
    assumptions: [
      'What are you assuming when you say that?',
      'Is that always true, or just here?',
      'What would change your mind?',
    ],
  };

  const CUSTOM = new Set();

  // Hints from least to most specific. The more ideas a student has explained, the earlier
  // in this list they start. If they're still stuck, the next hint is more specific.
  const HINTS = [
    'What would make your idea stronger?',
    'Which part of the reading connects to your idea? Go back and reread it.',
    'Read this line again. What do you notice?',
    'Pick one word or phrase from that part. Why might it matter?',
    'Try finishing this sentence in your own words: "In this part of the reading, ___ because ___."',
  ];

  const LINE_HINT = 2;

  // Support for an assigned question: understand it, find evidence, then connect the two
  const ASSIGN_HINTS = [
    'Put the assignment question in your own words. What is it asking you to do?',
    'Which word in the question matters most? Find a part of the reading that connects to it.',
    'Choose one line you could use. How does it help you answer the question?',
  ];

  /* ---------- State ---------- */
  const S = {
    readings: [SAMPLE_READING],
    reading: 'r1',
    msgs: [],
    idea: false,
    askedSmall: false,
    hintUsed: 0,
    hintTotal: 0,
    shared: 0,
    ans: 0,
    step: 0,
    pick: {},
    moves: {},
    assignments: [
      {
        id: 'a1',
        reading: 'r1',
        q: 'How does the feud affect Romeo and Juliet in Act 1? Use at least one line from the text.',
        used: 0,
      },
    ],
    lastText: '',
    awaitingWord: false,
    maxHints: 3,
    askFirst: true,
    labels: true,
    chk: null,
    checks: [],
    ticketQs: TICKET_QUESTIONS.map(q => ({ ...q, options: [...(q.options || [])] })),
    draft: {},
    ticket: null,
    warm: [],
    user: null,
    app: null,
    booted: false,
  };

  MOVES.forEach(m => (S.moves[m] = 0));
  const R = () => S.readings.find(r => r.id === S.reading) || S.readings[0];
  const lines = r =>
    r.text
      .split('\n')
      .map(x => x.trim())
      .filter(Boolean);

  const vocab = r => {
    if (!r._v) {
      r._v = new Set(words(r.text));
    }

    return r._v;
  };

  function keywords(s, r) {
    const v = vocab(r);

    return [...new Set(words(s))].filter(
      w =>
        w.length > 2 &&
        !STOP.has(w) &&
        (v.has(w) || (w.length > 4 && [...v].some(x => x.startsWith(w.slice(0, 5))))),
    );
  }

  function quotes(s) {
    const out = [];
    const re = /["“]([^"”]{8,})["”]/g;
    let m;

    while ((m = re.exec(s))) {
      if (m[1].trim().split(/\s+/).length >= 3) out.push(m[1].trim());
    }

    return out;
  }

  function quoteFound(q, r) {
    const nq = norm(q).replace(/\s*\(line \d+\)$/, '');
    const nt = norm(
      lines(r)
        .map(l => l.replace(/^[^:]{1,40}:\s*/, ''))
        .join(' '),
    );
    return nt.includes(nq);
  }

  // One form for looking words up: lowercase, straight apostrophes, letters only
  const wordKey = s =>
    s
      .toLowerCase()
      .replace(/[‘’]/g, "'")
      .replace(/[^a-z'\-]/g, '');

  function wordLines(w, r) {
    return lines(r)
      .map((t, i) => ({ t, i }))
      .filter(x => new RegExp('\\b' + w.replace(/[^a-z'\-]/g, '') + '\\b', 'i').test(x.t))
      .map(x => x.i)
      .slice(0, 3);
  }

  /* ---------- Engine (ELIZA-style rules, reading only) ---------- */
  const ANS =
    /(just tell me|tell me the (answer|theme)|give me the answer|what('?s| is) the answer|write (it|my|this|the)|can you (just )?(write|do|answer)|do (it|my)|answer for me|what('?s| is) the (theme|main idea|message)|summar)/;
  const STUCK =
    /(\bidk\b|i do ?n'?t know|no idea|stuck|confus|lost|\bhint\b|help me|don'?t get|not sure where)/;
  const WORD =
    /(what does ([a-z][a-z'\-]*) mean|what('?s| is) (a |an )?([a-z][a-z'\-]*)\??$|meaning of ([a-z][a-z'\-]*)|define ([a-z][a-z'\-]*)|a word mean)/;
  const DIS =
    /(see it differently|disagree|i don'?t think so|that'?s not (it|right|true)|another reading|different idea)/;
  const OPIN =
    /\b(i think|i feel|i believe|maybe|probably|i noticed|it seems|it shows|this makes me think|i'?m not sure,? but)\b\s*(?:that\s+)?(.*)/;

  const SWAP = {
    i: 'you',
    me: 'you',
    my: 'your',
    mine: 'yours',
    am: 'are',
    "i'm": "you're",
    im: "you're",
    myself: 'yourself',
    we: 'you',
    our: 'your',
    "i've": "you've",
    you: 'I',
    your: 'my',
  };

  const reflect = s =>
    s
      .replace(/[.!?]+$/, '')
      .split(/\s+/)
      .map(w => SWAP[w] ?? w)
      .join(' ');

  function pick(type) {
    const b = BANK[type];
    const i = (S.pick[type] || 0) % b.length;
    S.pick[type] = i + 1;
    return b[i];
  }

  function lastBot() {
    for (let i = S.msgs.length - 1; i >= 0; i--) {
      if (S.msgs[i].who === 'bot') return S.msgs[i];
    }

    return null;
  }

  function classify(t) {
    t = t.toLowerCase().trim();
    if (WORD.test(t)) return 'word';
    if (ANS.test(t)) return 'answer';
    if (DIS.test(t)) return 'disagree';
    if (STUCK.test(t)) return 'stuck';
    if (OPIN.test(t) || /\bbecause\b/.test(t)) return 'idea';

    if (t.endsWith('?') || /^(why|how|what|who|when|where|is|does|do|can)\b/.test(t)) {
      return 'question';
    }

    return 'idea';
  }

  function respond(raw) {
    const t = raw.toLowerCase().trim();
    const r = R();
    let kind = classify(t),
      out,
      m;

    if (S.awaitingWord && t.split(/\s+/).length <= 2 && !/[?]/.test(t)) {
      kind = 'word';
    }

    const prev = lastBot();

    if (prev && TYPES[prev.type] && kind !== 'answer' && kind !== 'stuck' && kind !== 'word') {
      S.moves[prev.type]++;
    }

    const qs = quotes(raw);

    // Four or more words of their own thinking counts as explaining an idea
    if (
      (kind === 'idea' && t.split(/\s+/).length >= 4) ||
      (kind === 'disagree' && t.split(/\s+/).length > 4)
    ) {
      S.shared++;
    }

    if (kind === 'word') {
      let w = S.awaitingWord && t.split(/\s+/).length <= 2 ? t.replace(/[^a-z'\-]/g, '') : null;
      if (!w && (m = t.match(WORD))) w = m[2] || m[5] || m[6] || m[7] || '';

      if (!w || w === 'a' || w === 'word' || STOP.has(w)) {
        S.awaitingWord = true;

        out = {
          type: 'back',
          text: "Which word? Type just the word and I'll show you where it shows up in the reading.",
        };
      } else {
        S.awaitingWord = false;
        const ls = wordLines(w, r);
        const key = wordKey(w);
        const def = Object.hasOwn(r.defs, key) ? r.defs[key] : '';

        out = def
          ? {
              type: 'clarify',
              text: `Ms. Smith's definition of "${w}" is: ${def}. ${
                ls.length
                  ? 'Read it again here. What does this part mean to you now?'
                  : 'How does that help you with the reading?'
              }`,
              lines: ls,
            }
          : ls.length
            ? {
                type: 'clarify',
                text: `"${w}" shows up here. Ms. Smith hasn't added a definition for it, but the words around it are clues. What do you think it means here? Take a guess.`,
                lines: ls,
              }
            : {
                type: 'back',
                text: `I can't find "${w}" in this reading. Check the spelling, or ask Ms. Smith or a dictionary. I only know the reading.`,
              };
      }
    } else if (kind === 'answer') {
      S.ans++;

      out = {
        type: 'back',
        text: "I won't write the answer. That part is yours. What do you think so far, even if it's only a guess?",
      };
    } else if (kind === 'disagree') {
      S.idea = true;

      out = {
        type: 'views',
        text: "Good. Your reading counts, even if it's different. How do you see it, and what in the text supports it?",
      };
    } else if (qs.length) {
      const miss = qs.filter(q => !quoteFound(q, r));
      S.idea = true;

      out = miss.length
        ? {
            type: 'clarify',
            text: `I can't find "${miss[0]}" word for word in the reading. Check the exact wording. A small change can change the meaning.`,
          }
        : {
            type: 'implications',
            text:
              'That line is in the reading. How does it support your idea? ' + pick('implications'),
          };
    } else if (kind === 'stuck') {
      out = hint();
    } else if (kind === 'idea' && (m = t.match(OPIN)) && m[2].length > 2) {
      S.idea = true;
      S.hintUsed = 0;

      // An idea that shares no words with the reading is unexpected, not wrong
      out = !keywords(raw, r).length
        ? {
            type: 'evidence',
            text:
              'You think ' +
              reflect(m[2]) +
              ". I didn't expect that, but it doesn't mean you're wrong. What in the reading led you there?",
          }
        : { type: 'evidence', text: 'You think ' + reflect(m[2]) + '. ' + pick('evidence') };
    } else if (kind === 'idea' && /\bbecause\b/.test(t)) {
      S.idea = true;
      S.hintUsed = 0;
      out = { type: 'views', text: 'Nice, you gave a reason. ' + pick('views') };
    } else if (kind === 'question') {
      S.hintUsed = 0;
      S.askedSmall = false;
      S.idea = false;

      out = {
        type: 'back',
        text: `You're wondering ${reflect(t)}. That's worth asking. What's your best guess so far, and what in the reading made you wonder?`,
      };
    } else if (/^(yes|no|yeah|yep|nah|nope|ok|okay|sure|kinda|i guess)\W*$/.test(t)) {
      out = { type: 'clarify', text: 'Say a little more. What makes you say that?' };
    } else {
      S.idea = true;
      const ty = MOVES[S.step % MOVES.length];
      S.step++;
      out = { type: ty, text: pick(ty) };
    }

    return { ...out, reading: r.id };
  }

  // The line that shares the most words with what the student last asked or said
  function relevantLine(r) {
    const said = S.msgs.filter(
      m =>
        m.who === 'me' &&
        !m.assignment &&
        (m.reading || r.id) === r.id &&
        classify(m.text) !== 'answer',
    );

    for (const m of said.reverse()) {
      const ks = keywords(m.text, r);

      const scores = lines(r).map(
        l => ks.filter(k => new RegExp('\\b' + k.slice(0, 5), 'i').test(l)).length,
      );

      const best = Math.max(0, ...scores);
      if (best) return scores.indexOf(best);
    }

    return -1;
  }

  function hint() {
    if (S.askFirst && !S.idea && !S.askedSmall && !S.shared) {
      S.askedSmall = true;

      return {
        type: 'clarify',
        text: "That's okay, being stuck is part of it. Let's make it smaller: what's one word, line or moment in the reading that stood out to you, even a little?",
      };
    }

    if (S.hintUsed >= S.maxHints) {
      return {
        type: 'back',
        text: `You've used all ${S.maxHints} hint${S.maxHints > 1 ? 's' : ''} for this question. Take a guess. A wrong guess still moves you forward, or try your idea on your partner.`,
      };
    }

    const start = S.shared >= 3 ? 0 : S.shared ? 1 : LINE_HINT;
    const level = Math.min(start + S.hintUsed, HINTS.length - 1);
    S.hintUsed++;
    S.hintTotal++;

    const line = level === LINE_HINT ? relevantLine(R()) : -1;

    const intro =
      S.hintUsed > 1
        ? "Here's a little more help."
        : [
            "You've explained a few ideas on your own, so here's a lighter hint.",
            "You've shared an idea, so here's a lighter hint.",
            "Here's a place to start.",
          ][start];

    return {
      type: 'hint',
      text: intro,
      hint: {
        n: S.hintUsed,
        of: S.maxHints,
        t:
          level === LINE_HINT && line < 0
            ? 'Go back to the part you were reading when you got stuck. What do you notice?'
            : HINTS[level],
        lines: line < 0 ? [] : [line],
      },
    };
  }

  function assignmentHint(id) {
    const a = S.assignments.find(x => x.id === id);
    if (!a) return;
    const n = a.used,
      of = ASSIGN_HINTS.length;
    S.msgs.push({
      who: 'me',
      text: `I need a hint for the assignment: "${a.q}"`,
      assignment: true,
    });

    if (n < of) {
      a.used++;

      botSay({
        type: 'hint',
        text: "Let's work on Ms. Smith's question.",
        hint: { label: 'Assignment hint', n: a.used, of, t: ASSIGN_HINTS[n] },
      });
    } else {
      botSay({
        type: 'back',
        text: `You've used all ${of} assignment hints. Write a first answer, even a rough one, then check it against the question.`,
      });
    }

    renderAssignments();
  }

  /* ---------- Rendering: student ---------- */
  const CHIPS = [
    ['stuck', "I'm stuck"],
    ['word', 'What does a word mean?'],
    ['diff', 'I see it differently'],
  ];

  const STARTERS = ['I noticed…', 'This makes me think…', "I'm not sure, but…"];

  function lineHTML(i, r) {
    const t = lines(r)[i];

    return t
      ? `<div class="ex">${esc(t)}<small>Line ${i + 1}</small>` +
          `<button type="button" class="btn sm" data-act="useline" data-i="${i}">Use as evidence</button>` +
          `</div>`
      : '';
  }

  function msgHTML(x) {
    if (x.who === 'me') return `<div class="me">${esc(x.text)}</div>`;
    const ty = TYPES[x.type];
    const lab = S.labels && ty ? `<span class="tag">${ty.name} question · ${ty.q}</span>` : '';
    let h = '';

    if (x.hint) {
      const d = Array.from(
        { length: x.hint.of },
        (_, i) => `<i class="${i < x.hint.n ? 'f' : ''}"></i>`,
      ).join('');

      h =
        `<div class="hint"><div class="top2">` +
        `<span>${x.hint.label || 'Hint'} ${x.hint.n} of ${x.hint.of}</span>` +
        `<span class="dots" role="img" aria-label="${x.hint.n} of ${x.hint.of} hints used">${d}</span>` +
        `</div><p>${esc(x.hint.t)}</p>${(x.hint.lines || []).map(i => lineHTML(i, R())).join('')}</div>`;
    }

    const ls = (x.lines || []).map(i => lineHTML(i, R())).join('');

    return `<div class="bot"><div class="bub">${esc(x.text)}</div>${
      ls
        ? `<div style="margin-left:18px;display:flex;flex-direction:column;gap:4px">${ls}</div>`
        : ''
    }${lab}${h}</div>`;
  }

  function renderChat(typing) {
    const log = $('#log');

    log.innerHTML =
      (S.msgs.length
        ? ''
        : `<p class="sys">Pick a reading, then ask a question or share an idea about it.<br>School Mode will answer with questions to help you think it through.</p>`) +
      S.msgs.map(msgHTML).join('') +
      (typing ? '<div class="typing">SchoolMode is typing...</div>' : '');

    log.scrollTop = log.scrollHeight;
    $('#hintCount').textContent = `Hints used: ${S.hintTotal}`;

    $('#chips').innerHTML =
      CHIPS.map(
        ([k, l]) => `<button class="btn sm" data-act="chip" data-k="${k}">${esc(l)}</button>`,
      ).join('') +
      STARTERS.map(
        c => `<button class="btn sm" data-act="starter" data-t="${esc(c)}">${esc(c)}</button>`,
      ).join('');
  }

  function renderRead(hi) {
    const r = R();

    $('#read').innerHTML = lines(r)
      .map(
        (t, i) =>
          `<div class="rl${i === hi ? ' hi' : ''}" id="ln-${i}"><span class="n">${i + 1}</span>` +
          `<span>${esc(t)}</span><button class="btn sm" data-act="useline" data-i="${i}">Use</button>` +
          `</div>`,
      )
      .join('');

    $('#stReading').textContent = r.title;
    renderAssignments();
  }

  function renderAssignments() {
    const list = S.assignments.filter(a => a.reading === R().id);
    $('#assign').hidden = !list.length;

    $('#assignList').innerHTML = list
      .map(
        a =>
          `<li><span>${esc(a.q)}</span>` +
          `<button type="button" class="btn sm" data-act="ahint" data-id="${a.id}">Assignment hint${a.used ? ` (${a.used} of ${ASSIGN_HINTS.length} used)` : ''}</button>` +
          `</li>`,
      )
      .join('');
  }

  function renderPickers() {
    const opts = S.readings.map(r => `<option value="${r.id}">${esc(r.title)}</option>`).join('');

    document.querySelectorAll('.rpick').forEach(s => {
      const v = S.reading;
      s.innerHTML = opts;
      s.value = S.readings.some(r => r.id === v) ? v : S.readings[0].id;
    });
  }

  function send(text) {
    text = text.trim();
    if (!text) return;
    S.lastText = text;
    S.msgs.push({ who: 'me', text, reading: S.reading });
    renderChat(true);

    setTimeout(() => {
      const o = respond(text);
      S.msgs.push({ who: 'bot', ...o });
      renderChat(false);
      renderTeacher();
    }, 450);
  }

  function botSay(o) {
    S.msgs.push({ who: 'bot', ...o });
    renderChat(false);
  }

  /* ---------- Check an AI answer ---------- */
  function splitClaims(t) {
    return (
      t
        .replace(/\s+/g, ' ')
        .match(/[^.!?]+[.!?]+["”]?|[^.!?]+$/g)
        ?.map(x => x.trim())
        .filter(x => x.split(' ').length > 2) || []
    );
  }

  function doCheck() {
    const txt = $('#aitext').value.trim();

    if (!txt) {
      $('#checks').innerHTML =
        '<p class="small" style="margin-top:8px">Paste an AI answer first.</p>';
      return;
    }

    const r = R();

    S.chk = {
      claims: splitClaims(txt).map(c => ({
        t: c,
        q: quotes(c).map(q => ({ q, ok: quoteFound(q, r) })),
        v: null,
        why: '',
      })),
      saved: false,
    };

    renderCheck();
  }

  function renderCheck() {
    const c = S.chk;

    if (!c) {
      $('#checks').innerHTML = '';
      return;
    }

    const r = R();
    const V = ['Supported', 'Not supported', "Can't tell"];

    $('#checks').innerHTML =
      `<p style="margin:12px 0 6px;font-weight:700">${c.claims.length} claims found. Decide whether the reading backs each one up.</p>` +
      `<div class="items">` +
      c.claims
        .map(
          (x, i) =>
            `<div class="chk"><span class="claim">${i + 1}. ${esc(x.t)}</span>
${x.q
  .map(
    q =>
      `<span><span class="qb ${q.ok ? 'ok' : 'no'}">${q.ok ? '✓ Quote found in the reading' : '! Quote not found word for word'}</span>${
        q.ok
          ? '<span class="small mute"> Check who says it.</span>'
          : '<span class="small mute"> It may be made up or misquoted.</span>'
      }</span>`,
  )
  .join('')}\n` +
            `<div class="opts">${V.map(
              (v, j) =>
                `<button type="button" class="btn sm${x.v === j ? ' on' : ''}" data-act="verdict" data-c="${i}" data-v="${j}" aria-pressed="${x.v === j}">${v}</button>`,
            ).join('')}</div>\n` +
            `<label class="sr" for="why${i}">Your evidence</label>` +
            `<input id="why${i}" data-c="${i}" class="why" placeholder="Your evidence: quote or line number" value="${esc(x.why)}">` +
            `</div>`,
        )
        .join('') +
      `</div>\n` +
      `<fieldset style="margin-top:12px"><legend>Question the answer</legend>\n` +
      `<label class="small" for="cq1">Where might this answer be wrong or uncertain?</label>` +
      `<textarea id="cq1" rows="2"></textarea>\n` +
      `<label class="small" for="cq2">What does it leave out, or whose reading does it reflect?</label>` +
      `<textarea id="cq2" rows="2"></textarea>\n` +
      `<label class="small" for="cq3">Is this a task where AI extends what you can do, or just makes it look like you understand?</label>` +
      `<textarea id="cq3" rows="2"></textarea>\n` +
      `<div style="margin-top:8px;text-align:right">` +
      `<button class="btn pri" type="button" data-act="savecheck">Done checking</button>` +
      `</div>` +
      `<p id="chkMsg" class="small" role="status" style="font-weight:700"></p></fieldset>`;

    const n = c.claims.filter(x => x.v !== null).length;
    $('#chkStatus').textContent = `${n} of ${c.claims.length} claims decided`;
  }

  /* ---------- Exit ticket ---------- */
  const TICKET_BLANK = 'Write your answer...';

  // Skip questions the teacher left blank; a choice question needs choices
  const liveQuestions = () =>
    S.ticketQs
      .map(q => ({ ...q, q: q.q.trim(), options: q.options.map(o => o.trim()).filter(Boolean) }))
      .filter(q => q.q);

  function renderExit() {
    $('#exitQs').innerHTML = liveQuestions()
      .map((q, i) => {
        const v = S.draft[q.id] || '';

        const field =
          q.type === 'choice' && q.options.length
            ? `<div class="opts" role="group" aria-labelledby="lg-${q.id}">${q.options
                .map(
                  o =>
                    `<button type="button" class="btn sm${v === o ? ' on' : ''}" data-act="choose" data-id="${q.id}" data-t="${esc(o)}" aria-pressed="${v === o}">${esc(o)}</button>`,
                )
                .join('')}</div>`
            : `<textarea rows="3" data-draft="${q.id}" aria-labelledby="lg-${q.id}" placeholder="${TICKET_BLANK}">${esc(v)}</textarea>`;

        return `<fieldset><legend id="lg-${q.id}">${i + 1}. ${esc(q.q)}</legend>${field}</fieldset>`;
      })
      .join('');
  }

  /* ---------- Teacher ---------- */
  function themesOf(m, r) {
    if (m.assignment) return ['The assignment'];
    const s = m.text.toLowerCase();
    const kind = classify(s);

    const found =
      r.id === 'r1'
        ? THEMES.filter(([, re]) => re.test(s)).map(([name]) => name)
        : keywords(s, r)
            .slice(0, 1)
            .map(w => `"${w}"`);

    if (kind === 'word') found.push('What words mean');
    if (kind === 'stuck' || kind === 'answer') found.push('Getting started');
    return found;
  }

  // Run the sample messages through the same rules students use, then put the state back
  function sampleChats() {
    const keep = { ...S, pick: { ...S.pick }, moves: { ...S.moves } };

    const chats = SAMPLE_CHATS.map(list => {
      Object.assign(S, {
        reading: 'r1',
        msgs: [],
        idea: false,
        askedSmall: false,
        hintUsed: 0,
        shared: 0,
        awaitingWord: false,
      });

      list.forEach(text => {
        S.msgs.push({ who: 'me', text });
        S.msgs.push({ who: 'bot', ...respond(text) });
      });

      return { reading: 'r1', msgs: S.msgs };
    });

    Object.assign(S, keep);
    return chats;
  }

  const SAMPLES = sampleChats();

  // Conversations are numbered, never named
  function conversations() {
    const live = S.msgs.some(m => m.who === 'me')
      ? [{ reading: S.reading, msgs: S.msgs, title: 'Conversation from this demo' }]
      : [];

    return [...live, ...SAMPLES.map((c, i) => ({ ...c, title: `Conversation ${i + 1}` }))].filter(
      c => S.readings.some(r => r.id === c.reading),
    );
  }

  function transcriptHTML(c) {
    const r = id => S.readings.find(x => x.id === (id || c.reading));

    return c.msgs
      .map(m => {
        const src = r(m.reading);
        const quoted = src
          ? [...(m.lines || []), ...((m.hint && m.hint.lines) || [])]
              .map(i => `<br><i>Line ${i + 1}: ${esc(lines(src)[i] || '')}</i>`)
              .join('')
          : '';
        const hint = m.hint
          ? `<br>${m.hint.label || 'Hint'} ${m.hint.n} of ${m.hint.of}: ${esc(m.hint.t)}`
          : '';

        return (
          `<p class="${m.who === 'me' ? 'stu' : ''}">` +
          `<b>${m.who === 'me' ? 'Student' : 'School Mode'}:</b> ${esc(m.text)}${hint}${quoted}</p>`
        );
      })
      .join('');
  }

  function renderThemes() {
    const groups = new Map();

    conversations().forEach(c => {
      const names = new Set(
        c.msgs
          .filter(m => m.who === 'me')
          .flatMap(m =>
            themesOf(m, S.readings.find(r => r.id === (m.reading || c.reading)) || R()),
          ),
      );

      if (!names.size) names.add('Other questions');

      names.forEach(n => {
        if (!groups.has(n)) groups.set(n, []);
        groups.get(n).push(c);
      });
    });

    $('#themes').innerHTML = [...groups]
      .sort((a, b) => b[1].length - a[1].length)
      .map(
        ([name, list]) =>
          `<details class="theme"><summary><b>${esc(name)}</b>` +
          `<span class="small mute">${list.length} conversation${list.length > 1 ? 's' : ''}</span>` +
          `</summary>${list
            .map(
              c =>
                `<details class="convo"><summary>${c.title}</summary>` +
                `<div class="script">${transcriptHTML(c)}</div></details>`,
            )
            .join('')}</details>`,
      )
      .join('');
  }

  function renderTeacher() {
    renderPickers();
    renderThemes();

    // assignments
    const ar = $('#ar'),
      was = ar.value;
    ar.innerHTML = S.readings.map(r => `<option value="${r.id}">${esc(r.title)}</option>`).join('');
    if (S.readings.some(r => r.id === was)) ar.value = was;

    $('#alist').innerHTML =
      S.assignments
        .map(
          a =>
            `<li><span><b>${esc(a.q)}</b><br>` +
            `<span class="small mute">${esc(S.readings.find(r => r.id === a.reading).title)}</span>` +
            `</span><button class="btn sm" data-act="dela" data-id="${a.id}">Remove</button></li>`,
        )
        .join('') || '<li class="mute">No questions assigned yet.</li>';

    $('#ahints').innerHTML = ASSIGN_HINTS.map(h => `<li>${esc(h)}</li>`).join('');

    // readings
    $('#rlist').innerHTML = S.readings
      .map(
        r =>
          `<li><span><b>${esc(r.title)}</b><br>` +
          `<span class="small mute">${lines(r).length} lines · "${esc(lines(r)[0]?.slice(0, 60) || '')}…"</span>` +
          `</span>${
            S.readings.length > 1
              ? `<button class="btn sm" data-act="delr" data-id="${r.id}">Remove</button>`
              : ''
          }</li>`,
      )
      .join('');

    // definitions
    const dr = $('#dr'),
      had = dr.value;
    dr.innerHTML = S.readings.map(r => `<option value="${r.id}">${esc(r.title)}</option>`).join('');
    if (S.readings.some(r => r.id === had)) dr.value = had;

    $('#dlist').innerHTML =
      Object.entries(S.readings.find(r => r.id === dr.value).defs)
        .map(
          ([w, d]) =>
            `<li><span><b>${esc(w)}</b>: ${esc(d)}</span>` +
            `<button class="btn sm" data-act="deld" data-id="${esc(w)}" aria-label="Remove ${esc(w)}">Remove</button>` +
            `</li>`,
        )
        .join('') || '<li class="mute">No definitions for this reading yet.</li>';

    $('#rcount').textContent = S.readings.length + ' reading' + (S.readings.length > 1 ? 's' : '');

    // bank
    $('#bank').innerHTML = MOVES.map(
      m =>
        `<div class="bk"><h3>${TYPES[m].name}<small>${TYPES[m].q}</small></h3><ul>${BANK[m]
          .map(
            q =>
              `<li class="${CUSTOM.has(q) ? 'cu' : ''}">${esc(q)}${CUSTOM.has(q) ? ' (yours)' : ''}</li>`,
          )
          .join('')}</ul></div>`,
    ).join('');

    if (!$('#qt').options.length) {
      $('#qt').innerHTML = MOVES.map(m => `<option value="${m}">${TYPES[m].name}</option>`).join(
        '',
      );
    }

    // tickets
    const tk = [...(S.ticket ? [S.ticket] : []), ...SAMPLE_TICKETS];
    const roster = ['Michael', ...SAMPLE_CLASS.map(s => s.name)];
    const isIn = n => tk.some(x => x.name === n);

    $('#tkCount').textContent = `${tk.length} of ${roster.length} turned in`;

    $('#tkList').innerHTML = roster
      .map(
        n =>
          `<li><span>${esc(n)}</span><span class="${isIn(n) ? 'in' : 'mute'}">${isIn(n) ? '✓ Turned in' : 'Not yet'}</span>` +
          `</li>`,
      )
      .join('');

    $('#tickets').innerHTML = tk
      .map(
        x =>
          `<div class="tk"><h3>${esc(x.name)}${x === S.ticket ? ' <span class="small mute">(from this demo)</span>' : ''}</h3>${x.answers
            .map(
              (a, i) =>
                `<p><b>${i + 1}. ${esc(a.q)}</b>` +
                `<br>${a.a ? esc(a.a) : '<i class="skip">Skipped</i>'}</p>`,
            )
            .join('')}</div>`,
      )
      .join('');
  }

  // Drawn only when the window opens or a question is added or removed, so typing isn't interrupted
  function renderTicketEditor() {
    $('#qedit').innerHTML = S.ticketQs
      .map(
        (q, i) => `<li>
        <label class="small" for="tq-${q.id}">Question ${i + 1}</label>
        <textarea id="tq-${q.id}" rows="2" data-tq="${q.id}" data-f="q">${esc(q.q)}</textarea>
        <div class="qrow"><label class="small" for="tt-${q.id}">Answer type</label>
          <select id="tt-${q.id}" data-tq="${q.id}" data-f="type">
            <option value="text"${q.type === 'text' ? ' selected' : ''}>Text</option>
            <option value="choice"${q.type === 'choice' ? ' selected' : ''}>Multiple choice</option>
          </select>
          <button type="button" class="btn sm" data-act="delq" data-id="${q.id}" aria-label="Remove question ${i + 1}"${S.ticketQs.length === 1 ? ' disabled' : ''}>Remove</button></div>
        ${
          q.type === 'choice'
            ? `<label class="small" for="to-${q.id}">Choices, one per line</label>` +
              `<textarea id="to-${q.id}" rows="4" data-tq="${q.id}" data-f="options">${esc(q.options.join('\n'))}</textarea>`
            : ''
        }</li>`,
      )
      .join('');
  }

  /* ---------- Computer: boot, login, windows ---------- */
  const APPS = {
    think: { u: 'student', t: 'School Mode' },
    check: { u: 'student', t: 'Check an AI answer' },
    exit: { u: 'student', t: 'Exit ticket' },
    readings: { u: 'teacher', t: 'Readings' },
    assignments: { u: 'teacher', t: 'Assignments' },
    dash: { u: 'teacher', t: 'Class dashboard' },
    bank: { u: 'teacher', t: 'Question bank' },
    tickets: { u: 'teacher', t: 'Exit tickets' },
  };

  function openApp(id) {
    if (!APPS[id]) return;
    S.app = id;
    document.querySelectorAll('.win').forEach(w => (w.hidden = w.id !== 'w-' + id));
    const w = $('#w-' + id);
    w.querySelector('.wbody').scrollTop = 0;

    if (id === 'think') {
      renderRead();
      renderChat();
      $('#msg').focus({ preventScroll: true });
    }

    if (id === 'exit') renderExit();
    if (id === 'tickets') renderTicketEditor();
    if (APPS[id].u === 'teacher') renderTeacher();
    renderPickers();
    updTask();
  }

  function closeApp() {
    const was = S.app;
    S.app = null;
    document.querySelectorAll('.win').forEach(w => (w.hidden = true));
    updTask();
    const ic = was && document.querySelector(`.icon[data-id="${was}"]`);
    if (ic) ic.focus({ preventScroll: true });
  }

  function login(u) {
    S.user = u;
    $('#login').hidden = true;
    $('#desk').hidden = false;
    document.querySelectorAll('.icon').forEach(i => (i.hidden = i.dataset.u !== u));
    closeApp();

    $('#smlist').innerHTML = Object.entries(APPS)
      .filter(([k, a]) => a.u === u)
      .map(([k, a]) => `<li><button data-act="open" data-id="${k}">${a.t}</button></li>`)
      .join('');

    $('#smuser').textContent = u === 'teacher' ? 'Ms. Smith' : 'Michael';
    $('#smpic').innerHTML = document.querySelector(`.user[data-id="${u}"] svg`).innerHTML;
    if (location.hash !== '#' + u) location.hash = u;
    const f = document.querySelector('.icon:not([hidden])');
    if (f) f.focus({ preventScroll: true });
  }

  function logoff() {
    S.user = null;
    closeApp();
    $('#desk').hidden = true;
    $('#login').hidden = false;
    $('#startmenu').hidden = true;
  }

  function route() {
    if (!S.booted) return;
    const h = location.hash.slice(1);
    if ((h === 'student' || h === 'teacher') && S.user !== h) login(h);
  }

  window.addEventListener('hashchange', route);

  function updTask() {
    const b = $('#taskApp');
    b.hidden = !S.app;
    b.textContent = S.app ? APPS[S.app].t : '';

    $('#whoami').textContent =
      S.user === 'teacher'
        ? 'Ms. Smith · English 9'
        : S.user === 'student'
          ? 'Michael · English 9'
          : '';
  }

  function tick() {
    $('#clock').textContent = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  function boot() {
    const fast = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const done = () => {
      if (S.booted) return;
      S.booted = true;
      $('#boot').hidden = true;
      const h = location.hash.slice(1);

      if (h === 'student' || h === 'teacher') {
        login(h);
      } else {
        $('#login').hidden = false;
        const u = $('.user');
        if (u) u.focus({ preventScroll: true });
      }
    };

    $('#boot').addEventListener('click', done);
    setTimeout(done, fast ? 0 : 2600);
  }

  const KROWS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

  $('#kbd').innerHTML =
    KROWS.map(
      r => `<div class="kr">${[...r].map(k => `<span data-k="${k}">${k}</span>`).join('')}</div>`,
    ).join('') +
    '<div class="kr"><span style="flex:1"></span><span data-k=" " style="flex:5"></span><span style="flex:1" data-k="ENTER">ENTER</span></div>';

  document.addEventListener('keydown', e => {
    const k = e.key === ' ' ? ' ' : e.key.toUpperCase();
    const s = document.querySelector(`#kbd [data-k="${CSS.escape(k)}"]`);

    if (s) {
      s.classList.add('down');
      setTimeout(() => s.classList.remove('down'), 130);
    }

    if (e.key === 'Escape') {
      if (!$('#startmenu').hidden) {
        $('#startmenu').hidden = true;
      } else if (S.app) closeApp();
    }
  });

  /* ---------- Events ---------- */
  document.addEventListener('click', e => {
    if (!e.target.closest('#startmenu,[data-act=start]')) $('#startmenu').hidden = true;
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const a = b.dataset.act,
      id = b.dataset.id;

    if (a === 'open') {
      openApp(id);
      $('#startmenu').hidden = true;
    } else if (a === 'close') {
      closeApp();
    } else if (a === 'login') {
      login(id);
    } else if (a === 'logoff') {
      logoff();
    } else if (a === 'reset') {
      // A fresh address keeps the browser from refilling old text
      location.replace(`${location.pathname}?reset=${Date.now()}`);
    } else if (a === 'start') {
      const m = $('#startmenu');
      m.hidden = !m.hidden;
    } else if (a === 'chip') {
      const k = b.dataset.k;

      if (k === 'stuck') {
        send("I'm stuck");
      } else if (k === 'diff') {
        send('I see it differently');
      } else if (k === 'word') {
        S.msgs.push({ who: 'me', text: 'What does a word mean?' });
        S.awaitingWord = true;

        botSay({
          type: 'back',
          text: "Which word? Type just the word and I'll show you where it shows up in the reading.",
        });
      }
    } else if (a === 'starter') {
      const m = $('#msg');
      m.value = b.dataset.t.replace('…', ' ');
      m.focus();
    } else if (a === 'useline') {
      const i = +b.dataset.i;
      const t = lines(R())[i].replace(/^[^:]{1,40}:\s*/, '');
      const m = $('#msg');
      m.value = (m.value ? m.value + ' ' : '') + `"${t}" (line ${i + 1})`;
      if (S.app !== 'think') openApp('think');
      renderRead(i);
      m.focus();
    } else if (a === 'docheck') {
      doCheck();
    } else if (a === 'example') {
      if (S.reading !== 'r1') {
        S.reading = 'r1';
        renderPickers();
        renderRead();
      }

      $('#aitext').value = EXAMPLE_AI;
      doCheck();
    } else if (a === 'verdict') {
      S.chk.claims[+b.dataset.c].v = +b.dataset.v;
      renderCheck();
    } else if (a === 'savecheck') {
      const c = S.chk;
      const und = c.claims.filter(x => x.v === null).length;

      if (und) {
        $('#chkMsg').textContent = `Decide on ${und} more claim${und > 1 ? 's' : ''} first.`;
        return;
      }

      S.checks.push({
        claims: c.claims.length,
        unsupported: c.claims.filter(x => x.v === 1).length,
        missing: c.claims.reduce((a, x) => a + x.q.filter(q => !q.ok).length, 0),
      });

      $('#chkMsg').textContent = 'Saved. Nice checking. You decided, not the AI.';
      renderTeacher();
    } else if (a === 'choose') {
      // Clicking a chosen answer again clears it
      S.draft[id] = S.draft[id] === b.dataset.t ? '' : b.dataset.t;
      renderExit();
      [...document.querySelectorAll('[data-act=choose]')]
        .find(x => x.dataset.id === id && x.dataset.t === b.dataset.t)
        .focus();
    } else if (a === 'delq') {
      S.ticketQs = S.ticketQs.filter(q => q.id !== id);
      renderTicketEditor();
    } else if (a === 'newq') {
      const q = { id: 'q' + Date.now(), type: 'text', q: '', options: [] };
      S.ticketQs.push(q);
      renderTicketEditor();
      $('#tq-' + q.id).focus();
    } else if (a === 'delr') {
      S.readings = S.readings.filter(r => r.id !== id);
      S.assignments = S.assignments.filter(x => x.reading !== id);
      if (S.reading === id) S.reading = S.readings[0].id;
      renderTeacher();
    } else if (a === 'deld') {
      delete S.readings.find(r => r.id === $('#dr').value).defs[id];
      renderTeacher();
    } else if (a === 'dela') {
      S.assignments = S.assignments.filter(x => x.id !== id);
      renderTeacher();
    } else if (a === 'ahint') {
      assignmentHint(id);
    }
  });

  document.addEventListener('input', e => {
    if (e.target.classList.contains('why') && S.chk) {
      S.chk.claims[+e.target.dataset.c].why = e.target.value;
    }

    const d = e.target.dataset;
    if (d.draft) S.draft[d.draft] = e.target.value;

    if (d.tq) {
      const q = S.ticketQs.find(x => x.id === d.tq);
      q[d.f] = d.f === 'options' ? e.target.value.split('\n') : e.target.value;
    }
  });

  document.addEventListener('change', e => {
    if (e.target.dataset.f === 'type') {
      const at = e.target.id;
      renderTicketEditor();
      $('#' + at).focus();
    }

    if (e.target.classList.contains('rpick')) {
      {
        S.reading = e.target.value;
        S.shared = 0;
        S.hintUsed = 0;
        renderPickers();
        renderRead();

        if (S.msgs.length) {
          S.msgs.push({
            who: 'bot',
            type: 'back',
            text: `Switched to "${R().title}". What would you like to ask about it?`,
          });
        }

        renderChat();
        S.chk = null;
        renderCheck();
      }
    }
  });

  $('#compose').addEventListener('submit', e => {
    e.preventDefault();
    const m = $('#msg');
    const t = m.value;
    m.value = '';
    send(t);
  });

  $('#exitf').addEventListener('submit', e => {
    e.preventDefault();

    S.ticket = {
      name: 'Michael',
      answers: liveQuestions().map(q => ({ q: q.q, a: (S.draft[q.id] || '').trim() })),
    };

    $('#exitMsg').textContent = 'Turned in. You can change your answers and turn it in again.';
    renderTeacher();
  });

  $('#addq').addEventListener('submit', e => {
    e.preventDefault();
    const q = $('#qq').value.trim();
    if (!q) return;
    const ty = $('#qt').value;
    BANK[ty].push(q);
    CUSTOM.add(q);
    S.pick[ty] = BANK[ty].length - 1;
    $('#qq').value = '';
    renderTeacher();
  });

  $('#dr').addEventListener('change', renderTeacher);

  $('#addd').addEventListener('submit', e => {
    e.preventDefault();
    const typed = $('#dw').value.trim(),
      d = $('#dd').value.trim().replace(/\.+$/, '');
    const w = wordKey(typed);

    if (!w || !d || /\s/.test(typed)) {
      $('#adddMsg').textContent = 'Add one word and a short definition.';
      return;
    }

    S.readings.find(r => r.id === $('#dr').value).defs[w] = d;
    $('#dw').value = '';
    $('#dd').value = '';
    $('#adddMsg').textContent =
      `Added "${w}". Students will see it when they ask what the word means.`;
    renderTeacher();
  });

  $('#adda').addEventListener('submit', e => {
    e.preventDefault();
    const q = $('#aq').value.trim();

    if (!q) {
      $('#addaMsg').textContent = 'Write a question first.';
      return;
    }

    S.assignments.push({ id: 'a' + Date.now(), reading: $('#ar').value, q, used: 0 });
    $('#aq').value = '';
    $('#addaMsg').textContent = 'Assigned. Students will see it when they pick this reading.';
    renderTeacher();
  });

  $('#addr').addEventListener('submit', e => {
    e.preventDefault();
    const t = $('#rt').value.trim(),
      x = $('#rx').value.trim();

    if (!t || !x) {
      $('#addrMsg').textContent = 'Add a title and the text.';
      return;
    }

    const id = 'r' + Date.now();
    S.readings.push({ id, title: t, text: x, defs: {} });
    $('#rt').value = '';
    $('#rx').value = '';
    $('#addrMsg').textContent = `Added "${t}". Students can pick it now.`;
    renderTeacher();
  });

  /* ---------- Start ---------- */
  renderPickers();
  renderRead();
  renderChat();
  renderExit();
  renderTeacher();
  updTask();
  tick();
  setInterval(tick, 15000);
  boot();
}
