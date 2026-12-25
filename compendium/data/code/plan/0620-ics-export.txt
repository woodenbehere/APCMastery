/* Export the whole plan as an .ics calendar file */
function exportICS() {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Parden Web Apps//APC Mastery//EN', 'CALSCALE:GREGORIAN'];
  const [hh, mm] = (S.settings.time || '06:00').split(':').map(Number);
  const dur = S.settings.minutes || 45;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const icsEsc = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  for (let i = 0; i < 364; i++) {
    const d = addDays(parseKey(S.settings.start), i),
      k = keyOf(d),
      inf = dayInfo(k);
    if (!inf) continue;
    const s = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh, mm),
      e = new Date(s.getTime() + dur * 6e4);
    const f = x =>
      x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate()) + 'T' + pad(x.getHours()) + pad(x.getMinutes()) + '00';
    lines.push(
      'BEGIN:VEVENT',
      'UID:apcm-' + k + '@pardenwebapps',
      'DTSTAMP:' + stamp,
      'DTSTART:' + f(s),
      'DTEND:' + f(e),
      'SUMMARY:' + icsEsc(`APC W${inf.week.n} ${inf.type.icon} ${inf.type.name}: ${inf.week.t}`),
      'DESCRIPTION:' +
        icsEsc(
          tasks(inf)
            .map(t => '• ' + t.text)
            .join('\n')
        ),
      'END:VEVENT'
    );
  }
  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'APC-Mastery-plan.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast('📅 Calendar file downloaded — open it to add 364 study sessions.');
}
