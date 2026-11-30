# Dev-only. Cross-check NurtuRealm's Bát Tự (exported cases) against independent libraries:
#   tyme4py (6tail, new codebase), cnlunar (independent, table based), PyEphem (independent ephemeris).
# Convention under test (Tử Bình): year pillar flips at Lập Xuân and month pillar at each jie, at the absolute
# instant; day and hour pillars follow the local wall clock (UTC+7 here), 23:00 starts the next day.
import json, sys, datetime, math
from collections import Counter
import ephem, cnlunar
from tyme4py.solar import SolarTime
from tyme4py.eightchar import ChildLimit
from tyme4py.enums import Gender
from tyme4py.sixtycycle import HeavenStem, EarthBranch

STEMS = '甲乙丙丁戊己庚辛壬癸'; BRANCHES = '子丑寅卯辰巳午未申酉戌亥'
rows = json.load(open(sys.argv[1], encoding='utf-8'))

def walls(r):
    utc = datetime.datetime(1970, 1, 1) + datetime.timedelta(milliseconds=r['utc'])
    return utc, utc + datetime.timedelta(hours=8), utc + datetime.timedelta(hours=7)

def sun_lon(dt):  # apparent geocentric ecliptic longitude of date, degrees
    d = ephem.Date(dt); s = ephem.Sun(d)
    # s.ra/s.dec are apparent (nutation + aberration, epoch of date); Ecliptic(body) would use astrometric a_ra/a_dec.
    return math.degrees(ephem.Ecliptic(ephem.Equatorial(s.ra, s.dec, epoch=d), epoch=d).lon)

def ephem_year_month(utc):
    lon = sun_lon(utc)
    k = int(((lon - 315) % 360) // 30)              # 0 = Dần month
    y = utc.year - (1 if utc.month <= 2 and k >= 10 else 0)
    ys = (y - 4) % 10; yb = (y - 4) % 12
    ms = ((ys % 5) * 2 + 2 + k) % 10; mb = (2 + k) % 12
    return STEMS[ys] + BRANCHES[yb], STEMS[ms] + BRANCHES[mb]

def jie_instant(utc, forward):
    lon = sun_lon(utc)
    k = ((lon - 315) % 360) // 30
    target = (315 + 30 * (k + 1 if forward else k)) % 360
    f = lambda t: ((sun_lon(t) - target + 180) % 360) - 180
    lo, hi = (utc, utc + datetime.timedelta(days=32)) if forward else (utc - datetime.timedelta(days=32), utc)
    for _ in range(60):
        mid = lo + (hi - lo) / 2
        if f(mid) < 0: lo = mid
        else: hi = mid
    return lo + (hi - lo) / 2

def luck_from(minutes):
    y = minutes // 4320; minutes -= y * 4320
    m = minutes // 360; minutes -= m * 360
    return y, m, minutes // 12

cnClass = Counter(); cnYearClass = Counter(); bad = Counter(); notes = {k: [] for k in ['tyme', 'cnlunar', 'ephem', 'tymeLuck', 'ephemLuck', 'cnYear', 'stage', 'pairs']}
for r in rows:
    utc, bj, loc = walls(r)
    ours = [r['year'], r['month'], r['day'], r['hour']]
    tag = f"{r['tag']} {'-'.join(map(str, r['wall']))}"
    # tyme4py
    ecB = SolarTime.from_ymd_hms(bj.year, bj.month, bj.day, bj.hour, bj.minute, 0).get_lunar_hour().get_eight_char()
    ecL = SolarTime.from_ymd_hms(loc.year, loc.month, loc.day, loc.hour, loc.minute, 0).get_lunar_hour().get_eight_char()
    ty = [ecB.get_year().get_name(), ecB.get_month().get_name(), ecL.get_day().get_name(), ecL.get_hour().get_name()]
    if ty != ours: bad['tyme'] += 1; notes['tyme'].append(f'{tag}: ours {" ".join(ours)} | tyme {" ".join(ty)}')
    # cnlunar: month from the instant (Beijing wall), day/hour from local wall; year compared separately
    cB = cnlunar.Lunar(bj.replace(second=0, microsecond=0), godType='8char')
    cL = cnlunar.Lunar(loc.replace(second=0, microsecond=0), godType='8char')
    cn = [cB.month8Char, cL.day8Char, cL.twohour8Char]
    if cn != ours[1:]:
        bad['cnlunar'] += 1; notes['cnlunar'].append(f'{tag}: ours {" ".join(ours[1:])} | cnlunar {" ".join(cn)}')
        onlyMonth = cn[1:] == ours[2:]
        jl = (jie_instant(utc, True) + datetime.timedelta(hours=8)).date(); jp = (jie_instant(utc, False) + datetime.timedelta(hours=8)).date()
        cnClass[('month only' if onlyMonth else 'day/hour') + (', on a jie day (Beijing date)' if bj.date() in (jl, jp) else ', NOT on a jie day')] += 1
    if cB.year8Char != r['year']: cnYearClass['Jan–Feb' if bj.month <= 2 else 'other months'] += 1
    if cB.year8Char != r['year']: bad['cnYear'] += 1; notes['cnYear'].append(f'{tag}: ours {r["year"]} | cnlunar {cB.year8Char}')
    # Thập nhị trường sinh of the day master on each branch, and the pair relations tyme4py encodes
    STAGE_VI = dict(zip(['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养'], ['Trường sinh', 'Mộc dục', 'Quan đới', 'Lâm quan', 'Đế vượng', 'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng']))
    dm = HeavenStem.from_name(r['day'][0])
    st = [STAGE_VI[dm.get_terrain(EarthBranch.from_name(x[1])).get_name()] for x in ours]
    if st != r['stages']: bad['stage'] += 1; notes['stage'].append(f"{tag}: ours {r['stages']} | tyme {st}")
    keys = ['year', 'month', 'day', 'hour']; want = set()
    for i in range(4):
        for j in range(i + 1, 4):
            a, b = ours[i], ours[j]; pk = f'{keys[i]}+{keys[j]}'
            if HeavenStem.from_name(a[0]).get_combine().get_name() == b[0]: want.add(f'Thiên can ngũ hợp|{pk}')
            ea, eb = EarthBranch.from_name(a[1]), EarthBranch.from_name(b[1])
            if ea.get_combine().get_name() == b[1]: want.add(f'Lục hợp|{pk}')
            if ea.get_opposite().get_name() == b[1]: want.add(f'Lục xung|{pk}')
            if ea.get_harm().get_name() == b[1]: want.add(f'Lục hại|{pk}')
    got = {x for x in r['relations'] if x.split('|')[0] in ('Thiên can ngũ hợp', 'Lục hợp', 'Lục xung', 'Lục hại')}
    if got != want: bad['pairs'] += 1; notes['pairs'].append(f'{tag}: only ours {sorted(got - want)} only tyme {sorted(want - got)}')
    # PyEphem: year/month from the Sun's longitude at the instant
    ey = list(ephem_year_month(utc))
    if ey != ours[:2]: bad['ephem'] += 1; notes['ephem'].append(f'{tag}: ours {" ".join(ours[:2])} | ephem {" ".join(ey)}')
    # Đại vận: tyme4py child limit, and an ephem-derived start age (same 3 days = 1 year rule, minute based)
    L = r['luck']
    cl = ChildLimit(SolarTime.from_ymd_hms(bj.year, bj.month, bj.day, bj.hour, bj.minute, 0), Gender.MAN if r['gender'] == 'male' else Gender.WOMAN)
    tf = cl.is_forward(); first = cl.get_start_decade_fortune().get_sixty_cycle().get_name()
    if tf != L['forward'] or cl.get_year_count() != L['y'] or cl.get_month_count() != L['m'] or first != L['first'][0]:
        bad['tymeLuck'] += 1; notes['tymeLuck'].append(f"{tag} {r['gender']}: ours {L['y']}y{L['m']}m {L['first'][0]} {'thuận' if L['forward'] else 'nghịch'} | tyme {cl.get_year_count()}y{cl.get_month_count()}m {first} {'thuận' if tf else 'nghịch'}")
    j = jie_instant(utc, L['forward'])
    mins = int(abs((j - utc).total_seconds()) // 60)
    el = luck_from(mins)
    if list(el) != [L['y'], L['m'], L['d']]: bad['ephemLuck'] += 1; notes['ephemLuck'].append(f"{tag}: ours {L['y']}y{L['m']}m{L['d']}d | ephem {el[0]}y{el[1]}m{el[2]}d")

n = len(rows)
print(f'{n} cases (tags: {dict(Counter(r["tag"] for r in rows))})')
for k, label in [('tyme', 'tyme4py: 4 pillars'), ('cnlunar', 'cnlunar: month/day/hour'), ('cnYear', 'cnlunar: year (cnlunar flips at Tết)'), ('ephem', 'PyEphem: year/month from Sun longitude'), ('tymeLuck', 'tyme4py: đại vận direction, start years+months, first period'), ('ephemLuck', 'PyEphem: đại vận start y/m/d'), ('stage', 'tyme4py: thập nhị trường sinh (4 pillars)'), ('pairs', 'tyme4py: ngũ hợp, lục hợp, lục xung, lục hại')]:
    print(f'{label}: {n - bad[k]}/{n} match')
    for x in notes[k][:8]: print('   ', x)

print('cnlunar month/day/hour mismatches by kind:', dict(cnClass))
print('cnlunar year mismatches by month:', dict(cnYearClass))

# Transformed elements of the combinations: NurtuRealm's tables vs tyme4py.
EL_VI = {'木': 'Mộc', '火': 'Hỏa', '土': 'Thổ', '金': 'Kim', '水': 'Thủy'}
laso_branch = {'子丑': 'Thổ', '寅亥': 'Mộc', '卯戌': 'Hỏa', '辰酉': 'Kim', '巳申': 'Thủy', '午未': 'Thổ'}
laso_stem = {'甲己': 'Thổ', '乙庚': 'Kim', '丙辛': 'Thủy', '丁壬': 'Mộc', '戊癸': 'Hỏa'}
el_bad = [k for k, v in laso_branch.items() if EL_VI[EarthBranch.from_name(k[0]).combine(EarthBranch.from_name(k[1])).get_name()] != v]
el_bad += [k for k, v in laso_stem.items() if EL_VI[HeavenStem.from_name(k[0]).combine(HeavenStem.from_name(k[1])).get_name()] != v]
print('tyme4py: transformed elements of lục hợp (6) and ngũ hợp (5):', 'all match' if not el_bad else f'differ {el_bad}')
