import { createContext, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react';
import { SYNTHESIS_NOTE, THEMES, type Theme } from '@laso/readings/vocab';
import type { ComputeResult } from '../services/compute.worker';
import { DrumMark } from '../charts/DrumMark';
import { SYSTEM_META, SYSTEM_ABOUT, TABS, RING_ORDER, fmtDeg, type TabId } from '../services/systems';
import { DrumFace, THEME_SHORT } from '../charts/DrumFace';
import { TuviBoard, EL_VAR, BRIGHT, isHoa } from '../charts/TuviBoard';
import { TUVI_GLOSSARY, starPlain } from '@laso/readings/glossary';
import { Wheel, ELEMENT_FILL, ELEMENT_NAME, GLYPH } from '../charts/Wheel';
import { AspectGrid, Balance, HouseRulers } from '../charts/AspectGrid';
import { Pillars, ElementRing, ElementLegend, LuckBand, Relations, PillarCard, type PillarKey } from '../charts/BaziChart';
import { NumberDrum, BirthGrid, MatrixStar, CHAKRA } from '../charts/NumberCharts';
import { Readings, HowBox } from './Readings';
import { GUIDES } from '../services/guides';
import { MATRIX_ZONES, KARMIC_LESSONS, karmicLessonsFor, karmicTailOf } from '@laso/readings/rules';

/** True on phone-width screens; follows rotation and resizing. */
function usePhone() {
  const q = '(max-width: 640px)';
  const [phone, setPhone] = useState(() => typeof matchMedia === 'function' && matchMedia(q).matches);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const m = matchMedia(q), f = () => setPhone(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return phone;
}

/** Phones: a one-line strip of choices pinned at the top of the reading column (Tổng hợp, Tử Vi, Thần số học).
 *  `reveal(fromChart)`: after a pick on the chart above, scroll down to the readings; after a pick on the strip,
 *  return to their start only when the reader has scrolled past it. The chosen chip is kept centred in the strip. */
function usePinnedStrip(selected: unknown) {
  const phone = usePhone();
  const readRef = useRef<HTMLDivElement>(null), barRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const bar = barRef.current, btn = bar?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (bar && btn) bar.scrollTo({ left: btn.offsetLeft - bar.clientWidth / 2 + btn.offsetWidth / 2, behavior: 'smooth' });
  }, [selected, phone]);
  const reveal = (fromChart: boolean) => {
    const el = readRef.current;
    if (phone && el && (fromChart || el.getBoundingClientRect().top < 0)) requestAnimationFrame(() => el.scrollIntoView({ behavior: fromChart ? 'smooth' : 'auto', block: 'start' }));
  };
  return { phone, readRef, barRef, reveal };
}

/** Cơ bản / Chuyên sâu: expert mode shows the practitioner tables, grids and school settings. */
const ExpertCtx = createContext(false);
const useExpert = () => useContext(ExpertCtx);
const YEAR_TABS = new Set<TabId>(['tong-hop', 'tuvi', 'numerology', 'matrix', 'bazi']);

/** Head of every result tab: what the system is, the view mode, and (where it matters) the year viewed. */
function ViewBar({ tab, expert, setExpert, opts, onOpts, birthYear }: { tab: TabId; expert: boolean; setExpert: (e: boolean) => void; opts: ChartOptions; onOpts: (o: ChartOptions) => void; birthYear: number }) {
  const now = new Date().getFullYear();
  const setYear = (y: number) => onOpts({ ...opts, year: Math.min(Math.max(y, Math.max(1800, birthYear)), Math.min(2300, birthYear + 120)) });
  return (
    <div className="viewbar">
      <p className="sys-about"><b>{tab === 'tong-hop' ? 'Tổng hợp' : SYSTEM_META[tab].label}:</b> {SYSTEM_ABOUT[tab]}</p>
      <div className="viewbar-ctl">
        {YEAR_TABS.has(tab) && (
          <div className="year-pick" role="group" aria-label="Năm đang xem">
            <button type="button" className="btn" aria-label="Năm trước" onClick={() => setYear(opts.year - 1)}>‹</button>
            <span aria-live="polite">Năm <b>{opts.year}</b></span>
            <button type="button" className="btn" aria-label="Năm sau" onClick={() => setYear(opts.year + 1)}>›</button>
            {opts.year !== now && <button type="button" className="linklike" onClick={() => setYear(now)}>Về năm nay</button>}
          </div>
        )}
        <div className="seg" role="radiogroup" aria-label="Chế độ xem">
          <label><input type="radio" name="viewmode" checked={!expert} onChange={() => setExpert(false)} />Cơ bản</label>
          <label><input type="radio" name="viewmode" checked={expert} onChange={() => setExpert(true)} />Chuyên sâu</label>
        </div>
      </div>
    </div>
  );
}

/** School-dependent settings, folded away for beginners; the closed line still says which choices are in use. */
function ExpertOptions({ current, children }: { current: string; children: ReactNode }) {
  if (!useExpert()) return null;
  return (
    <details className="expert-opts">
      <summary><span>Tuỳ chọn cho người đã biết</span><span className="expert-now">{current}</span></summary>
      <div className="expert-body">{children}</div>
    </details>
  );
}
const TUHOA_LABEL = { vietnam: 'phổ biến ở Việt Nam', thienLuong: 'theo cụ Thiên Lương' } as const;
const KHOIVIET_LABEL = { verse: '“Giáp Mậu Canh…”', canhTan: '“Canh Tân phùng Mã Hổ”', thienLuong: 'theo Thiên Lương' } as const;
const HOUSE_LABEL = { placidus: 'Placidus', wholeSign: 'Whole Sign', equal: 'Equal' } as const;

/** "Cách đọc …": a plain key to the chart beside it. The viewer's open/closed choice is remembered (per-viewer convenience). */
function GuideBox({ id, title, intro, terms }: { id: string; title: string; intro: string; terms: { term: string; plain: string }[] }) {
  const key = id === 'tuvi' ? 'laso:tuvi-guide' : `laso:guide-${id}`;
  // Folded by default so the chart column stays short; a desktop reader who opened it once finds it open again.
  // Phones and tablets always start folded (the readings come first there).
  const [open] = useState(() => {
    const wide = typeof matchMedia === 'function' && matchMedia('(min-width: 981px)').matches;
    if (!wide) return false;
    try { return localStorage.getItem(key) === 'open'; } catch { return false; }
  });
  const remember = (o: boolean) => { try { localStorage.setItem(key, o ? 'open' : 'closed'); } catch { /* storage unavailable */ } };
  return (
    <details className="guide" open={open} onToggle={(e) => remember((e.target as HTMLDetailsElement).open)}>
      <summary>{title}</summary>
      <p className="hint">{intro}</p>
      <dl className="glossary">{terms.map((x) => <div key={x.term}><dt>{x.term}</dt><dd>{x.plain}</dd></div>)}</dl>
    </details>
  );
}

export interface ChartOptions {
  houseSystem: 'placidus' | 'wholeSign' | 'equal';
  tuHoa: 'vietnam' | 'thienLuong';
  khoiViet: 'verse' | 'canhTan' | 'thienLuong';
  leapMonth: 'same' | 'split15';
  tuviHour?: number;
  numLifePath: 'sum-all' | 'reduce-parts';
  numY: 'vowel' | 'auto' | 'consonant';
  /** Year viewed for lưu niên, năm cá nhân, năm Bát Tự. */
  year: number;
}
interface Props { result: ComputeResult; tab: TabId; onTab: (t: TabId) => void; opts: ChartOptions; onOpts: (o: ChartOptions) => void; onEdit: () => void }

/** Same tab bar and chart area while the worker computes, so nothing shifts when results land. */
export function ResultsSkeleton({ tab }: { tab: TabId }) {
  return (
    <>
      <nav className="tabs" aria-label="Hệ thống">
        <div className="tabs-in">{TABS.map((t) => <span key={t.id} className="tab" aria-selected={tab === t.id}>{t.label}</span>)}</div>
      </nav>
      <main className="page" aria-busy="true">
        <div className="split">
          <div className="chart-col"><div className="skeleton-chart" /></div>
          <section className="panel"><p className="hint">Đang tính lá số trên máy của bạn…</p></section>
        </div>
      </main>
    </>
  );
}

export function Results({ result, tab, onTab, opts, onOpts, onEdit }: Props) {
  // A sticky chart column taller than the window would hide its bottom until the page ends. Pin it by its
  // bottom instead (negative top): it scrolls with the page until its last part is in view, then stays.
  useEffect(() => {
    const cols = [...document.querySelectorAll<HTMLElement>('.chart-col')];
    const fit = () => cols.forEach((el) => { el.style.top = `${Math.min(16, innerHeight - el.offsetHeight - 16)}px`; });
    const ro = new ResizeObserver(fit);
    cols.forEach((el) => ro.observe(el));
    addEventListener('resize', fit);
    fit();
    return () => { ro.disconnect(); removeEventListener('resize', fit); };
  }, [tab]);
  const go = (dir: number) => { const i = TABS.findIndex((t) => t.id === tab); onTab(TABS[(i + dir + TABS.length) % TABS.length]!.id); };
  // The view mode is a per-viewer convenience: remembered in this browser, beginner view by default.
  const [expert, setExpertState] = useState(() => { try { return localStorage.getItem('laso:mode') === 'expert'; } catch { return false; } });
  const setExpert = (e: boolean) => { setExpertState(e); try { localStorage.setItem('laso:mode', e ? 'expert' : 'basic'); } catch { /* storage unavailable */ } };
  return (
    <ExpertCtx.Provider value={expert}>
      <nav className="tabs" aria-label="Hệ thống">
        <div className="tabs-in" role="tablist" onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>
          {TABS.map((t) => (
            <button key={t.id} role="tab" id={`tab-${t.id}`} aria-controls={`panel-${t.id}`} aria-selected={tab === t.id} tabIndex={tab === t.id ? 0 : -1} className="tab" onClick={() => onTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
      <main className="page"><div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        <ViewBar tab={tab} expert={expert} setExpert={setExpert} opts={opts} onOpts={onOpts} birthYear={result.moment.civil.y} />
        {result.moment.warnings.filter((w) => w.code !== 'time.unknown').map((w) => <p key={w.code} className="callout warn" role="note">{w.message}</p>)}
        {tab === 'tong-hop' && <Synthesis result={result} />}
        {tab === 'western' && <WesternTab result={result} opts={opts} onOpts={onOpts} />}
        {tab === 'tuvi' && <TuviTab result={result} opts={opts} onOpts={onOpts} />}
        {tab === 'bazi' && <BaziTab result={result} />}
        {tab === 'numerology' && <NumerologyTab result={result} onEdit={onEdit} opts={opts} onOpts={onOpts} />}
        {tab === 'matrix' && <MatrixTab result={result} />}
      </div></main>
    </ExpertCtx.Provider>
  );
}

function Synthesis({ result }: { result: ComputeResult }) {
  const [sel, setSel] = useState<Theme>('core');
  const t = result.synthesis.find((x) => x.theme === sel)!;
  const items = RING_ORDER.flatMap((s) => t.bySystem[s] ?? []);
  const l = result.moment.lunar;
  // Phones: the theme chips ride along at the top of the screen while the readings scroll; choosing a theme from
  // further down brings the new readings to their start.
  const { phone, readRef, barRef, reveal } = usePinnedStrip(sel);
  const choose = (th: Theme) => { setSel(th); reveal(false); };
  const chips = (ref?: Ref<HTMLUListElement>) => (
    <ul className="theme-list" aria-label="Chủ đề" ref={ref}>{result.synthesis.map((x) => <li key={x.theme}><button type="button" aria-pressed={x.theme === sel} onClick={() => choose(x.theme)}>{THEME_SHORT[x.theme]}</button></li>)}</ul>
  );
  return (
    <>
    <div className="split">
      <div className="chart-col">
        <section className="card" aria-labelledby="drum-h">
        <h3 className="card-title" id="drum-h">Mặt trống <span className="card-sub">năm hệ thống × chín chủ đề</span></h3>
        <DrumFace themes={result.synthesis} selected={sel} onSelect={choose} centre={`${l.day}/${l.month}${l.leap ? 'N' : ''}`} centreSub={`âm lịch ${l.year}`} showLabels={false} />
        <p className="chart-cap">Bấm vào một chủ đề để xem chi tiết</p>
        <p className="ring-order">Các vòng từ ngoài vào: {RING_ORDER.map((s, i) => <span key={s}>{i ? ' · ' : ''}<b>{SYSTEM_META[s].label}</b></span>)}</p>
        <div className="legend drum-key" aria-label="Cách đọc mặt trống">
          <span><i className="key-cell" style={{ opacity: 0.22 }} /><i className="key-cell" style={{ opacity: 0.58 }} /><i className="key-cell" style={{ opacity: 0.92 }} />ô càng đậm, càng nhiều hệ thống nói giống nhau</span>
          <span><i className="key-agree" />cùng hướng</span>
          <span><b className="key-count">· 1</b>số điểm cùng hướng</span>
        </div>
        </section>
        <section className="card agree-card" aria-labelledby="agree-h">
          <h3 className="card-title" id="agree-h">Các điểm cùng hướng</h3>
          <p className="agree-note">Nét được ít nhất ba hệ thống cùng nói tới trong một chủ đề. Bấm một chủ đề để xem luận giải.</p>
          {!result.synthesis.some((x) => x.convergent.length) && <p className="agree-none">Chưa có chủ đề nào được ba hệ thống cùng nói tới.</p>}
          <ul className="agree-list">
            {result.synthesis.filter((x) => x.convergent.length).map((x) => (
              <li key={x.theme} className={x.theme === sel ? 'on' : ''}>
                <button type="button" className="agree-theme" aria-pressed={x.theme === sel} onClick={() => choose(x.theme)}>{THEME_SHORT[x.theme]}</button>
                <div className="agree-items">
                  {x.convergent.map((c) => <p key={c.label}><b>{c.text}</b> <span>— {c.systems.map((s) => SYSTEM_META[s].label).join(', ')}</span></p>)}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="synth-read" ref={readRef}>
      {phone && <nav className="theme-sticky" aria-label="Chọn chủ đề">{chips(barRef)}</nav>}
      <section className="panel" aria-live="polite">
        <header className="panel-head">
          <h2>{THEMES[sel]}</h2>
          <p className="lead">{THEME_ABOUT[sel]}</p>
        </header>
        {!items.length && <p className="hint">Chưa hệ thống nào có luận giải cho chủ đề này.</p>}
        <Readings items={items} showSystem />
        <p className="hint" style={{ marginTop: 16 }}>{SYNTHESIS_NOTE}</p>
      </section>
      </div>
    </div>
    </>
  );
}

/** Which readings belong to a chosen point of the Western chart: the point in its sign, in its house, and its aspects.
 *  The Sun also carries the dominant element; ASC and MC are the two angles. */
const KEY_OF: Record<string, string> = { TrueNode: 'node', MeanLilith: 'lilith' };
/** Order inside a point: its sign first, then its house, its aspects, and the chart-wide element last. */
const layer = (k: string) => (k.startsWith('western.house.') ? 1 : k.startsWith('western.aspect.') ? 2 : k.startsWith('western.element.') ? 3 : 0);
function westernOf(point: string) {
  if (point === 'ASC') return (k: string) => k.startsWith('western.asc.');
  if (point === 'MC') return (k: string) => k.startsWith('western.mc.');
  const b = point.toLowerCase(), own = KEY_OF[point];
  return (k: string) => (own ? k.startsWith(`western.${own}.`) : new RegExp(`^western\.(planet|outer)\.${b}\.|^western\.house\.${b}\.|^western\.aspect\.(.+\.)?${b}\.`).test(k))
    || (point === 'Sun' && k.startsWith('western.element.'));
}

/** One line on what each drum theme covers. */
const THEME_ABOUT: Record<Theme, string> = {
  core: 'Con người bạn ở tầng sâu nhất: tính khí, động lực và cách bạn tự nhìn mình.',
  emotion: 'Cách bạn cảm nhận, phản ứng và cần được an ủi.',
  mind: 'Cách bạn suy nghĩ, học hỏi và nói ra điều mình nghĩ.',
  career: 'Cách bạn làm việc, theo đuổi mục tiêu và vai trò bạn hợp.',
  money: 'Cách bạn tạo ra, giữ và dùng nguồn lực.',
  relationships: 'Cách bạn yêu thương, kết nối và đi cùng người khác.',
  family: 'Gốc rễ, mái ấm và những người thân thiết nhất.',
  growth: 'Những bài học và thử thách giúp bạn lớn lên.',
  now: 'Không khí của năm đang xem và giai đoạn bạn đang đi qua.',
};
/** One line on what each point of the Western chart stands for. */
const POINT_ABOUT: Record<string, string> = {
  Sun: 'Mặt Trời là con người cốt lõi và ý chí sống của bạn.', Moon: 'Mặt Trăng là cảm xúc, nhu cầu được an toàn và thói quen.',
  Mercury: 'Sao Thủy là cách bạn nghĩ, học và trò chuyện.', Venus: 'Sao Kim là cách bạn yêu thương, kết bạn và cảm nhận cái đẹp.',
  Mars: 'Sao Hỏa là cách bạn hành động, theo đuổi và tự vệ.', Jupiter: 'Sao Mộc là nơi bạn mở rộng, lạc quan và gặp thuận lợi.',
  Saturn: 'Sao Thổ là kỷ luật, trách nhiệm và những bài học đến chậm mà bền.', Uranus: 'Sao Thiên Vương là đổi mới và tự do, chung cho cả một thế hệ.',
  Neptune: 'Sao Hải Vương là ước mơ và trí tưởng tượng, chung cho cả một thế hệ.', Pluto: 'Sao Diêm Vương là biến đổi sâu, chung cho cả một thế hệ.',
  TrueNode: 'Bắc Giao Điểm chỉ hướng bạn được mời lớn lên trong đời.', MeanLilith: 'Lilith là phần bản năng bạn từng phải giấu đi.',
  ASC: 'Cung Mọc là ấn tượng đầu tiên bạn tạo ra và cách bạn bắt đầu mọi việc.', MC: 'Thiên đỉnh là hướng sự nghiệp và hình ảnh xã hội bạn hướng tới.',
};

function WesternTab({ result, opts, onOpts }: { result: ComputeResult; opts: ChartOptions; onOpts: (o: ChartOptions) => void }) {
  const w = result.western;
  // one point is always chosen (the Sun first), and only its readings show, as in Tử Vi, Thần số học and Bát Tự
  const [sel, setSelRaw] = useState<string>('Sun');
  const [build, setBuild] = useState(false);
  const [glyphsOn, setGlyphs] = useState(false);
  const expert = useExpert();
  const glyphs = expert && glyphsOn;
  const points = [...w.positions.filter((p) => p.body !== 'MeanNode').map((p) => ({ id: p.body, name: p.name.replace(/ \(.*\)$/, ''), glyph: GLYPH[p.body] ?? '', sign: p.signName, house: p.house })),
    ...(w.angles ? [{ id: 'ASC', name: 'Cung Mọc', glyph: 'AC', sign: SIGN(w.angles.asc), house: 1 }, { id: 'MC', name: 'Thiên đỉnh', glyph: 'MC', sign: SIGN(w.angles.mc), house: 10 }] : [])];
  const cur = points.find((p) => p.id === sel) ?? points[0]!;
  const { phone, readRef, barRef, reveal } = usePinnedStrip(cur.id);
  const pick = (id: string | null, fromChart = true) => { if (id) { setSelRaw(id); reveal(fromChart); } };
  const setSel = (id: string | null) => pick(id, true);
  const of = westernOf(cur.id);
  const items = [...result.readings.filter((r) => r.system === 'western'), ...result.westernMore].filter((r) => of(r.requestedKey))
    .sort((a, b) => layer(a.requestedKey) - layer(b.requestedKey));
  return (
    <div className="split">
      <div className="chart-col">
        <section className="card" aria-labelledby="wheel-h">
        <h3 className="card-title" id="wheel-h">Bản đồ sao <span className="card-sub">bầu trời lúc bạn sinh</span></h3>
        <Wheel chart={w} selected={cur.id} onSelect={setSel} showConstruction={expert && build} glyphs={glyphs} />
        <p className="chart-cap">Bấm vào một hành tinh để xem chi tiết</p>
        <div className="legend legend-pills wheel-legend" style={{ justifyContent: 'center', marginTop: 8 }} aria-label="Màu các cung theo nguyên tố"><span className="legend-title"><span className="long">Màu cung theo nguyên tố:</span><span className="short">Nguyên tố:</span></span>{ELEMENT_NAME.map((n, i) => <span key={n} style={{ '--c': ELEMENT_FILL[i] } as CSSProperties}><i className="dot" />{n}</span>)}</div>
        {expert && <div className="chart-tools">
          <label className="switch"><input type="checkbox" checked={glyphsOn} onChange={(e) => setGlyphs(e.target.checked)} />Ký hiệu và độ trên vòng (☉ 0°16′)</label>
          <label className="switch"><input type="checkbox" checked={build} onChange={(e) => setBuild(e.target.checked)} disabled={!w.angles} />Hiện đường dựng (ASC, MC, vạch 10°)</label>
        </div>}
        </section>
        <ExpertOptions current={`Hệ nhà ${HOUSE_LABEL[opts.houseSystem]}`}>
          <label>Hệ nhà{' '}<select value={opts.houseSystem} onChange={(e) => onOpts({ ...opts, houseSystem: e.target.value as ChartOptions['houseSystem'] })} style={{ width: 'auto', minHeight: 34 }}>
            <option value="placidus">Placidus</option><option value="wholeSign">Whole Sign</option><option value="equal">Equal</option></select></label>
          <p className="hint">Ba cách chia 12 nhà khác nhau. Đổi hệ nhà chỉ làm các nhà xê dịch, vị trí hành tinh giữ nguyên.</p>
        </ExpertOptions>
        <GuideBox id="western" {...GUIDES.western} />
      </div>
      <div className="synth-read" ref={readRef}>
      {phone && (
        <nav className="theme-sticky" aria-label="Chọn hành tinh hoặc điểm">
          <ul className="theme-list" ref={barRef}>
            {points.map((p) => <li key={p.id}><button type="button" aria-pressed={p.id === cur.id} onClick={() => pick(p.id, false)}><span className="glyph" aria-hidden="true">{p.glyph}</span>{p.name}</button></li>)}
          </ul>
        </nav>
      )}
      <section className="panel">
        <header className="panel-head"><h2>{cur.name}</h2><p className="lead">{POINT_ABOUT[cur.id] ?? ''} Ở {cur.sign}{cur.house ? `, nhà ${cur.house}` : ''}.</p></header>
        {w.warnings.map((x) => <p key={x.code} className="callout warn">{x.message}</p>)}
        <section className="card" aria-labelledby="pos-h">
        <h3 className="card-title" id="pos-h">Vị trí các hành tinh <span className="card-sub">bấm một dòng để xem luận giải của điểm đó</span></h3>
        <table className="data">
          <thead><tr><th>Điểm</th><th>Cung</th><th className="num">Độ</th><th className="num">Nhà</th>{expert && <th>Vị thế</th>}</tr></thead>
          <tbody>
            {w.positions.filter((p) => p.body !== 'MeanNode').map((p) => (
              <tr key={p.body} aria-selected={cur.id === p.body} onClick={() => pick(p.body)} style={{ cursor: 'pointer', background: cur.id === p.body ? 'var(--bronze-soft)' : undefined }}>
                <td><span className="glyph" aria-hidden="true">{GLYPH[p.body]}</span>{p.name}{p.retrograde && !p.body.includes('Node') ? ' (nghịch hành)' : ''}</td><td>{p.signName}</td><td className="num">{fmtDeg(p.lon)}</td><td className="num">{p.house ?? '—'}</td>{expert && <td className={p.dignity ? 'dig' : 'hint'}>{p.dignity ?? '—'}</td>}
              </tr>
            ))}
            {w.angles && <><tr aria-selected={cur.id === 'ASC'} onClick={() => pick('ASC')} style={{ cursor: 'pointer', background: cur.id === 'ASC' ? 'var(--bronze-soft)' : undefined }}><td>Cung Mọc (ASC)</td><td>{SIGN(w.angles.asc)}</td><td className="num">{fmtDeg(w.angles.asc)}</td><td className="num">1</td>{expert && <td />}</tr>
              <tr aria-selected={cur.id === 'MC'} onClick={() => pick('MC')} style={{ cursor: 'pointer', background: cur.id === 'MC' ? 'var(--bronze-soft)' : undefined }}><td>Thiên đỉnh (MC)</td><td>{SIGN(w.angles.mc)}</td><td className="num">{fmtDeg(w.angles.mc)}</td><td className="num">10</td>{expert && <td />}</tr></>}
          </tbody>
        </table>
        </section>
        <h3 className="section-title">Luận giải</h3>
        <Readings items={items} />
        {expert && <>
        <h3 className="section-title">Dữ liệu chuyên sâu</h3>
        <section className="card"><h3 className="card-title">Bảng góc chiếu</h3><AspectGrid chart={w} /></section>
        <section className="card"><h3 className="card-title">Chủ tinh các nhà</h3><HouseRulers chart={w} /></section>
        <section className="card"><h3 className="card-title">Cân bằng nguyên tố và tính chất</h3><Balance chart={w} />
          <p className="hint" style={{ marginTop: 8 }}>Đếm mười hành tinh theo cung chúng đứng. Vị thế: Miếu (hành tinh ở cung nó cai quản), Vượng (cung nó phát huy tốt), Tù và Hãm (hai cung đối diện, nơi nó khó thể hiện).</p></section>
        </>}
        <HowBox lines={[...w.method, `Thời điểm UTC: ${result.moment.utc.replace('T', ' ').slice(0, 16)} (${result.moment.zone}).`]} />
      </section>
      </div>
    </div>
  );
}
const SIGNS = ['Bạch Dương', 'Kim Ngưu', 'Song Tử', 'Cự Giải', 'Sư Tử', 'Xử Nữ', 'Thiên Bình', 'Bọ Cạp', 'Nhân Mã', 'Ma Kết', 'Bảo Bình', 'Song Ngư'];
const SIGN = (lon: number) => SIGNS[Math.floor(lon / 30)];

const HOUR_NAMES = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const PALACE_SLUG: Record<string, string> = {
  'Mệnh': 'menh', 'Phụ mẫu': 'phu_mau', 'Phúc đức': 'phuc_duc', 'Điền trạch': 'dien_trach', 'Quan lộc': 'quan_loc', 'Nô bộc': 'no_boc',
  'Thiên di': 'thien_di', 'Tật ách': 'tat_ach', 'Tài bạch': 'tai_bach', 'Tử tức': 'tu_tuc', 'Phu thê': 'phu_the', 'Huynh đệ': 'huynh_de',
};
type Rel = NonNullable<ComputeResult['tuvi']>['palaces'][number]['menhRelation'];
const REL_TEXT: Record<Rel, (menh: string, cung: string) => string> = {
  hoa: (m) => `cùng hành ${m}: hòa hợp`,
  menh_sinh_cung: (m, c) => `${m} sinh ${c}: bạn nuôi dưỡng lĩnh vực này`,
  cung_sinh_menh: (m, c) => `${c} sinh ${m}: lĩnh vực này nâng đỡ bạn`,
  menh_khac_cung: (m, c) => `${m} khắc ${c}: bạn muốn chủ động ở đây`,
  cung_khac_menh: (m, c) => `${c} khắc ${m}: nơi cần rèn luyện`,
};
type Star = NonNullable<ComputeResult['tuvi']>['palaces'][number]['stars'][number];
function StarList({ title, stars }: { title: string; stars: Star[] }) {
  if (!stars.length) return null;
  return (
    <div className="star-list">
      <h4>{title}</h4>
      <ul>
        {stars.map((s) => (
          <li key={s.key}>
            <b style={isHoa(s.key) ? { color: 'var(--bronze)' } : { color: EL_VAR[s.element] }}>{s.name}</b>
            <span className="hint"> · {s.element}{s.brightness ? ` · ${BRIGHT[s.brightness]}` : ''}</span>
            <span className="star-plain">{starPlain(s.key, s.kind)}{s.brightness ? ` Độ sáng ${TUVI_GLOSSARY.brightness[s.brightness]}.` : ''}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
function TuviTab({ result, opts, onOpts }: { result: ComputeResult; opts: ChartOptions; onOpts: (o: ChartOptions) => void }) {
  const t = result.tuvi;
  const [sel, setSel] = useState<number | null>(null);
  const [annualOn, setAnnual] = useState(false);
  // Phones: one palace at a time, as on desktop, with the twelve palace names pinned at the top of the screen.
  // A tap on the board jumps down to the palace; a tap on the pinned strip from further down returns to its start.
  const { phone, readRef, barRef, reveal } = usePinnedStrip(sel);
  const pick = (b: number, fromBoard = true) => { setSel(b); reveal(fromBoard); };
  const expert = useExpert();
  const annual = expert && annualOn;
  const hourPicker = (
    <div className="hours" role="group" aria-label="Chọn giờ sinh cho Tử Vi">
      {HOUR_NAMES.map((h, i) => <button key={h} type="button" className="btn" aria-pressed={opts.tuviHour === i} onClick={() => onOpts({ ...opts, tuviHour: i })}>{h}</button>)}
    </div>
  );
  if (!t) return (
    <section className="panel" style={{ maxWidth: 640 }}>
      <h2>Tử Vi cần giờ sinh</h2>
      <p className="lead">Lá số Tử Vi an sao theo giờ sinh. Bạn có thể chọn một giờ để xem thử, hoặc xem lần lượt từng giờ.</p>
      {hourPicker}
    </section>
  );
  const pal = t.palaces[sel ?? t.menhPalace]!;
  const info = TUVI_GLOSSARY.palaces[PALACE_SLUG[pal.name]!]!;
  const set = <K extends keyof ChartOptions>(k: K, v: ChartOptions[K]) => onOpts({ ...opts, [k]: v });
  return (
    <div className="split">
      <div className="chart-col">
        <section className="card" aria-labelledby="board-h">
        <h3 className="card-title" id="board-h">Lá số <span className="card-sub">12 cung · {t.cuc.name}</span></h3>
        <TuviBoard chart={t} selected={pal.branch} onSelect={pick} showAnnual={annual} hint="Bấm vào một cung để xem chi tiết" />
        {expert && t.annual && <div className="chart-tools"><label className="switch"><input type="checkbox" checked={annualOn} onChange={(e) => setAnnual(e.target.checked)} />Hiện lưu niên năm {t.annual.year} ({t.annual.canChi}): đại hạn, tiểu hạn, lưu sao, Lưu Tứ Hóa</label></div>}
        {!result.moment.timeKnown && <><p className="hint" style={{ marginTop: 12 }}>Không rõ giờ sinh: đang xem giờ {t.hour}. Chọn giờ khác:</p>{hourPicker}</>}
        </section>
        <ExpertOptions current={`Tứ Hóa ${TUHOA_LABEL[opts.tuHoa]} · Khôi Việt ${KHOIVIET_LABEL[opts.khoiViet]}${t.lunar.leap ? ` · tháng nhuận ${opts.leapMonth === 'same' ? 'như tháng thường' : 'chia ở ngày 16'}` : ''}`}>
          <label>Tứ Hóa{' '}<select value={opts.tuHoa} onChange={(e) => set('tuHoa', e.target.value as ChartOptions['tuHoa'])} style={{ width: 'auto', minHeight: 34 }}><option value="vietnam">Phổ biến ở Việt Nam</option><option value="thienLuong">Theo cụ Thiên Lương</option></select></label>
          <label>Khôi Việt{' '}<select value={opts.khoiViet} onChange={(e) => set('khoiViet', e.target.value as ChartOptions['khoiViet'])} style={{ width: 'auto', minHeight: 34 }}><option value="verse">Theo câu “Giáp Mậu Canh…”</option><option value="canhTan">Theo câu “Canh Tân phùng Mã Hổ”</option><option value="thienLuong">Theo Thiên Lương</option></select></label>
          {t.lunar.leap && <label>Tháng nhuận{' '}<select value={opts.leapMonth} onChange={(e) => set('leapMonth', e.target.value as ChartOptions['leapMonth'])} style={{ width: 'auto', minHeight: 34 }}><option value="same">Tính như tháng thường</option><option value="split15">Từ ngày 16 tính tháng sau</option></select></label>}
          <p className="hint">Các trường phái Tử Vi khác nhau ở vài điểm này. Mặc định là cách phổ biến nhất ở Việt Nam.</p>
        </ExpertOptions>
        <GuideBox id="tuvi" title="Cách đọc lá số Tử Vi" intro="Chọn một cung trên bảng để xem cung đó nói về điều gì, các sao trong cung có ý nghĩa ra sao, và quan hệ ngũ hành với Bản mệnh của bạn." terms={TUVI_GLOSSARY.terms} />
      </div>
      <div className="synth-read" ref={readRef}>
      {phone && (
        <nav className="theme-sticky" aria-label="Chọn cung">
          <ul className="theme-list" ref={barRef}>
            {[...t.palaces].sort((a, b) => ((a.branch - t.menhPalace + 12) % 12) - ((b.branch - t.menhPalace + 12) % 12)).map((p) => (
              <li key={p.branch}><button type="button" aria-pressed={p.branch === pal.branch} onClick={() => pick(p.branch, false)}>{p.name}</button></li>
            ))}
          </ul>
        </nav>
      )}
      <section className="panel">
        <header className="panel-head">
          <h2><span className="tv-chip big-chip">{pal.name}</span> <span className="h-sub">cung {pal.stem} {pal.branchName}</span></h2>
          <p className="lead">{info.plain}</p>
        </header>
        {t.annual && <p className="callout annual-callout"><b>Năm {t.annual.year}</b> ({t.annual.age} tuổi): đại hạn tại cung {t.palaces[t.annual.daiHanPalace]?.name}, tiểu hạn tại cung {t.palaces[t.annual.tieuHanPalace]!.name}.</p>}
        <PalaceBody result={result} pal={pal} />
        <HowBox lines={t.method} />
      </section>
      </div>
    </div>
  );
}

type Palace = NonNullable<ComputeResult['tuvi']>['palaces'][number];
/** One palace explained: what it covers, its facts, readings and stars (desktop panel and phone list alike). */
function PalaceBody({ result, pal }: { result: ComputeResult; pal: Palace }) {
  const t = result.tuvi!;
  const info = TUVI_GLOSSARY.palaces[PALACE_SLUG[pal.name]!]!;
  const items = result.readings.filter((r) => r.system === 'tuvi' && (r.context.includes(`cung ${pal.name}`) || r.context.startsWith(`Cung ${pal.name}`)));
  return (
    <>
      <section className="card" aria-label={`Thông tin cung ${pal.name}`}>
      <h3 className="card-title">Thông tin cung <span className="card-sub">cung {pal.stem} {pal.branchName}</span></h3>
      <p className="palace-detail">{info.detail}</p>
      <dl className="facts">
        <dt>Ngũ hành của cung</dt><dd><i className="dot" style={{ background: EL_VAR[pal.element] }} aria-hidden="true" /> {pal.element} · {pal.yang ? 'dương' : 'âm'}</dd>
        <dt>So với Bản mệnh ({t.banMenh.element})</dt><dd>{REL_TEXT[pal.menhRelation](t.banMenh.element, pal.element)}</dd>
        <dt>Chính tinh</dt><dd>{pal.majorStars.map((s) => s.name).join(', ') || 'Vô chính diệu'}</dd>
        <dt>Đại hạn</dt><dd>{pal.daiHan}–{pal.daiHan + 9} tuổi</dd>
        <dt>Tiểu hạn rơi vào cung này</dt><dd>năm {pal.tieuHan}</dd>
      </dl>
      </section>

      <h3 className="section-title">Luận giải</h3>
      {pal.name === 'Tật ách' ? <p className="hint">NurtuRealm không luận giải cung Tật ách: các hệ thống này không phải là căn cứ về sức khoẻ.</p>
        : items.length ? <Readings items={items} /> : <p className="hint">Dưới đây là ý nghĩa của từng sao trong cung này.</p>}

      <section className="card" aria-labelledby={`stars-${pal.branch}`}>
      <h3 className="card-title" id={`stars-${pal.branch}`}>Các sao trong cung {pal.name}</h3>
      <StarList title="Chính tinh" stars={pal.majorStars} />
      {pal.majorStars.length === 0 && <p className="hint">{TUVI_GLOSSARY.terms.find((x) => x.id === 'vo_chinh_dieu')!.plain}</p>}
      <StarList title="Sao hỗ trợ" stars={pal.stars.filter((s) => s.kind < 10)} />
      <StarList title="Sao thử thách" stars={pal.stars.filter((s) => s.kind >= 10)} />
      {(pal.tuan || pal.triet) && <p className="hint" style={{ marginTop: 8 }}><b>{[pal.tuan && 'Tuần', pal.triet && 'Triệt'].filter(Boolean).join(' và ')}:</b> {TUVI_GLOSSARY.terms.find((x) => x.id === 'tuan_triet')!.plain}</p>}
      </section>
    </>
  );
}

// Hán glyphs only load when shown (the font CSS alone is ~150 KB of unicode ranges).
const loadHan = () => import('@fontsource/noto-serif-tc/500.css');
function BaziTab({ result }: { result: ComputeResult }) {
  const b = result.bazi;
  // Hán labels are optional (brief §8); off by default so the CJK font only loads on request.
  const [hanOn, setHan] = useState(false);
  const expert = useExpert();
  const han = expert && hanOn;
  useEffect(() => { if (han) void loadHan(); }, [han]);
  const age = new Date().getFullYear() - result.moment.civil.y;
  const [pil, setPil] = useState<PillarKey>('day');
  const { phone, readRef, barRef, reveal } = usePinnedStrip(pil);
  const pickPillar = (k: PillarKey, fromChart = true) => { setPil(k); reveal(fromChart); };
  const PILLAR_VI: Record<PillarKey, string> = { year: 'năm', month: 'tháng', day: 'ngày', hour: 'giờ' };
  return (
    <div className="split">
      <div className="chart-col">
        <section className="card" aria-labelledby="bz-pillars-h">
          <h3 className="card-title" id="bz-pillars-h">Tứ trụ</h3>
          <Pillars chart={b} showHan={han} detail={expert} selected={pil} onSelect={pickPillar} />
          <p className="chart-cap">Bấm vào một trụ để xem chi tiết</p>
          {expert && <div className="chart-tools card-tools"><label className="switch"><input type="checkbox" checked={hanOn} onChange={(e) => setHan(e.target.checked)} />Hiện chữ Hán</label></div>}
        </section>
        <section className="card" aria-labelledby="bz-luck-h">
          <h3 className="card-title" id="bz-luck-h">Đại vận <span className="card-sub">{b.luck.forward ? 'thuận' : 'nghịch'} · khởi vận {b.luck.start.years} năm {b.luck.start.months} tháng</span></h3>
          <LuckBand chart={b} age={age} />
        </section>
        <GuideBox id="bazi" {...GUIDES.bazi} />
      </div>
      <div className="synth-read" ref={readRef}>
      {phone && (
        <nav className="theme-sticky" aria-label="Chọn trụ">
          <ul className="theme-list" ref={barRef}>
            {(['year', 'month', 'day', 'hour'] as const).filter((k) => b.pillars[k]).map((k) => <li key={k}><button type="button" aria-pressed={k === pil} onClick={() => pickPillar(k, false)}>Trụ {PILLAR_VI[k]} {b.pillars[k]!.name}</button></li>)}
          </ul>
        </nav>
      )}
      <section className="panel">
        <header className="panel-head"><h2>Nhật chủ {b.dayMaster.stem} {b.dayMaster.element}</h2><p className="lead">Nhật chủ {b.strength.verdict}. Hành gợi ý để cân bằng: {b.usefulElements.elements.join(', ')}.</p></header>
        <PillarCard chart={b} k={pil} detail={expert} />
        {(result.baziPillars[pil] ?? []).length > 0 && <Readings items={result.baziPillars[pil]!} />}
        <section className="card bz-elements" aria-labelledby="bz-el-h">
          <h3 className="card-title" id="bz-el-h">Ngũ hành trong lá số</h3>
          <div className="bz-el-body">
            <ElementRing chart={b} />
            <div>
              <ElementLegend chart={b} />
              <p className="hint">Số càng lớn, hành đó càng nhiều trong tám chữ (tính cả tàng can).{Object.entries(b.elements).filter(([, n]) => n === 0).map(([e]) => e).length ? ` Thiếu hành ${Object.entries(b.elements).filter(([, n]) => n === 0).map(([e]) => e).join(', ')}.` : ''}</p>
            </div>
          </div>
        </section>
        <h3 className="section-title">Luận giải</h3>
        <Readings items={result.readings.filter((r) => r.system === 'bazi')} />
        {expert && <>
        <h3 className="section-title">Hợp, xung trong lá số</h3>
        <p className="hint" style={{ marginTop: -6, marginBottom: 10 }}>Quan hệ giữa can và chi của bốn trụ. Hợp là hai chữ gắn kết, có thể hóa thành một hành; xung, hình, hại, phá là hai chữ va chạm, làm nhau yếu đi.</p>
        <Relations chart={b} />
        </>}
        <HowBox lines={b.method} />
      </section>
      </div>
    </div>
  );
}

function NumerologyTab({ result, onEdit, opts, onOpts }: { result: ComputeResult; onEdit: () => void; opts: ChartOptions; onOpts: (o: ChartOptions) => void }) {
  const n = result.numerology;
  const [sel, setSel] = useState('lifePath');
  const [grid, setGridRaw] = useState<'birth' | 'name' | 'combined'>('birth');
  // a cell of the 3×3 chart narrows its readings to that number and the arrows through it; tap again for all
  const [cell, setCell] = useState<number | null>(null);
  const gridRef = useRef<HTMLHeadingElement>(null);
  const setGrid = (g: typeof grid) => { setGridRaw(g); setCell(null); };
  const pickCell = (d: number) => {
    setCell((c) => (c === d ? null : d));
    const el = gridRef.current;
    if (el && (el.getBoundingClientRect().top > innerHeight - 120 || el.getBoundingClientRect().top < 0)) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const { phone, readRef, barRef, reveal } = usePinnedStrip(sel);
  const pick = (k: string, fromChart = true) => { setSel(k); reveal(fromChart); };
  const expert = useExpert();
  const label: Record<string, string> = { lifePath: 'Số Đường đời', soulUrge: 'Số Linh hồn', expression: 'Số Sứ mệnh', personality: 'Số Nhân cách', attitude: 'Số Thái độ', birthday: 'Số Ngày sinh', maturity: 'Số Trưởng thành', personalYear: 'Năm cá nhân' };
  const items = useMemo(() => result.readings.filter((r) => r.system === 'numerology' && r.context.startsWith(label[sel]!)), [result, sel]);
  if (!n) return (
    <section className="panel" style={{ maxWidth: 640 }}>
      <h2>Thần số học cần họ tên</h2>
      <p className="lead">Các chỉ số Sứ mệnh, Linh hồn và Nhân cách tính từ họ tên khai sinh đầy đủ. Họ tên chỉ dùng trên máy của bạn.</p>
      <button type="button" className="btn primary" onClick={onEdit}>Thêm họ tên</button>
    </section>
  );
  const num = (n as unknown as Record<string, { value: number; display: string; steps: string }>)[sel]!;
  // on a phone the 3×3 chart sits right above its own readings, so switching charts or cells needs no scrolling back
  const gridCard = (
        <section className="card" aria-label={GRID_LABEL[grid]}>
        {!phone && <h3 className="card-title" id="grid-h">{GRID_LABEL[grid]}</h3>}
        <div className="seg bgrid-seg" role="radiogroup" aria-label="Chọn biểu đồ">
          {(['birth', 'name', 'combined'] as const).map((g) => <label key={g}><input type="radio" name="bgrid" checked={grid === g} onChange={() => setGrid(g)} />{GRID_SHORT[g]}</label>)}
        </div>
        <BirthGrid chart={grid === 'birth' ? n.chart : grid === 'name' ? n.nameChart : n.combinedChart} label={GRID_LABEL[grid]} source={GRID_SOURCE[grid]} selected={cell} onPick={pickCell} />
        <p className="chart-cap">Bấm vào một ô để xem ý nghĩa con số và các mũi tên đi qua nó</p>
        </section>
  );
  return (
    <div className="split">
      <div className="chart-col">
        <section className="card" aria-labelledby="nums-h">
        <h3 className="card-title" id="nums-h">Các chỉ số <span className="card-sub">số ở giữa là Đường đời</span></h3>
        <NumberDrum r={n} selected={sel} onSelect={pick} />
        <p className="chart-cap">Bấm vào một con số để xem chi tiết</p>
        </section>
        {!phone && gridCard}
        <ExpertOptions current={`Đường đời ${opts.numLifePath === 'sum-all' ? 'cộng tất cả chữ số' : 'rút gọn từng phần'} · chữ Y ${Y_LABEL[opts.numY]}`}>
          <label>Đường đời{' '}<select value={opts.numLifePath} onChange={(e) => onOpts({ ...opts, numLifePath: e.target.value as ChartOptions['numLifePath'] })} style={{ width: 'auto', minHeight: 34 }}><option value="sum-all">Cộng tất cả chữ số</option><option value="reduce-parts">Rút gọn ngày, tháng, năm rồi cộng</option></select></label>
          <label>Chữ Y{' '}<select value={opts.numY} onChange={(e) => onOpts({ ...opts, numY: e.target.value as ChartOptions['numY'] })} style={{ width: 'auto', minHeight: 34 }}><option value="vowel">Luôn là nguyên âm (như tiếng Việt)</option><option value="auto">Tự động (theo cách phương Tây)</option><option value="consonant">Luôn là phụ âm</option></select></label>
          <p className="hint">Hai cách tính Đường đời có thể cho ra số Master khác nhau. Mặc định theo cách phổ biến ở Việt Nam.</p>
        </ExpertOptions>
        <GuideBox id="numerology" {...GUIDES.numerology} />
      </div>
      <div className="synth-read" ref={readRef}>
      {phone && (
        <nav className="theme-sticky" aria-label="Chọn chỉ số">
          <ul className="theme-list" ref={barRef}>
            {NUM_ORDER.map((k) => { const x = (n as unknown as Record<string, { display: string }>)[k]!; return <li key={k}><button type="button" aria-pressed={k === sel} onClick={() => pick(k, false)}>{label[k]!.replace(/^Số /, '')} {x.display}</button></li>; })}
          </ul>
        </nav>
      )}
      <section className="panel">
        <header className="panel-head">
          <h2>{label[sel]} {num.display}</h2>
          <p className="lead">{num.steps}</p>
        </header>
        <Readings items={items.length ? items : result.readings.filter((r) => r.context.startsWith(label[sel]!))} />
        <h3 className="section-title">Đỉnh cao và thử thách</h3>
        <section className="card">
        <p className="card-lead">Đời người chia thành bốn giai đoạn; mỗi giai đoạn có một đỉnh cao (chủ đề nổi bật) và một thử thách (điều cần rèn). Năm nay bạn {n.age} tuổi{n.personalMonth ? `, đang ở tháng cá nhân ${n.personalMonth.value}` : ''}.</p>
        <table className="data pin-table">
          <thead><tr><th>Giai đoạn</th><th>Tuổi</th><th className="num">Đỉnh cao</th><th className="num">Thử thách</th></tr></thead>
          <tbody>{n.pinnacles.map((p, i) => {
            const c = n.challenges[i]!, on = n.age >= p.from && (p.to === null || n.age <= p.to);
            return <tr key={i} className={on ? 'now' : ''} aria-current={on ? 'step' : undefined}><td>{i + 1}{on ? ' · hiện tại' : ''}</td><td>{p.to === null ? `từ ${p.from}` : `${p.from}–${p.to}`}</td><td className="num" title={p.steps}><b>{p.display}</b></td><td className="num" title={c.steps}><b>{c.value}</b></td></tr>;
          })}</tbody>
        </table>
        </section>
        <Readings items={result.readings.filter((r) => r.system === 'numerology' && (r.context.startsWith('Đỉnh cao') || r.context.startsWith('Thử thách')))} />
        <h3 className="section-title">Từ họ tên của bạn</h3>
        <section className="card">
        <dl className="facts">
          <dt>Số còn thiếu trong tên</dt><dd>{n.karmicLessons.length ? n.karmicLessons.join(', ') : 'không thiếu số nào'}</dd>
          <dt>Số đam mê ẩn</dt><dd>{n.hiddenPassion.join(', ')}</dd>
          <dt>Số cân bằng</dt><dd title={n.balance.steps}>{n.balance.value}</dd>
          {expert && <><dt>Cầu nối Đường đời – Sứ mệnh</dt><dd>{n.bridges.lifeExpression}</dd>
          <dt>Cầu nối Linh hồn – Nhân cách</dt><dd>{n.bridges.soulPersonality}</dd></>}
        </dl>
        {expert && <p className="hint" style={{ marginTop: 8 }}>Số cầu nối là khoảng cách giữa hai chỉ số: số càng nhỏ, hai mặt ấy càng dễ hoà hợp; số lớn gợi ý cần chủ động dung hoà hai mặt ấy.</p>}
        </section>
        <Readings items={result.readings.filter((r) => r.system === 'numerology' && (r.context.startsWith('Tên thiếu số') || r.context.startsWith('Số đam mê ẩn') || r.context.startsWith('Số cân bằng')))} />
        <h3 className="section-title">Số nợ nghiệp</h3>
        {n.karmicDebts.length ? <Readings items={result.readings.filter((r) => r.system === 'numerology' && r.context.startsWith('Số nợ nghiệp'))} />
          : <p className="hint">Không có số nợ nghiệp (13, 14, 16, 19) trong các chỉ số chính.</p>}
        <h3 className="section-title" ref={gridRef}>{GRID_LABEL[grid]}{cell ? ` · ô ${cell}` : ''}</h3>
        {phone && gridCard}
        {(() => {
          const all = result.numerologyGrids?.[grid] ?? [];
          const shown = cell ? all.filter((r) => r.requestedKey.startsWith(`numerology.grid.${cell}.`) || (r.requestedKey.startsWith('numerology.arrow.') && r.requestedKey.split('.')[3]!.split('-').includes(String(cell)))) : all;
          return <>
            <p className="hint" style={{ marginTop: -6, marginBottom: 10 }}>{cell ? <>Số {cell} và các mũi tên đi qua ô này. <button type="button" className="linklike" onClick={() => setCell(null)}>Xem cả biểu đồ</button></> : <>Mũi tên và số lần mỗi con số xuất hiện trên {GRID_LABEL[grid].toLowerCase()}; bấm một ô trên lưới để xem riêng.</>}</p>
            {shown.length ? <Readings items={shown} /> : <p className="hint">Ô {cell} trống và không có mũi tên nào đi qua.</p>}
          </>;
        })()}
        <HowBox lines={[`Tên đã chuẩn hoá: ${n.normalizedName} (bỏ dấu, đ → d).`, `Đường đời: ${n.options.lifePath === 'sum-all' ? 'cộng tất cả chữ số' : 'rút gọn ngày, tháng, năm rồi cộng'}.`, `Chữ Y: ${n.options.y === 'auto' ? 'nguyên âm khi phần tên không có nguyên âm nào khác (LÝ), ngược lại là phụ âm (NGUYỄN)' : n.options.y === 'vowel' ? 'luôn là nguyên âm, như trong tiếng Việt (DUY, NGUYỄN, THÙY)' : 'luôn là phụ âm'}. Giữ số Master 11/22/33 ở tổng cuối: ${n.options.keepMasters ? 'có' : 'không'}.`, 'Số từ tên: mỗi phần của tên rút về một chữ số rồi mới cộng các phần.', 'Số nợ nghiệp: 13, 14, 16, 19, ghi dạng 19/1.', 'Biểu đồ tên: mỗi chữ cái của tên đặt vào ô của giá trị nó (A=1 … I=9, J=1 …); biểu đồ tổng hợp = ngày sinh + tên.', 'Đỉnh cao: tháng, ngày, năm sinh mỗi phần rút về một chữ số; đỉnh 1 = tháng + ngày, đỉnh 2 = ngày + năm, đỉnh 3 = đỉnh 1 + đỉnh 2, đỉnh 4 = tháng + năm. Đỉnh 1 kết thúc ở tuổi 36 trừ Đường đời (một chữ số), mỗi đỉnh sau dài 9 năm. Thử thách: cùng các cặp nhưng lấy hiệu.', 'Số cân bằng: tổng các chữ cái đầu của họ tên. Đam mê ẩn: chữ số xuất hiện nhiều nhất trong tên. Năm cá nhân đổi vào 1/1; tháng cá nhân = năm cá nhân + tháng.']} />
      </section>
      </div>
    </div>
  );
}

const NUM_ORDER = ['lifePath', 'expression', 'soulUrge', 'personality', 'attitude', 'birthday', 'maturity', 'personalYear'] as const;
const GRID_LABEL = { birth: 'Biểu đồ ngày sinh', name: 'Biểu đồ tên', combined: 'Biểu đồ tổng hợp' } as const;
const GRID_SHORT = { birth: 'Ngày sinh', name: 'Tên', combined: 'Tổng hợp' } as const;
const GRID_SOURCE = { birth: 'ngày sinh', name: 'tên', combined: 'ngày sinh hoặc tên' } as const;
const Y_LABEL = { vowel: 'luôn là nguyên âm', auto: 'tự động', consonant: 'luôn là phụ âm' } as const;

function MatrixTab({ result }: { result: ComputeResult }) {
  const m = result.matrix;
  const [ages, setAges] = useState(true);
  const expert = useExpert();
  // One zone or line is always chosen (Chân dung first): it lights up on the chart and only its readings show.
  const [zone, setZone] = useState<string>(MATRIX_ZONES[0]!.id);
  const { phone, readRef, barRef, reveal } = usePinnedStrip(zone);
  const pickZone = (z: string | null, fromChart = true) => { if (z) { setZone(z); reveal(fromChart); } };
  const shown = MATRIX_ZONES.filter((z) => z.id === zone);
  const tail = m.karmicTail;
  const rows: [string, { value: number | string; steps: string }][] = [['A · ngày', m.A], ['B · tháng', m.B], ['C · năm', m.C], ['D · đáy', m.D], ['E · trung tâm', m.E],
    ['Đuôi nghiệp (D · D+(D+E) · D+E)', { value: tail.map((x) => x.value).join(' · '), steps: `${tail[1].steps}; ${tail[2].steps}` }],
    ['Mục đích cá nhân', m.purposes.personal], ['Mục đích xã hội', m.purposes.social], ['Mục đích tinh thần', m.purposes.spiritual]];
  return (
    <div className="split">
      <div className="chart-col">
        <section className="card" aria-labelledby="matrix-h">
        <h3 className="card-title" id="matrix-h">Ma trận <span className="card-sub">các con số từ ngày sinh</span></h3>
        <MatrixStar r={m} showAges={ages} zone={zone} onZone={pickZone} />
        <p className="chart-cap">Bấm vào một vùng hoặc một đường để xem chi tiết</p>
        <div className="chart-tools card-tools"><label className="switch"><input type="checkbox" checked={ages} onChange={(e) => setAges(e.target.checked)} />Hiện chu kỳ tuổi quanh hình</label></div>
        </section>
        <section className="card" aria-labelledby="chakra-h">
        <h3 className="card-title" id="chakra-h">Bảng năng lượng 7 luân xa <span className="card-sub">cùng màu với các điểm trên hình</span></h3>
        <table className="data chakra-table"><thead><tr><th scope="col">Luân xa</th><th scope="col" className="num">Thể chất</th><th scope="col" className="num">Năng lượng</th><th scope="col" className="num">Cảm xúc</th></tr></thead><tbody>
          {m.health.rows.map((x, i) => <tr key={x.chakra}><th scope="row" style={{ fontWeight: 500, color: 'var(--ink)', fontSize: 14, '--ch': CHAKRA[i] } as CSSProperties}>{i + 1}. {x.chakra}</th><td className="num">{x.physics}</td><td className="num">{x.energy}</td><td className="num">{x.emotions}</td></tr>)}
          <tr><th scope="row" style={{ fontSize: 14, '--ch': 'var(--line-strong)' } as CSSProperties}>Tổng</th><td className="num"><b>{m.health.total.physics}</b></td><td className="num"><b>{m.health.total.energy}</b></td><td className="num"><b>{m.health.total.emotions}</b></td></tr>
        </tbody></table>
        <p className="hint" style={{ marginTop: 8 }}>Thể chất là các điểm trên trục A (trái), năng lượng là trục B (trên). Bảng chỉ là cách sắp xếp các con số theo trục cơ thể của phương pháp gốc, không nói gì về sức khoẻ.</p>
        </section>
        <GuideBox id="matrix" {...GUIDES.matrix} />
      </div>
      <div className="synth-read" ref={readRef}>
      {phone && (
        <nav className="theme-sticky" aria-label="Chọn vùng">
          <ul className="theme-list" ref={barRef}>
            {MATRIX_ZONES.map((z) => <li key={z.id}><button type="button" aria-pressed={zone === z.id} onClick={() => pickZone(z.id, false)}>{z.title}</button></li>)}
          </ul>
        </nav>
      )}
      <section className="panel">
        {shown.map((z) => (
          <section key={z.id} className="mx-zone-read" aria-labelledby={`mz-${z.id}`}>
            <header className="panel-head">
              <h2 id={`mz-${z.id}`}>{z.title}</h2>
              <p className="lead">{z.about}</p>
            </header>
            <Readings items={result.matrixZones[z.id] ?? []} />
            {/* the three purposes are drawn from the portrait points, so they read with the portrait */}
            {z.id === MATRIX_ZONES[0]!.id && <><h3 className="section-title">Mục đích</h3><Readings items={result.readings.filter((r) => r.system === 'matrix' && r.requestedKey.endsWith('.purpose'))} /></>}
            {z.id === 'duoi-nghiep' && expert && (() => {
              const t = m.karmicTail.map((x) => x.value) as [number, number, number], mine = karmicLessonsFor(t), kt = karmicTailOf(t);
              return (
                <>
                {kt && (
                  <section className="card karmic" aria-labelledby="ktail-h">
                    <h3 className="card-title" id="ktail-h">Đuôi nghiệp {t.join('-')}: {kt.name}</h3>
                    <dl className="ktail">
                      <dt>Kiếp trước (nguyên nhân)</dt><dd>{kt.past}</dd>
                      <dt>Hiện đời (biểu hiện)</dt><dd>{kt.present}</dd>
                      <dt>Bài học nghiệp (cách hoá giải)</dt><dd>{kt.lesson}</dd>
                    </dl>
                    {t.join('-') === '10-13-3' && <p className="hint">Nếu bạn đang có những lúc thấy quá nặng nề, hãy nói chuyện với người thân hoặc một chuyên gia tâm lý. Bạn không phải mang một mình.</p>}
                  </section>
                )}
                <section className="card karmic" aria-labelledby="karmic-h">
                  <h3 className="card-title" id="karmic-h">Vì sao linh hồn bạn chọn cuộc sống này? <span className="card-sub">bốn bài học linh hồn</span></h3>
                  <p className="card-lead">Đuôi nghiệp của bạn (ghi từ số đáy D vào trong): <b>{t.join('-')}</b>{mine.length ? <> · thuộc nhóm {mine.map((x) => <b key={x.lesson}>{x.lesson} ({x.name})</b>).reduce<ReactNode[]>((acc, el, i) => (i ? [...acc, ', ', el] : [el]), [])}</> : ' · không nằm trong các đuôi nghiệp tiêu biểu dưới đây'}.</p>
                  {/* the note sits above the lessons so each lesson, and the card, ends on its tails */}
                  <p className="laso-note"><DrumMark detail="small" className="laso-note-mark" /><span><b>NurtuRealm nhắn:</b> “Đây là cách hiểu về tiền kiếp của phương pháp gốc, để chiêm nghiệm, không phải điều đã định sẵn.”</span></p>
                  {KARMIC_LESSONS.map((l) => (
                    <div key={l.title} className={`karmic-lesson${mine.some((x) => x.lesson === l.title) ? ' on' : ''}`}>
                      <h4>{l.title}</h4>
                      <p>{l.text}</p>
                      <p className="karmic-tails">{l.tails.map(([tt, name]) => <span key={tt} className={mine.some((x) => x.tail === tt) ? 'on' : ''}>{tt} {name}</span>)}</p>
                    </div>
                  ))}
                </section>
                </>
              );
            })()}
          </section>
        ))}
        <h3 className="section-title">Năm đang xem</h3>
        <Readings items={result.readings.filter((r) => r.system === 'matrix' && r.requestedKey.endsWith('.year'))} />
        {expert && <>
        <h3 className="section-title">Dữ liệu chuyên sâu</h3>
        <section className="card"><h3 className="card-title">Các điểm trên ma trận</h3>
        <table className="data"><thead><tr><th scope="col">Điểm</th><th scope="col" className="num">Năng lượng</th><th scope="col">Cách cộng</th></tr></thead><tbody>{rows.map(([k, p]) => <tr key={k}><th scope="row" style={{ fontWeight: 500, color: 'var(--ink)', fontSize: 14 }}>{k}</th><td className="num"><b>{p.value}</b></td><td className="hint">{p.steps}</td></tr>)}</tbody></table></section>
        <section className="card"><h3 className="card-title">Đường tình cảm và đường tài chính</h3>
        <table className="data"><thead><tr><th scope="col">Điểm</th><th scope="col" className="num">Năng lượng</th><th scope="col">Cách cộng</th></tr></thead><tbody>
          {([['Tình cảm · quá khứ', m.love.past], ['Tình cảm · hiện tại', m.love.present], ['Tình cảm · tương lai', m.love.future], ['Tài chính · gốc', m.money.base], ['Tài chính · kênh', m.money.channel], ['Tài chính · dòng chảy', m.money.flow], ['Tài chính · điểm nghẽn', m.money.block], ['Tài chính · phát triển', m.money.growth]] as const).map(([k, p]) =>
            <tr key={k}><th scope="row" style={{ fontWeight: 500, color: 'var(--ink)', fontSize: 14 }}>{k}</th><td className="num"><b>{p.value}</b></td><td className="hint">{p.steps}</td></tr>)}
        </tbody></table></section>
        <section className="card"><h3 className="card-title">Chu kỳ tuổi</h3>
        <table className="data age-cycle"><thead><tr><th scope="col">Tuổi</th>{['+0', '+1¼', '+2½', '+3¾', '+5', '+6¼', '+7½', '+8¾'].map((h) => <th key={h} scope="col" className="num">{h}</th>)}</tr></thead><tbody>
          {Array.from({ length: 8 }, (_, i) => <tr key={i}><th scope="row" style={{ fontSize: 14 }}>{i * 10}</th>{m.ageCycle.slice(i * 8, i * 8 + 8).map((a) => <td key={a.age} className="num">{a.major ? <b>{a.value}</b> : a.value}</td>)}</tr>)}
        </tbody></table>
        <p className="hint">Mỗi cạnh của hình bát giác là 10 năm, chia đôi ba lần. Số in đậm là điểm chính của mỗi cạnh.</p></section>
        </>}
        {!expert && <p className="hint" style={{ marginTop: 16 }}>Bảng các điểm, đường tình cảm và tài chính, và chu kỳ tuổi có ở chế độ Chuyên sâu.</p>}
        <HowBox lines={['Đường tình cảm, tài chính, bảng luân xa và chu kỳ tuổi: công thức đối chiếu với 13 lá số của bandosao.me.']} />
      </section>
      </div>
    </div>
  );
}
