import { useEffect, useId, useState, type CSSProperties } from 'react';
import { searchPlaces, type Place } from '@laso/engines/time/places';
import { DrumMark } from '../charts/DrumMark';
import { RING_ORDER, SYSTEM_META, SYSTEM_ABOUT } from '../services/systems';
import type { BirthInput } from '@laso/engines/time';

interface Props { initial: BirthInput | null; onSubmit: (input: BirthInput) => void; onClear: () => void; /** True after NurtuRealm deleted the data on its own, 15 minutes after it was entered. */ expired?: boolean }

const today = new Date();
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

export function BirthForm({ initial, onSubmit, onClear, expired = false }: Props) {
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
    if (!Number.isInteger(yy) || yy < 1800 || yy > 2300) err.date = 'Năm sinh cần từ 1800 đến 2300.';
    else if (!Number.isInteger(mm) || mm < 1 || mm > 12) err.date = 'Tháng cần từ 1 đến 12.';
    else if (!Number.isInteger(dd) || dd < 1 || dd > (kind === 'solar' ? daysIn(yy, mm) : 30)) err.date = kind === 'solar' ? `Tháng ${mm}/${yy} có ${daysIn(yy, mm)} ngày.` : 'Ngày âm lịch cần từ 1 đến 30.';
    if (!noTime && !/^\d{2}:\d{2}$/.test(time)) err.time = 'Nhập giờ sinh, hoặc chọn “Không rõ giờ sinh”.';
    if (!gender) err.gender = 'Chọn giới tính: Tử Vi và Bát Tự cần để tính chiều đại vận.';
    if (!place) err.place = 'Chọn nơi sinh từ danh sách gợi ý.';
    const off = offset.trim() === '' ? undefined : Number(offset.replace(',', '.'));
    if (off !== undefined && (!Number.isFinite(off) || off < -12 || off > 14)) err.offset = 'Độ lệch UTC cần từ −12 đến +14 giờ.';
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
          <h1>Lập lá số</h1>
          {expired && <p className="callout" role="status">Đã quá 15 phút nên NurtuRealm đã tự xoá ngày giờ sinh và họ tên bạn nhập. Hãy nhập lại nếu muốn xem tiếp.</p>}
          <p className="intro">Một lần nhập cho cả năm hệ thống. Mọi phép tính chạy ngay trên trình duyệt của bạn.</p>
        </div>
        <ul className="sys-pills" aria-label="Năm hệ thống">
          {RING_ORDER.map((s) => <li key={s}><span className="dot" aria-hidden="true" />{SYSTEM_META[s].label}</li>)}
        </ul>
        <div className="hero-drum" aria-hidden="true"><DrumMark detail="full" /></div>
      </header>

      {/* What each system is, in one line: open beside the form on wide screens, folded on phones. */}
      <details className="sys-intro" open={typeof matchMedia === 'function' && matchMedia('(min-width: 981px)').matches}>
        <summary>Năm hệ thống này là gì?</summary>
        <dl>{RING_ORDER.map((sys) => <div key={sys}><dt><span className="dot" aria-hidden="true" />{SYSTEM_META[sys].label}</dt><dd>{SYSTEM_ABOUT[sys]}</dd></div>)}</dl>
      </details>

      <div className="field">
        <label htmlFor={`${ids}-name`}>Họ tên khai sinh <span className="hint">(không bắt buộc)</span></label>
        <input id={`${ids}-name`} type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={200} />
        <span className="hint">Chỉ dùng cho thần số học.</span>
      </div>

      <fieldset>
        <legend className="field-label">Ngày sinh</legend>
        <div className="seg" role="radiogroup" aria-label="Loại lịch" style={{ margin: '6px 0 10px' }}>
          <label><input type="radio" name="kind" checked={kind === 'solar'} onChange={() => setKind('solar')} />Dương lịch</label>
          <label><input type="radio" name="kind" checked={kind === 'lunar'} onChange={() => setKind('lunar')} />Âm lịch</label>
        </div>
        <div className="row">
          <div className="field"><label htmlFor={`${ids}-d`}>Ngày</label><input id={`${ids}-d`} type="number" inputMode="numeric" min={1} max={31} value={d} onChange={(e) => setD(e.target.value)} aria-invalid={!!errors.date} /></div>
          <div className="field"><label htmlFor={`${ids}-m`}>Tháng</label><input id={`${ids}-m`} type="number" inputMode="numeric" min={1} max={12} value={m} onChange={(e) => setM(e.target.value)} aria-invalid={!!errors.date} /></div>
          <div className="field"><label htmlFor={`${ids}-y`}>Năm</label><input id={`${ids}-y`} type="number" inputMode="numeric" min={1800} max={2300} placeholder={String(today.getFullYear() - 30)} value={y} onChange={(e) => setY(e.target.value)} aria-invalid={!!errors.date} /></div>
        </div>
        {kind === 'lunar' && <label className="check"><input type="checkbox" checked={leap} onChange={(e) => setLeap(e.target.checked)} />Tháng nhuận</label>}
        {errors.date && <p className="err" role="alert">{errors.date}</p>}
      </fieldset>

      <div className="row2 time-gender">
        <div className="field">
          <label htmlFor={`${ids}-t`}>Giờ sinh</label>
          <input id={`${ids}-t`} type="time" value={time} disabled={noTime} onChange={(e) => setTime(e.target.value)} aria-invalid={!!errors.time} />
          <label className="check"><input type="checkbox" checked={noTime} onChange={(e) => setNoTime(e.target.checked)} />Không rõ giờ sinh</label>
          {errors.time && <p className="err" role="alert">{errors.time}</p>}
        </div>
        <fieldset className="field">
          <legend className="field-label">Giới tính</legend>
          <div className="seg"><label><input type="radio" name="gender" checked={gender === 'female'} onChange={() => setGender('female')} />Nữ</label><label><input type="radio" name="gender" checked={gender === 'male'} onChange={() => setGender('male')} />Nam</label></div>
          {errors.gender && <p className="err" role="alert">{errors.gender}</p>}
        </fieldset>
      </div>

      <div className="field combo">
        <label htmlFor={`${ids}-place`}>Nơi sinh</label>
        <input id={`${ids}-place`} type="text" role="combobox" aria-expanded={open && hits.length > 0} aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined} aria-invalid={!!errors.place} autoComplete="off"
          placeholder="Ví dụ: Hà Nội, Sài Gòn, Huế, Paris" value={query}
          onChange={(e) => { setQuery(e.target.value); setPlace(null); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (!hits.length) return;
            if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % hits.length); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + hits.length) % hits.length); }
            if (e.key === 'Enter' && open && active >= 0) { e.preventDefault(); choose(hits[active]!); }
            if (e.key === 'Escape') setOpen(false);
          }} />
        {open && hits.length > 0 && (
          <ul id={listId} role="listbox" aria-label="Gợi ý nơi sinh">
            {hits.map((p, i) => <li key={`${p.name}-${p.lat}-${i}`} id={`${listId}-${i}`} role="option" aria-selected={i === active} onMouseDown={(e) => { e.preventDefault(); choose(p); }}>{p.name}<small>{p.label}</small></li>)}
          </ul>
        )}
        <span className="hint">{place ? `${place.lat.toFixed(3)}°, ${place.lon.toFixed(3)}°${place.zone ? ` · ${place.zone}` : ''}` : 'Gõ ít nhất 2 chữ, có dấu hoặc không dấu. Có cả tên tỉnh cũ trước 2025.'}</span>
        {errors.place && <p className="err" role="alert">{errors.place}</p>}
      </div>

      <details className="advanced">
        <summary>Tuỳ chọn nâng cao</summary>
        <div className="row2">
          <div className="field"><label htmlFor={`${ids}-region`}>Miền (1954–1975)</label><select id={`${ids}-region`} value={region} onChange={(e) => setRegion(e.target.value)}><option value="">Tự xác định theo vĩ độ</option><option value="north">Miền Bắc</option><option value="south">Miền Nam</option></select></div>
          <div className="field"><label htmlFor={`${ids}-cal`}>Âm lịch</label><select id={`${ids}-cal`} value={cal} onChange={(e) => setCal(e.target.value as typeof cal)}><option value="auto">Tự động theo nơi và năm sinh</option><option value="vn-utc7">Việt Nam (UTC+7)</option><option value="vn-utc8">Việt Nam trước 1968 (UTC+8)</option><option value="cn">Trung Quốc (UTC+8)</option></select></div>
        </div>
        <div className="field"><label htmlFor={`${ids}-off`}>Độ lệch UTC (giờ) <span className="hint">để trống nếu không chắc</span></label><input id={`${ids}-off`} type="text" inputMode="decimal" placeholder="ví dụ 7 hoặc 8" value={offset} onChange={(e) => setOffset(e.target.value)} aria-invalid={!!errors.offset} />{errors.offset && <p className="err" role="alert">{errors.offset}</p>}</div>
        <div className="field"><label className="check"><input type="checkbox" checked={trueSolar} onChange={(e) => setTrueSolar(e.target.checked)} />Dùng giờ mặt trời thật cho Bát Tự và Tử Vi</label><span className="hint">Giờ địa phương + hiệu chỉnh kinh độ + phương trình thời gian. Các trường phái khác nhau; mặc định tắt.</span></div>
        <div className="field"><label className="check"><input type="checkbox" checked={lateZi} onChange={(e) => setLateZi(e.target.checked)} />Giờ 23:00–23:59 tính sang ngày hôm sau</label><span className="hint">Cách phổ biến ở Việt Nam (giờ Tý đầu ngày).</span></div>
      </details>

      <button type="submit" className="btn primary" style={{ minHeight: 46, padding: '0 24px', fontSize: 16 }}>Lập lá số</button>
      <p className="privacy">Ngày giờ sinh và họ tên không rời khỏi máy của bạn: không gửi lên máy chủ, không lưu ở máy chủ. NurtuRealm chỉ giữ lần nhập gần nhất trên trình duyệt này trong 15 phút, sau đó tự xoá, kể cả khi bạn không bấm xoá. <button type="button" className="linklike" onClick={onClear}>Xoá dữ liệu của tôi</button></p>
    </form>
  );
}
