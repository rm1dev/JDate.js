(() => {
  const { cases, dayCount, dayInMs, firstDay, lastDay, number, iso, convert, roundTrip } = dateCoverage;
  const byId = id => document.getElementById(id);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const button = (text, className, action) => {
    const node = el('button', className, text);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  };
  const field = (label, value, className = '') => {
    const node = el('div', className);
    const description = el('dd', '', value);
    description.dir = 'auto';
    node.append(el('dt', '', label), description);
    return node;
  };
  const names = { jalali: 'Jalali', gregorian: 'Gregorian' };

  const form = byId('explorer-form');
  const input = byId('date-input');
  const operation = byId('operation');
  const result = byId('explorer-result');
  let selection;

  function explore() {
    const calendar = form.elements.calendar.value;
    const text = input.value;
    const isParse = operation.value === 'parse';
    const values = el('dl', 'result-values');

    try {
      if (isParse) {
        const timestamp = JDateCore.parseDate(text, calendar);
        if (Number.isNaN(timestamp)) {
          throw new RangeError('The parser returned NaN. Check the date, format, and UTC offset.');
        }
        values.append(field('UTC timestamp', new Date(timestamp).toISOString()), field('Epoch milliseconds', timestamp));
        selection = undefined;
      } else {
        const other = calendar === 'jalali' ? 'gregorian' : 'jalali';
        const { source, destination } = convert(text, calendar);
        const dates = { [calendar]: source, [other]: destination };
        values.append(field('Jalali', dates.jalali), field('Gregorian', dates.gregorian));
        selection = { text, calendar, destination };
      }
      result.replaceChildren(el('span', 'result-label', isParse ? 'Parsed instant' : 'Converted date'), values);
      result.dataset.state = 'success';
      input.removeAttribute('aria-invalid');
    } catch (error) {
      selection = undefined;
      input.setAttribute('aria-invalid', 'true');
      result.replaceChildren(el('span', 'result-label', 'Invalid date'), el('p', 'error', error.message));
      result.dataset.state = 'error';
    }
  }

  function updateOperation() {
    const isParse = operation.value === 'parse';
    byId('date-hint').textContent = isParse
      ? 'YYYY-MM-DD or YYYY-MM-DDTHH:mm[:ss[.SSS]] with Z or ±HH:mm'
      : 'YYYY-MM-DD · Persian and Arabic-Indic digits accepted';
    byId('submit-date').replaceChildren(document.createTextNode(isParse ? 'Parse ' : 'Convert '));
    const arrow = el('span', '', '→');
    arrow.setAttribute('aria-hidden', 'true');
    byId('submit-date').append(arrow);
  }

  function loadExample(example, focusInput = false) {
    form.elements.calendar.value = example.calendar;
    operation.value = example.operation;
    input.value = example.input;
    updateOperation();
    explore();
    if (focusInput) input.focus();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    explore();
  });
  form.elements.calendar.forEach(radio => radio.addEventListener('change', () => {
    if (selection?.text === input.value && selection.calendar !== radio.value) {
      input.value = selection.destination;
    }
    explore();
  }));
  operation.addEventListener('change', () => {
    updateOperation();
    explore();
  });
  input.addEventListener('input', () => {
    input.removeAttribute('aria-invalid');
  });

  [
    ['Nowruz', 'jalali', 'convert', '1403-01-01'],
    ['Leap Esfand', 'jalali', 'convert', '1403-12-30'],
    ['Leap February', 'gregorian', 'convert', '2024-02-29'],
    ['Range limit', 'gregorian', 'convert', '2100-03-20'],
    ['UTC offset', 'jalali', 'parse', '۱۴۰۳-٠١-۰۱T۰۳:٣٠+۰۳:۳۰'],
    ['Invalid date', 'jalali', 'convert', '1404-12-30'],
    ['Today', 'gregorian', 'convert', null],
  ].forEach(([name, calendar, operation, value]) => {
    byId('presets').append(button(name, 'pill', () => {
      const now = new Date();
      const input = value ?? iso({
        year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate(),
      });
      loadExample({ calendar, operation, input });
    }));
  });

  const filters = byId('filters');
  const list = byId('test-list');
  const summary = byId('test-summary');
  let activeFilter = 'All';
  let results = [];

  function showCases() {
    for (const filter of filters.children) {
      filter.setAttribute('aria-pressed', String(filter.dataset.filter === activeFilter));
    }

    const visible = results.filter(({ fixture, passed }) => {
      if (activeFilter === 'Failed') return !passed;
      return activeFilter === 'All' || activeFilter === fixture.category;
    });
    const rows = document.createDocumentFragment();
    for (const { fixture, actual, passed } of visible) {
      const details = el('details', 'case');
      const header = el('summary', 'case-head');
      const marker = el('span', 'case-status ' + (passed ? 'pass' : 'fail'), passed ? '✓ Pass' : '× Fail');
      header.append(el('span', 'case-name', fixture.name), el('span', 'case-input', fixture.input), marker);
      const body = el('div', 'case-details');
      const values = el('dl', 'case-values');
      values.append(field('Category', fixture.category), field('Input', fixture.input),
        field('Expected', fixture.expected), field('Actual', actual));
      body.append(values);
      if (fixture.example) {
        body.append(button('Open in explorer ↗', 'pill', () => loadExample(fixture.example, true)));
      }
      details.append(header, body);
      rows.append(details);
    }
    list.replaceChildren(rows);
    list.scrollTop = 0;
  }

  function runTests() {
    const start = performance.now();
    results = cases.map(fixture => {
      let actual;
      try {
        actual = fixture.run();
      } catch (error) {
        actual = error instanceof RangeError ? 'RangeError' : String(error);
      }
      return { fixture, actual, passed: actual === fixture.expected };
    });
    const elapsed = Math.round(performance.now() - start);
    const passed = results.filter(item => item.passed).length;
    const failed = results.length - passed;
    summary.dataset.state = failed ? 'error' : 'success';
    summary.replaceChildren(
      el('strong', '', failed ? `×  ${failed} failed` : '✓  All tests passed'),
      el('span', 'test-timing', `${passed}/${results.length} passed · ${elapsed} ms`),
    );

    const categories = ['All', 'Boundaries', 'Leap years', 'Parsing', 'Invalid', 'Legacy'];
    if (failed) categories.push('Failed');
    if (!categories.includes(activeFilter)) activeFilter = 'All';
    filters.replaceChildren(...categories.map(category => {
      const control = button(category, 'pill', () => {
        activeFilter = category;
        showCases();
      });
      control.dataset.filter = category;
      return control;
    }));
    showCases();
  }

  byId('run-tests').addEventListener('click', runTests);

  const sweepButton = byId('run-sweep');
  const sweepStatus = byId('sweep-status');
  const sweepProgress = byId('sweep-progress');
  byId('day-count').textContent = number.format(dayCount);
  sweepProgress.max = dayCount;
  sweepButton.addEventListener('click', () => {
    let checked = 0;
    let time = firstDay;
    const start = performance.now();
    sweepButton.disabled = true;
    sweepProgress.value = 0;
    sweepStatus.dataset.state = '';
    sweepStatus.textContent = 'Checking civil dates…';

    function batch() {
      const stopAt = Math.min(time + 4000 * dayInMs, lastDay + dayInMs);
      try {
        for (; time < stopAt; time += dayInMs) {
          roundTrip(time);
          checked++;
        }
      } catch (error) {
        const date = new Date(time).toISOString().slice(0, 10);
        sweepProgress.value = checked;
        sweepStatus.dataset.state = 'error';
        sweepStatus.textContent = `Failed on ${date} after ${number.format(checked)} dates. ${error.message}`;
        sweepButton.disabled = false;
        return;
      }

      sweepProgress.value = checked;
      if (time <= lastDay) {
        setTimeout(batch, 0);
        return;
      }
      sweepStatus.dataset.state = 'success';
      sweepStatus.textContent = `${number.format(checked)} / ${number.format(dayCount)} dates passed · ${Math.round(performance.now() - start)} ms`;
      sweepButton.disabled = false;
    }

    setTimeout(batch, 0);
  });

  const formatInput = byId('format-input');
  const sample = new Date(2024, 2, 20, 13, 30);
  function showFormat() {
    byId('format-jalali').textContent = sample.echoFa(formatInput.value);
    byId('format-gregorian').textContent = sample.echo(formatInput.value);
  }
  formatInput.addEventListener('input', showFormat);
  const tokens = [
    ['Y / y / V / v', 'Full and short year, in digits or words'],
    ['m / n / F / M', 'Month number or name'],
    ['d / j / J', 'Day of month, in digits or words'],
    ['l / D / w / W', 'Weekday name or index'],
    ['t / L', 'Days in month and leap-year flag'],
    ['b / f', 'Season index and name'],
    ['H / G / h / g', '24-hour and 12-hour forms'],
    ['i / s / u', 'Minutes, seconds, and milliseconds'],
    ['a / A / O', 'Day period and UTC offset'],
  ];
  byId('format-tokens').append(...tokens.map(([label, value]) => field(label, value)));

  function calendarArt({ title, label, weekdays, weekday, length, day, language = 'en' }) {
    const calendar = el('div', 'calendar calendar-' + label.toLowerCase());
    calendar.lang = language;
    calendar.setAttribute('role', 'img');
    calendar.setAttribute('aria-label', language === 'fa'
      ? `امروز ${String.trnumToFa(day)} ${title}`
      : `Today, ${day} ${title}`);
    const caption = el('div', 'calendar-caption');
    const heading = el('strong', '', title);
    heading.dir = 'auto';
    caption.append(heading, el('span', '', label));
    const grid = el('div', 'calendar-grid');
    weekdays.split(' ').forEach(day => grid.append(el('span', 'calendar-weekday', day)));
    const offset = (weekday - (day - 1) % 7 + 7) % 7;
    for (let index = 0; index < Math.ceil((offset + length) / 7) * 7; index++) {
      const cellDay = index - offset + 1;
      grid.append(el('span', cellDay === day ? 'calendar-highlight' : '', cellDay > 0 && cellDay <= length ? cellDay : ''));
    }
    calendar.append(caption, grid);
    return calendar;
  }

  function renderToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const day = today.getDate();
    byId('calendar-art').replaceChildren(
      el('div', 'orbit'),
      calendarArt({
        title: today.echo('F Y'), label: names.gregorian, weekdays: 'Su Mo Tu We Th Fr Sa',
        weekday: today.getDay(), length: new Date(year, month + 1, 0).getDate(), day,
      }),
      calendarArt({
        title: String.trnumToFa(today.echoFa('F Y')), label: names.jalali, weekdays: 'Sa Su Mo Tu We Th Fr',
        weekday: today.getJalaliDay(), length: Number(today.echoFa('t')), day: today.getJalaliDate(), language: 'fa',
      }),
    );
    const midnight = new Date(year, month, day + 1).getTime();
    setTimeout(renderToday, midnight - Date.now());
  }

  renderToday();
  explore();
  runTests();
  showFormat();
})();
