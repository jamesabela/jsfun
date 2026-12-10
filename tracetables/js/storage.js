/* =========================================================
   storage.js – saving practice scores in localStorage
   Each attempt: { date, title, level, mode, score, max, percent }
   ========================================================= */
const STORAGE_KEY = 'traceMaster9618.attempts';

function loadAttempts() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return []; // storage blocked or corrupted – start fresh
  }
}

function saveAttempt(attempt) {
  const attempts = loadAttempts();
  attempts.push(attempt);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
    return true;
  } catch (e) {
    return false;
  }
}

function clearAttempts() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
}

/** Summary figures for the progress overview. */
function getProgressSummary() {
  const attempts = loadAttempts();
  if (attempts.length === 0) return { count: 0, average: 0, highest: 0, attempts };
  const percents = attempts.map((a) => a.percent);
  return {
    count: attempts.length,
    average: Math.round(percents.reduce((s, p) => s + p, 0) / percents.length),
    highest: Math.max(...percents),
    attempts,
  };
}
