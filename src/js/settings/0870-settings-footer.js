/* Settings, install help, reset, and the Parden Web Apps footer */
/* ---------- SETTINGS ---------- */
function vSettings() {
  view.innerHTML = `<h2>Settings</h2><div class="card"><div class="ctl"><label class="f">Your name<input id="sn" value="${esc(S.settings.name)}"></label><label class="f">Program start date<input type="date" id="ss" value="${S.settings.start}"></label><label class="f">Minutes per day<input type="number" id="sm" value="${S.settings.minutes}"></label><label class="f">Study time (for .ics)<input type="time" id="stm" value="${S.settings.time}"></label><label class="f">Theme<select id="sth"><option value="system" ${S.settings.theme === 'system' ? 'selected' : ''}>Follow the phone</option><option value="dark" ${S.settings.theme === 'dark' ? 'selected' : ''}>Control room (dark)</option><option value="light" ${S.settings.theme === 'light' ? 'selected' : ''}>Light</option></select></label></div>
    <p class="small muted">To pause the plan, move the start date forward by the number of days you missed. Completed days keep their calendar dates.</p><div class="row"><button class="pri" id="ssave">Save</button></div></div>
    <div class="card"><h3 style="margin-top:0">Install as an app</h3><ul class="small"><li><b>iPhone/iPad (Safari)</b>: Share → Add to Home Screen.</li><li><b>Android (Chrome)</b>: ⋮ menu → Install app.</li><li><b>Desktop (Chrome/Edge)</b>: the install icon in the address bar.</li></ul><p class="small muted">After the first load, the app works offline: simulators, calendar, articles and flashcards.</p></div>
    <div class="card"><h3 style="margin-top:0">Reset</h3><button id="srst" class="sm">Erase all progress</button></div>
    <div class="card small muted"><b>About.</b> APC Mastery is a self-study companion for advanced process control engineers. The simulators use textbook benchmark models: Wood &amp; Berry (1973) and the Shell heavy-oil fractionator (Prett &amp; Morari, 1987). Their dynamics are simplified, so treat them as training aids, not design tools. Version @@VERSION@@.</div>${footer()}`;
  $('#ssave').onclick = () => {
    Object.assign(S.settings, {
      name: $('#sn').value || 'Engineer',
      start: $('#ss').value || S.settings.start,
      minutes: num($('#sm').value, 45),
      time: $('#stm').value || '06:00',
      theme: $('#sth').value,
    });
    applyTheme();
    save();
    toast('Settings saved');
  };
  $('#srst').onclick = () => {
    if (confirm('Erase all progress, notes and settings?')) {
      S = defaults();
      save();
      applyTheme();
      toast('Reset complete');
      route();
    }
  };
}

function footer() {
  return `<footer class="foot">APC Mastery v@@VERSION@@ · <b>Parden Web Apps</b><br><a href="mailto:jdparden@gmail.com">✉️ jdparden@gmail.com</a> · <a href="https://venmo.com/u/James-Parden" target="_blank" rel="noopener">💙 Donate via Venmo @James-Parden</a></footer>`;
}
