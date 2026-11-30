import { t } from '../services/i18n';
import { useEffect, useId, useState, type CSSProperties } from 'react';
import { searchPlaces, type Place } from '@laso/engines/time/places';
import { DrumMark } from '../charts/DrumMark';
import { RING_ORDER, SYSTEM_META, SYSTEM_ABOUT } from '../services/systems';
import type { BirthInput } from '@laso/engines/time';

interface Props { initial: BirthInput | null; onSubmit: (input: BirthInput) => void; onClear: () => void }

const today = new Date();
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

export function BirthForm({ initial, onSubmit, onClear }: Props) {
  const ids = useId();
  const [name, setName] = useState(initial?.name ?? '');
  const [kind, setKind] = useState<'solar' | 'lunar'>(initial?.date.kind ?? 'solar');
  const [d, setD] = useState(String(initial?.date.d ?? ''));
  const [m, setM] = useState(String(initial?.date.m ?? ''));
  const [y, setY] = useState(String(initial?.date.y ?? ''));
  const [leap, setLeap] = useState(initial?.date.kind === 'lunar' ? initial.date.leap : false);
  const [time, setTime] = useState(initial?.time ? `${String(initial.time.h).padStart(2, '0')}:${String(initial.time.mi).padStart(2, '0')}` : '');
  const [noTime, setNoTime] = useState(initial ? initial.time === null : false);
  const [gender, setGender] = useState<'male' | 'female' | ''>(initial?.gender ?? '');
  const [place, setPlace] = useState<Place | null>(initial ? { ...initial.place, label: '' } as Place : null);
  const [query, setQuery] = useState(initial?.place.name ?? '');
  const [hits, setHits] = useState<Place[]>([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const o = initial?.options ?? {};
  const [region, setRegion] = useState(o.vnRegion ?? '');
  const [cal, setCal] = useState(o.lunarCalendar ?? 'auto');
  const [trueSolar, setTrueSolar] = useState(o.trueSolarTime ?? false);
  const [lateZi, setLateZi] = useState(o.lateZiNextDay ?? true);
  const [offset, setOffset] = useState(o.utcOffsetMinutes !== undefined ? String(o.utcOffsetMinutes / 60) : '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open || query.trim().length < 2) { setHits([]); return; }
    let live = true;
    searchPlaces(query, 8).then((r) => { if (live) { setHits(r); setActive(r.length ? 0 : -1); } });
    return () => { live = false; };
  }, [query, open]);

  const choose = (p: Place) => { setPlace(p); setQuery(p.name); setOpen(false); setErrors((e) => ({ ...e, place: '' })); };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const err: Record<string, string> = {};
    const [yy, mm, dd] = [Number(y), Number(m), Number(d)];
    if (!Number.isInteger(yy) || yy < 1800 || yy > 2300) err.date = t('Năm sinh cần từ 1800 đến 2300.', 'The birth year must be between 1800 and 2300.');
    else if (!Number.isInteger(mm) || mm < 1 || mm > 12) err.date = t('Tháng cần từ 1 đến 12.', 'The month must be between 1 and 12.');
    else if (!Number.isInteger(dd) || dd < 1 || dd > (kind === 'solar' ? daysIn(yy, mm) : 30)) err.date = kind === 'solar' ? t(`Tháng ${mm}/${yy} có ${daysIn(yy, mm)} ngày.`, `Month ${mm}/${yy} has ${daysIn(yy, mm)} days.`) : t('Ngày âm lịch cần từ 1 đến 30.', 'A lunar day is between 1 and 30.');
    if (!noTime && !/^\d{2}:\d{2}$/.test(time)) err.time = t('Nhập giờ sinh, hoặc chọn “Không rõ giờ sinh”.', 'Enter the birth time, or tick “Birth time unknown”.');
    if (!gender) err.gender = t('Chọn giới tính: Tử Vi và Bát Tự cần để tính chiều đại vận.', 'Choose a gender: Purple Star and BaZi need it for the direction of the 10-year periods.');
    if (!place) err.place = t('Chọn nơi sinh từ danh sách gợi ý.', 'Choose the birthplace from the suggestions.');
    const off = offset.trim() === '' ? undefined : Number(offset.replace(',', '.'));
    if (off !== undefined && (!Number.isFinite(off) || off < -12 || off > 14)) err.offset = t('Độ lệch UTC cần từ −12 đến +14 giờ.', 'The UTC offset must be between −12 and +14 hours.');
    setErrors(err);
    if (Object.keys(err).length || !place || !gender) return;
    const [hh, mi] = time.split(':').map(Number) as [number, number];
    onSubmit({
      date: kind === 'solar' ? { kind, y: yy, m: mm, d: dd } : { kind, y: yy, m: mm, d: dd, leap },
      time: noTime ? null : { h: hh, mi },
      gender, ...(name.trim() ? { name: name.trim() } : {}),
      place: { name: place.name, lat: place.lat, lon: place.lon, country: place.country, ...(place.zone ? { zone: place.zone } : {}) },
      options: {
        lunarCalendar: cal as 'auto', trueSolarTime: trueSolar, lateZiNextDay: lateZi,
        ...(region ? { vnRegion: region as 'north' | 'south' } : {}), ...(off !== undefined ? { utcOffsetMinutes: Math.round(off * 60) } : {}),
      },
    });
  }

  const listId = `${ids}-places`;
  return (
    <form className="form-wrap" onSubmit={submit} noValidate>
      <header className="form-hero">
        <div className="hero-text">
          <h1>{t('Lập lá số', 'Draw your chart')}</h1>
          <p className="intro">{t('Một lần nhập cho cả năm hệ thống. Mọi phép tính chạy ngay trên trình duyệt của bạn.', 'One form for all five systems. Every calculation runs right in your browser.')}</p>
        </div>
        <ul className="sys-pills" aria-label={t('Năm hệ thống', 'Five systems')}>
          {RING_ORDER.map((s) => <li key={s}><span className="dot" aria-hidden="true" />{SYSTEM_META[s].label}</li>)}
        </ul>
        <div className="hero-drum" aria-hidden="true"><DrumMark detail="full" /></div>
      </header>

      {/* What each system is, in one line: open beside the form on wide screens, folded on phones. */}
      <details className="sys-intro" open={typeof matchMedia === 'function' && matchMedia('(min-width: 981px)').matches}>
        <summary>{t('Năm hệ thống này là gì?', 'What are these five systems?')}</summary>
        <dl>{RING_ORDER.map((sys) => <div key={sys}><dt><span className="dot" aria-hidden="true" />{SYSTEM_META[sys].label}</dt><dd>{SYSTEM_ABOUT[sys]}</dd></div>)}</dl>
      </details>

      <div className="field">
        <label htmlFor={`${ids}-name`}>{t('Họ tên khai sinh', 'Full birth name')} <span className="hint">{t('(không bắt buộc)', '(optional)')}</span></label>
        <input id={`${ids}-name`} type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={200} />
        <span className="hint">{t('Chỉ dùng cho thần số học.', 'Used for numerology only.')}</span>
      </div>

      <fieldset>
        <legend className="field-label">{t('Ngày sinh', 'Birth date')}</legend>
        <div className="seg" role="radiogroup" aria-label={t('Loại lịch', 'Calendar')} style={{ margin: '6px 0 10px' }}>
          <label><input type="radio" name="kind" checked={kind === 'solar'} onChange={() => setKind('solar')} />{t('Dương lịch', 'Solar')}</label>
          <label><input type="radio" name="kind" checked={kind === 'lunar'} onChange={() => setKind('lunar')} />{t('Âm lịch', 'Lunar')}</label>
        </div>
        <div className="row">
          <div className="field"><label htmlFor={`${ids}-d`}>{t('Ngày', 'Day')}</label><input id={`${ids}-d`} type="number" inputMode="numeric" min={1} max={31} value={d} onChange={(e) => setD(e.target.value)} aria-invalid={!!errors.date} /></div>
          <div className="field"><label htmlFor={`${ids}-m`}>{t('Tháng', 'Month')}</label><input id={`${ids}-m`} type="number" inputMode="numeric" min={1} max={12} value={m} onChange={(e) => setM(e.target.value)} aria-invalid={!!errors.date} /></div>
          <div className="field"><label htmlFor={`${ids}-y`}>{t('Năm', 'Year')}</label><input id={`${ids}-y`} type="number" inputMode="numeric" min={1800} max={2300} placeholder={String(today.getFullYear() - 30)} value={y} onChange={(e) => setY(e.target.value)} aria-invalid={!!errors.date} /></div>
        </div>
        {kind === 'lunar' && <label className="check"><input type="checkbox" checked={leap} onChange={(e) => setLeap(e.target.checked)} />{t('Tháng nhuận', 'Leap month')}</label>}
        {errors.date && <p className="err" role="alert">{errors.date}</p>}
      </fieldset>

      <div className="row2 time-gender">
        <div className="field">
          <label htmlFor={`${ids}-t`}>{t('Giờ sinh', 'Birth time')}</label>
          <input id={`${ids}-t`} type="time" value={time} disabled={noTime} onChange={(e) => setTime(e.target.value)} aria-invalid={!!errors.time} />
          <label className="check"><input type="checkbox" checked={noTime} onChange={(e) => setNoTime(e.target.checked)} />{t('Không rõ giờ sinh', 'Birth time unknown')}</label>
          {errors.time && <p className="err" role="alert">{errors.time}</p>}
        </div>
        <fieldset className="field">
          <legend className="field-label">{t('Giới tính', 'Gender')}</legend>
          <div className="seg"><label><input type="radio" name="gender" checked={gender === 'female'} onChange={() => setGender('female')} />{t('Nữ', 'Female')}</label><label><input type="radio" name="gender" checked={gender === 'male'} onChange={() => setGender('male')} />{t('Nam', 'Male')}</label></div>
          {errors.gender && <p className="err" role="alert">{errors.gender}</p>}
        </fieldset>
      </div>

      <div className="field combo">
        <label htmlFor={`${ids}-place`}>{t('Nơi sinh', 'Birthplace')}</label>
        <input id={`${ids}-place`} type="text" role="combobox" aria-expanded={open && hits.length > 0} aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined} aria-invalid={!!errors.place} autoComplete="off"
          placeholder={t('Ví dụ: Hà Nội, Sài Gòn, Huế, Paris', 'For example: Hanoi, Saigon, Hue, Paris')} value={query}
          onChange={(e) => { setQuery(e.target.value); setPlace(null); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (!hits.length) return;
            if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % hits.length); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + hits.length) % hits.length); }
            if (e.key === 'Enter' && open && active >= 0) { e.preventDefault(); choose(hits[active]!); }
            if (e.key === 'Escape') setOpen(false);
          }} />
        {open && hits.length > 0 && (
          <ul id={listId} role="listbox" aria-label={t('Gợi ý nơi sinh', 'Birthplace suggestions')}>
            {hits.map((p, i) => <li key={`${p.name}-${p.lat}-${i}`} id={`${listId}-${i}`} role="option" aria-selected={i === active} onMouseDown={(e) => { e.preventDefault(); choose(p); }}>{p.name}<small>{p.label}</small></li>)}
          </ul>
        )}
        <span className="hint">{place ? `${place.lat.toFixed(3)}°, ${place.lon.toFixed(3)}°${place.zone ? ` · ${place.zone}` : ''}` : t('Gõ ít nhất 2 chữ, có dấu hoặc không dấu. Có cả tên tỉnh cũ trước 2025.', 'Type at least 2 letters, with or without accents. Former province names (before 2025) work too.')}</span>
        {errors.place && <p className="err" role="alert">{errors.place}</p>}
      </div>

      <details className="advanced">
        <summary>{t('Tuỳ chọn nâng cao', 'Advanced options')}</summary>
        <div className="row2">
          <div className="field"><label htmlFor={`${ids}-region`}>{t('Miền (1954–1975)', 'Region (1954–1975)')}</label><select id={`${ids}-region`} value={region} onChange={(e) => setRegion(e.target.value)}><option value="">{t('Tự xác định theo vĩ độ', 'From the latitude')}</option><option value="north">{t('Miền Bắc', 'North')}</option><option value="south">{t('Miền Nam', 'South')}</option></select></div>
          <div className="field"><label htmlFor={`${ids}-cal`}>{t('Âm lịch', 'Lunar calendar')}</label><select id={`${ids}-cal`} value={cal} onChange={(e) => setCal(e.target.value as typeof cal)}><option value="auto">{t('Tự động theo nơi và năm sinh', 'From the birthplace and year')}</option><option value="vn-utc7">{t('Việt Nam (UTC+7)', 'Vietnam (UTC+7)')}</option><option value="vn-utc8">{t('Việt Nam trước 1968 (UTC+8)', 'Vietnam before 1968 (UTC+8)')}</option><option value="cn">{t('Trung Quốc (UTC+8)', 'China (UTC+8)')}</option></select></div>
        </div>
        <div className="field"><label htmlFor={`${ids}-off`}>{t('Độ lệch UTC (giờ)', 'UTC offset (hours)')} <span className="hint">{t('để trống nếu không chắc', 'leave empty if unsure')}</span></label><input id={`${ids}-off`} type="text" inputMode="decimal" placeholder={t('ví dụ 7 hoặc 8', 'e.g. 7 or 8')} value={offset} onChange={(e) => setOffset(e.target.value)} aria-invalid={!!errors.offset} />{errors.offset && <p className="err" role="alert">{errors.offset}</p>}</div>
        <div className="field"><label className="check"><input type="checkbox" checked={trueSolar} onChange={(e) => setTrueSolar(e.target.checked)} />{t('Dùng giờ mặt trời thật cho Bát Tự và Tử Vi', 'Use true solar time for BaZi and Purple Star')}</label><span className="hint">{t('Giờ địa phương + hiệu chỉnh kinh độ + phương trình thời gian. Các trường phái khác nhau; mặc định tắt.', 'Local time + longitude correction + equation of time. Schools differ; off by default.')}</span></div>
        <div className="field"><label className="check"><input type="checkbox" checked={lateZi} onChange={(e) => setLateZi(e.target.checked)} />{t('Giờ 23:00–23:59 tính sang ngày hôm sau', 'Count 23:00–23:59 as the next day')}</label><span className="hint">{t('Cách phổ biến ở Việt Nam (giờ Tý đầu ngày).', 'The common Vietnamese practice (the Rat hour opens the day).')}</span></div>
      </details>

      <button type="submit" className="btn primary" style={{ minHeight: 46, padding: '0 24px', fontSize: 16 }}>{t('Lập lá số', 'Draw the chart')}</button>
      <p className="privacy">{t('Ngày giờ sinh và họ tên không rời khỏi máy của bạn: không gửi lên máy chủ, không lưu ở máy chủ. NurtuRealm chỉ nhớ lần nhập gần nhất trên trình duyệt này.', 'Your birth details and name never leave your device: nothing is sent to or kept on a server. NurtuRealm only remembers the last entry in this browser.')} <button type="button" className="linklike" onClick={onClear}>{t('Xoá dữ liệu của tôi', 'Delete my data')}</button></p>
    </form>
  );
}
