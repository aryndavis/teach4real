/* Retro visit counter. Abacus (https://abacus.jsn.cam) keeps the running total. */
{
  const API = 'https://abacus.jasoncameron.dev';
  const KEY = 'teach4real/home-visits';
  const LIVE_HOST = 'aryndavis.github.io';
  const MIN_DIGITS = 6;

  // Count once per browser tab, and only on the live site. Otherwise just read the total.
  function isNewVisit() {
    if (location.hostname !== LIVE_HOST) return false;

    try {
      return !sessionStorage.getItem('t4r-counted');
    } catch {
      return true;
    }
  }

  function markCounted() {
    try {
      sessionStorage.setItem('t4r-counted', '1');
    } catch {
      // Storage is blocked, so a refresh will count again.
    }
  }

  function showTotal(total) {
    const box = document.querySelector('#counter');
    const dial = box.querySelector('.odo');
    const digits = [...String(total).padStart(MIN_DIGITS, '0')];

    dial.setAttribute('aria-label', `${total} visit${total === 1 ? '' : 's'}`);
    dial.innerHTML = digits.map(() => '<span><i>0 1 2 3 4 5 6 7 8 9</i></span>').join('');
    box.hidden = false;

    // Read the layout once so the wheels roll up from zero.
    dial.getBoundingClientRect();

    dial.querySelectorAll('i').forEach((wheel, i) => {
      wheel.style.transform = `translateY(-${digits[i] * 10}%)`;
    });
  }

  async function loadCounter() {
    const newVisit = isNewVisit();

    try {
      const response = await fetch(`${API}/${newVisit ? 'hit' : 'get'}/${KEY}`, {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      });

      if (!response.ok) return;

      const { value } = await response.json();
      if (!Number.isInteger(value) || value < 0) return;

      if (newVisit) markCounted();
      showTotal(value);
    } catch {
      // The counter is only for fun, so it stays hidden if the service is down.
    }
  }

  loadCounter();
}
