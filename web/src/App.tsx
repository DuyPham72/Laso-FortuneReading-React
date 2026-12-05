import { useEffect, useMemo, useState } from 'react';
import type { BirthInput } from '@laso/engines/time';
import { BirthForm } from './components/BirthForm';
import { Results, ResultsSkeleton, type ChartOptions } from './components/Results';
import { MethodPage, ReliabilityPage } from './pages/Pages';
import { useCompute } from './services/useCompute';
import { loadLast, saveLast, clearAll } from './services/storage';
import { DrumMark } from './charts/DrumMark';
import { TABS, type TabId } from './services/systems';
import { t, t as tr, LANG, setLang, resumeAfterSwitch } from './services/i18n';

type Route = 'app' | 'phuong-phap' | 'do-tin-cay';
const routeOf = (p: string): Route => (p.startsWith('/phuong-phap') ? 'phuong-phap' : p.startsWith('/do-tin-cay') ? 'do-tin-cay' : 'app');

export function App() {
  const [route, setRoute] = useState<Route>(routeOf(location.pathname));
  const [input, setInput] = useState<BirthInput | null>(() => (resumeAfterSwitch() ? loadLast() : null));
  const [editing, setEditing] = useState(input === null);
  const [tab, setTabState] = useState<TabId>(() => { const t = new URLSearchParams(location.search).get('tab'); return (TABS.some((x) => x.id === t) ? t : 'tong-hop') as TabId; });
  const setTab = (t: TabId) => { setTabState(t); const u = new URL(location.href); if (t === 'tong-hop') u.searchParams.delete('tab'); else u.searchParams.set('tab', t); history.replaceState(null, '', u); };
  const [opts, setOpts] = useState<ChartOptions>({ houseSystem: 'placidus', tuHoa: 'vietnam', khoiViet: 'verse', leapMonth: 'same', numLifePath: 'sum-all', numY: 'vowel', year: new Date().getFullYear() });
  const [formKey, setFormKey] = useState(0);

  useEffect(() => { const f = () => setRoute(routeOf(location.pathname)); addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, []);
  const nav = (r: Route) => { history.pushState(null, '', r === 'app' ? '/' : `/${r}`); setRoute(r); scrollTo(0, 0); };

  const req = useMemo(() => (input && !editing ? {
    input, forYear: opts.year, lang: LANG, western: { houseSystem: opts.houseSystem },
    tuviOptions: { tuHoa: opts.tuHoa, khoiViet: opts.khoiViet, leapMonth: opts.leapMonth }, ...(opts.tuviHour !== undefined ? { tuviHour: opts.tuviHour } : {}),
    numerologyOptions: { lifePath: opts.numLifePath, y: opts.numY, keepMasters: true },
  } : null), [input, editing, opts]);
  const state = useCompute(req);

  const submit = (i: BirthInput) => { saveLast(i); setInput(i); setEditing(false); scrollTo(0, 0); };
  const clear = () => { clearAll(); setFormKey((k) => k + 1); setInput(null); setEditing(true); };

  const r = state.status === 'done' ? state.result : null;
  const m = r?.moment;
  return (
    <>
      <header className="topbar">
        <div className="topbar-in">
          <a className="brand" href="/" onClick={(e) => { e.preventDefault(); nav('app'); }}>
            <DrumMark detail="small" className="brand-mark" /><span className="brand-name">NurtuRealm</span>
          </a>
          {route === 'app' && !editing && input && (
            // Rendered from the input immediately (same lines as the final summary) so the header never grows.
            <div className="summary" aria-label={t('Thông tin sinh', 'Birth details')}>
              {input.name && <b>{input.name}</b>}
              <span>{m ? `${m.civil.d}/${m.civil.m}/${m.civil.y}` : `${input.date.d}/${input.date.m}/${input.date.y}${input.date.kind === 'lunar' ? t(' (âm)', ' (lunar)') : ''}`}{input.time ? ` · ${String(input.time.h).padStart(2, '0')}:${String(input.time.mi).padStart(2, '0')}` : t(' · không rõ giờ', ' · time unknown')}</span>
              <span>{m ? `${t('Âm lịch', 'Lunar')} ${m.lunar.day}/${m.lunar.month}${m.lunar.leap ? t(' nhuận', ' leap') : ''}/${m.lunar.year}` : t('Âm lịch …', 'Lunar …')}</span>
              <span>{input.place.name}{m ? ` · UTC${m.utcOffsetMinutes >= 0 ? '+' : '−'}${Math.abs(m.utcOffsetMinutes) / 60}` : ''}</span>
            </div>
          )}
          <div className="top-actions">
            {route === 'app' && !editing && input && <button type="button" className="btn on-shell" onClick={() => setEditing(true)}>{t('Sửa thông tin', 'Edit')}</button>}
            <button type="button" className="btn on-shell lang-btn" onClick={() => setLang(LANG === 'vi' ? 'en' : 'vi')} aria-label={t('Chuyển sang tiếng Anh', 'Switch to Vietnamese')} title={t('English', 'Tiếng Việt')}>{LANG === 'vi' ? 'EN' : 'VI'}</button>
            <ThemeToggle />
          </div>
        </div>
      </header>
      {route === 'phuong-phap' && <MethodPage />}
      {route === 'do-tin-cay' && <ReliabilityPage />}
      {route === 'app' && (editing || !input
        ? <main className="page"><BirthForm key={formKey} initial={input ?? loadLast()} onSubmit={submit} onClear={clear} /></main>
        : state.status === 'error' ? <main className="page"><div className="form-wrap"><h1>{t('Không lập được lá số', 'The chart could not be drawn')}</h1><p className="callout warn" role="alert">{state.error}</p><button className="btn primary" onClick={() => setEditing(true)}>{t('Sửa thông tin', 'Edit')}</button></div></main>
        : r ? <Results result={r} tab={tab} onTab={setTab} opts={opts} onOpts={setOpts} onEdit={() => setEditing(true)} />
        : <ResultsSkeleton tab={tab} />)}

      <footer className="footer">
        <a href="/phuong-phap" onClick={(e) => { e.preventDefault(); nav('phuong-phap'); }}>{t('Phương pháp', 'Method')}</a>
        <a href="/do-tin-cay" onClick={(e) => { e.preventDefault(); nav('do-tin-cay'); }}>{t('Về độ tin cậy', 'On reliability')}</a>
        <button type="button" onClick={clear}>{t('Xoá dữ liệu của tôi', 'Delete my data')}</button>
        <span>{t('Dùng để tham khảo, chiêm nghiệm và giải trí. Địa danh: GeoNames (CC BY 4.0).', 'For reference, reflection and fun. Place names: GeoNames (CC BY 4.0).')}</span>
      </footer>
    </>
  );
}

function ThemeToggle() {
  const [t, setT] = useState<string>(() => {
    const q = new URLSearchParams(location.search).get('theme');
    if (q === 'light' || q === 'dark') return q;
    try { return localStorage.getItem('laso:theme') ?? 'auto'; } catch { return 'auto'; }
  });
  useEffect(() => {
    if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('laso:theme', t); } catch { /* per-viewer convenience only */ }
  }, [t]);
  const next = t === 'auto' ? 'light' : t === 'light' ? 'dark' : 'auto';
  const label = t === 'auto' ? tr('Giao diện: theo máy', 'Theme: system') : t === 'light' ? tr('Giao diện: sáng', 'Theme: light') : tr('Giao diện: tối', 'Theme: dark');
  return (
    <button type="button" className="btn on-shell" onClick={() => setT(next)} aria-label={`${label}. ${tr('Bấm để đổi.', 'Press to change.')}`} title={label}>
      <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><circle cx="8" cy="8" r="6.5" />{t !== 'light' && <path d="M8 1.5a6.5 6.5 0 0 0 0 13z" fill="currentColor" />}</svg>
    </button>
  );
}
