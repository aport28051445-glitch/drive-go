import { useEffect, useMemo, useState } from 'react';

const redirectKeys = ['url', 'next', 'redirect'];
const ipv4Pattern = /^(?:\d{1,3}\.){3}\d{1,3}$/;

function levenshtein(left, right) {
  const rows = Array.from({ length: left.length + 1 }, (_, i) => i);
  for (let i = 1; i <= right.length; i += 1) {
    let diagonal = rows[0]; rows[0] = i;
    for (let j = 1; j <= left.length; j += 1) {
      const above = rows[j];
      rows[j] = Math.min(rows[j] + 1, rows[j - 1] + 1, diagonal + (left[j - 1] === right[i - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return rows[left.length];
}

function mainDomain(hostname, suffixes) {
  const parts = hostname.split('.').filter(Boolean);
  const suffix = parts.slice(-2).join('.');
  const count = suffixes.includes(suffix) ? 3 : 2;
  return parts.slice(-count).join('.');
}

function inspect(value, rules, depth = 0) {
  const trimmed = value.trim();
  const findings = [];
  let url;
  try { url = new URL(trimmed); } catch { return { valid: false, findings: ['Введите полный адрес, начинающийся с http:// или https://'], nested: [] }; }
  if (!['http:', 'https:'].includes(url.protocol)) return { valid: false, findings: ['Разрешены только адреса с протоколом http или https'], nested: [] };
  if (!url.hostname) return { valid: false, findings: ['В адресе не найден домен'], nested: [] };
  const hostname = url.hostname.toLowerCase();
  if (url.username || url.password || trimmed.includes('@')) findings.push('Символ @ или данные перед ним могут скрывать настоящий адрес');
  if (hostname.startsWith('xn--') || hostname.split('.').some((part) => part.startsWith('xn--'))) findings.push('Домен содержит punycode (xn--): проверьте похожие символы');
  if (/[a-z]/i.test(hostname) && /[а-яё]/i.test(hostname)) findings.push('В доменном имени смешаны латиница и кириллица');
  if (ipv4Pattern.test(hostname) || hostname.includes(':')) findings.push('Вместо обычного домена используется IP-адрес');
  if (hostname.split('.').length > 4) findings.push('У адреса необычно много поддоменов');
  const root = mainDomain(hostname, rules.multiPartSuffixes);
  const similarity = rules.trustedDomains.map((domain) => ({ domain, distance: levenshtein(root, domain) })).filter((entry) => entry.distance > 0 && entry.distance <= 3).sort((a, b) => a.distance - b.distance)[0];
  if (similarity) findings.push(`Домен похож на ${similarity.domain} (расстояние Левенштейна: ${similarity.distance})`);
  const nested = [];
  if (depth < 2) {
    for (const key of redirectKeys) {
      const target = url.searchParams.get(key);
      if (target && /^https?:/i.test(target)) {
        const result = inspect(target, rules, depth + 1);
        nested.push({ key, result });
        if (!result.valid || result.findings.length) findings.push(`Параметр ${key} ведёт на вложенный адрес, который стоит проверить`);
      }
    }
  }
  if (!findings.length) findings.push('Явных признаков из учебного списка не найдено. Это не доказывает безопасность сайта.');
  return { valid: true, hostname, root, findings, nested };
}

export default function SecurityAnalyzer() {
  const [rules, setRules] = useState(null);
  const [rulesError, setRulesError] = useState('');
  const [value, setValue] = useState('');
  const [checked, setChecked] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}security-data.json`, { signal: controller.signal }).then((response) => {
      if (!response.ok) throw new Error('Не удалось загрузить правила проверки');
      return response.json();
    }).then(setRules).catch((error) => { if (!controller.signal.aborted) setRulesError(error.message); });
    return () => controller.abort();
  }, []);

  const hasWarnings = useMemo(() => result?.findings.some((item) => !item.startsWith('Явных признаков')), [result]);
  function submit(event) {
    event.preventDefault();
    if (!rules) return;
    setChecked(value);
    setResult(inspect(value, rules));
  }

  return <section className="route-page">
    <div className="eyebrow"><i /> безопасность поездки</div>
    <h1>Проверьте ссылку<br /><em>перед переходом.</em></h1>
    <p className="route-lead">Учебный анализатор ищет несколько признаков подмены домена и скрытого перенаправления. Адрес проверяется только в вашем браузере и никуда не отправляется.</p>
    <div className="security-layout">
      <div className="security-card">
        <h2>Анализ адреса</h2>
        <p className="security-note">Проверяются протокол, смешение латиницы и кириллицы, punycode, символ @, IP-адрес, поддомены, похожие домены и параметры перенаправления.</p>
        <form className="security-form" onSubmit={submit}>
          <label htmlFor="url-to-check">Ссылка
          <input id="url-to-check" type="text" inputMode="url" value={value} onChange={(event) => setValue(event.target.value)} placeholder="https://example.com" required aria-describedby="url-help" />
          </label>
          <span id="url-help" className="security-note">Поддерживаются только http и https.</span>
          <button className="button button-dark" disabled={!rules}>Проверить адрес <span>↗</span></button>
        </form>
        {rulesError && <p className="state-card error" role="alert">{rulesError}</p>}
        {result && <div className="security-result" aria-live="polite">
          <span className={`status-pill ${!result.valid ? 'bad' : hasWarnings ? 'warn' : ''}`}>{!result.valid ? 'Адрес не принят' : hasWarnings ? 'Есть признаки для проверки' : 'Предварительная проверка завершена'}</span>
          {result.valid && <p className="security-note">Основной домен по учебной таблице зон: <strong>{result.root}</strong></p>}
          <ul>{result.findings.map((finding) => <li key={finding}>{finding}</li>)}</ul>
          {result.nested.map(({ key, result: inner }) => <div className="state-card" key={key}><strong>Вложенный адрес из {key}:</strong><ul>{inner.findings.map((finding) => <li key={finding}>{finding}</li>)}</ul></div>)}
        </div>}
      </div>
      <aside className="security-card">
        <h2>Как читать результат</h2>
        <ul className="security-result">
          <li><strong>Это подсказка, не вердикт.</strong> Анализатор не подключается к адресу и не проверяет содержимое сайта.</li>
          <li><strong>Список доверенных доменов вымышленный.</strong> Он хранится в <code>security-data.json</code> и нужен для демонстрации алгоритма.</li>
          <li><strong>Перед арендой проверяйте источник.</strong> Открывайте сайт из сохранённой закладки или вводите адрес вручную.</li>
        </ul>
        <p className="security-note">Проверяется только введённая строка. Сетевых запросов с ней нет.</p>
      </aside>
    </div>
    {checked && <span hidden>{checked}</span>}
  </section>;
}
