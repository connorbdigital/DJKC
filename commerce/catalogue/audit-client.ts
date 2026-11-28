/**
 * The browser half of `/audit.html`.
 *
 * Written as a string because it is inlined into a static page — the shop has no
 * bundler and no runtime dependencies, and that is deliberate. It is plain ES5 on
 * purpose: an audit tool that does not run on an old phone is a bad advertisement
 * for an audit tool.
 *
 * Everything from the remote page is inserted with `textContent`, never
 * `innerHTML`. The strings in a report are the audited site's own words — its
 * titles, its evidence — and echoing somebody else's markup into your own page is
 * how a friendly tool becomes an XSS relay.
 */
export const AUDIT_JS = `
(function () {
  var form = document.querySelector('[data-audit-form]');
  if (!form) return;
  var input = form.querySelector('input[name="url"]');
  var out = document.querySelector('[data-audit-out]');
  var status = document.querySelector('[data-audit-status]');

  var MARKS = { pass: '\\u2713', fail: '\\u2717', unknown: '?' };
  var WORDS = { seo: 'SEO \\u2014 found by a search engine', aeo: 'AEO \\u2014 chosen as the answer', geo: 'GEO \\u2014 named by a generative engine', product: 'Product page', service: 'Service page' };

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function say(message, kind) {
    status.textContent = message || '';
    status.className = 'notice' + (kind ? ' is-' + kind : '');
  }

  function normalise(value) {
    var trimmed = (value || '').trim();
    if (!trimmed) return '';
    if (!/^https?:\\/\\//i.test(trimmed)) trimmed = 'https://' + trimmed;
    return trimmed;
  }

  function render(report, sources) {
    out.textContent = '';

    var head = el('div', 'audit-head');
    head.appendChild(el('p', 'audit-score', report.score === null ? '\\u2014' : report.score + '%'));
    head.appendChild(el('p', 'audit-kind', report.kind === 'product' ? 'Product page' : report.kind === 'service' ? 'Service page' : 'Content page'));
    out.appendChild(head);
    out.appendChild(el('p', 'audit-verdict', report.verdict));

    var counts = el('p', 'audit-counts');
    counts.textContent = report.counts.pass + ' passed \\u00b7 ' + report.counts.fail + ' failed \\u00b7 ' + report.counts.unknown + ' could not be checked';
    out.appendChild(counts);

    var links = el('p', 'audit-links');
    var text = el('a', null, 'Open this report as plain text');
    text.href = 'api/audit?format=text&url=' + encodeURIComponent(report.url);
    links.appendChild(text);
    links.appendChild(document.createTextNode(' \\u00b7 checked ' + (sources ? Object.keys(sources).filter(function (key) { return sources[key] !== 'not read'; }).length : 0) + ' of 3 side files'));
    out.appendChild(links);

    ['seo', 'aeo', 'geo', 'product', 'service'].forEach(function (group) {
      var checks = report.checks.filter(function (check) { return check.group === group; });
      if (!checks.length) return;
      out.appendChild(el('h2', 'audit-group', WORDS[group] || group));
      var list = el('ul', 'audit-checks');
      checks.forEach(function (check) {
        var item = el('li', 'check is-' + check.verdict);
        var line = el('p', 'check-line');
        line.appendChild(el('span', 'check-mark', MARKS[check.verdict] || '?'));
        line.appendChild(el('strong', null, check.name));
        line.appendChild(el('span', 'check-evidence', check.evidence));
        item.appendChild(line);
        if (check.verdict !== 'pass' && check.fix) item.appendChild(el('p', 'check-fix', '\\u2192 ' + check.fix));
        list.appendChild(item);
      });
      out.appendChild(list);
    });
  }

  function run(raw) {
    var url = normalise(raw);
    if (!url) { say('Paste a page address first.', 'bad'); return; }
    say('Reading ' + url + ' \\u2026');
    form.querySelector('button').disabled = true;
    fetch('api/audit?url=' + encodeURIComponent(url), { headers: { accept: 'application/json' } })
      .then(function (response) { return response.json(); })
      .then(function (body) {
        if (!body.ok) { say(body.error || 'That page could not be checked.', 'bad'); out.textContent = ''; return; }
        say('Checked ' + body.audit.url + ' at ' + body.checkedAt.slice(0, 16).replace('T', ' ') + ' UTC.', 'good');
        render(body.audit, body.sources);
        try { history.replaceState(null, '', '?url=' + encodeURIComponent(url)); } catch (problem) {}
      })
      .catch(function () {
        say('The checker did not answer. It may be briefly unavailable \\u2014 try again in a minute.', 'bad');
      })
      .then(function () { form.querySelector('button').disabled = false; });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    run(input.value);
  });

  var preset = new URLSearchParams(window.location.search).get('url');
  if (preset) { input.value = preset; run(preset); }
})();
`;
