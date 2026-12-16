# Teach4Real + School Mode

Teach4Real is a proposed curriculum and AI interface for ninth-grade English classes. We designed it around a problem we kept returning to: students can use AI to produce an answer without necessarily understanding how that answer was reached.

In our lesson, students begin by writing down their own response, even if it is incomplete. They discuss it with a partner, compare their thinking with an AI-generated interpretation, and return to the text for evidence. School Mode offers questions or hints when a student gets stuck during the class, but the lesson ends with an exit ticket that students answer without assistance.

By Aryn Davis and Akari Yoshida, Teachers College, Columbia University.

**Live site:** <https://aryndavis.github.io/teach4real/>

![Home page of the Teach4Real site](docs/home.png)

| School Mode, as a student | Class dashboard, as a teacher |
|---|---|
| ![School Mode chat beside the reading](docs/school-mode.png) | ![Student conversations grouped by theme, without names](docs/dashboard.png) |

| Lesson & activities | Mockups |
|---|---|
| ![Proposed lesson flow](docs/lesson.png) | ![Paper prototypes](docs/mockups.png) |

**This is a prototype, and there is no AI model inside.** School Mode helps students develop their ideas largely by questioning and repeating their wording back to them, a technique used in early therapeutic chatbots like ELIZA. It matches keywords, picks its replies from a question bank, and only knows the readings the teacher adds. Teach4Real has not yet been tested, so its success would ultimately depend on whether students can still explain their reasoning once the AI support is gone.

## Run it

The site is plain HTML, CSS, and JavaScript, so there's nothing to install or build.

**Option 1: a local server (recommended)**

```bash
cd teach4real
python3 -m http.server 8000
```

Then open <http://localhost:8000> for the project site, or <http://localhost:8000/school-mode/> for the School Mode demo on its own.

If you use Node instead: `npx serve .`

**Option 2: open the files directly**

Double-click `school-mode/index.html` to run the demo. You can open the site (`index.html`) the same way, but some browsers block the embedded demo and mockups when a page is opened as a file. If they don't show up, use a local server.

## What's here

```
teach4real/
├── index.html            Project site: overview, prototype, mockups, lesson & activities,
│                         learning objectives, design fundamentals
├── css/site.css          Site styles
├── js/site.js            Site tab routing and mockup viewer
├── js/table-labels.js    Labels table cells on phone screens
├── js/counter.js         Retro visit counter on the home page (total kept by Abacus)
├── school-mode/
│   ├── index.html        The School Mode demo (mid-2000s computer-lab PC)
│   ├── style.css         Demo styles
│   └── app.js            Question engine, readings, check-an-AI-answer, teacher views
├── mockups/              Paper prototypes, the first round of static screen mockups,
│                         the original wireframe, and a clickable version made from it
└── docs/                 Screenshots for this README
```

## Try the demo

1. Wait for the computer to start, or click to skip.
2. Log on as **Michael** (student):
   - **School Mode:** Pick a reading and ask your own question. If you get stuck, try the buttons at the bottom: *I'm stuck*, *What does a word mean?*, *I see it differently*, or a sentence starter. If you quote a line in your message, School Mode checks it against the reading. Ms. Smith's assigned question sits above the chat, and its *Assignment hint* button gives a separate set of hints.
   - **Check an AI answer:** Paste any AI answer, or click *Try an example answer*, then decide whether the reading supports each claim.
   - **Exit ticket:** Hints are off, so you answer on your own. Ms. Smith sees it with your name.
3. Choose **Log Off** from the Start menu, then log on as **Ms. Smith** (teacher):
   - **Readings:** Add any text, plus short definitions for hard words. School Mode only knows what's on this list.
   - **Assignments:** Give students a question about a reading. They see it in School Mode, but they don't turn in answers there.
   - **Class dashboard:** Read full School Mode conversations, grouped by theme and never shown with names. A student's own words may still give away who they are.
   - **Question bank:** Add your own questions for School Mode to ask.
   - **Exit tickets:** See who has turned one in, read what they wrote on their own, and edit the questions. Skipped answers are marked.

You can jump straight to a user with `school-mode/index.html#student` or `#teacher`.

Nothing is saved. To start over, use **Reset the prototype** above the demo, or **Reset** in its Start menu. The sample conversations, student names, and exit tickets are made up.

## Where to change things (school-mode/app.js)

| To change… | Look for |
|---|---|
| The sample reading | `SAMPLE_READING` |
| The example AI answer | `EXAMPLE_AI` |
| The Socratic questions | `BANK` (five types: clarify, evidence, views, implications, assumptions) |
| How messages are recognized | `ANS`, `STUCK`, `WORD`, `DIS`, `OPIN` and `classify()` |
| How School Mode replies | `respond()` and `hint()` |
| The help buttons along the bottom | `CHIPS` and `STARTERS` |
| The hints, from least to most specific | `HINTS` |
| Hints per question (default 3) | `maxHints` in `S` |
| The assignment hints | `ASSIGN_HINTS` |
| The sample assignment | `assignments` in `S` |
| Dashboard themes for the sample reading | `THEMES` |
| The starting exit ticket questions | `TICKET_QUESTIONS` |
| Sample class data | `SAMPLE_CHATS`, `SAMPLE_CLASS` |

## Put it online

Any static host works. For GitHub Pages: push this folder to a repository, then go to **Settings → Pages → Deploy from a branch** and pick `main` / root.
