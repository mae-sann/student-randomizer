function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
document.addEventListener('DOMContentLoaded', () => {
  const textarea = document.getElementById('studentsInput');
  const randomizeBtn = document.getElementById('randomizeBtn');
  const clearBtn = document.getElementById('clearBtn');
  const display = document.getElementById('display');
  function getStudents() {
    return textarea.value.split('\n').map(s => s.trim()).filter(s => s.length > 0);
  }
  clearBtn.addEventListener('click', () => {
    textarea.value = '';
    display.textContent = 'Ready';
  });
  randomizeBtn.addEventListener('click', async () => {
    const students = getStudents();
    if (!students.length) {
      alert('Please paste at least one student name (one per line).');
      return;
    }
// UI lock
    randomizeBtn.disabled = true;
    clearBtn.disabled = true;
    textarea.disabled = true;
// Start fast cycling animation
    const intervalMs = 80;
    let intervalId = setInterval(() => {
      const name = students[Math.floor(Math.random() * students.length)];
      display.textContent = name;
      display.classList.add('anim');
    }, intervalMs);
    const duration = 3000; // total animation time in ms
// Start backend pick request
    const pickPromise = fetch('/pick/', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({students: students})
    }).then(r => r.json()).then(data => data.chosen).catch(() => null);
// Wait for both animation duration and pick result
    await Promise.all([
      pickPromise,
      sleep(duration)
    ]).then(async ([picked]) => {
      clearInterval(intervalId);
      let final = picked;
      if (!final) {
// fallback to client-side pick
        final = students[Math.floor(Math.random() * students.length)];
      }
// small dramatic effect: show a few slow cycles then final
      for (let i = 0; i < 6; i++) {
        display.textContent = students[Math.floor(Math.random() * students.length)];
        await sleep(120 + i * 30);
      }
      display.textContent = final;
      display.classList.add('final');
// unlock UI
      randomizeBtn.disabled = false;
      clearBtn.disabled = false;
      textarea.disabled = false;
    });
  });
});