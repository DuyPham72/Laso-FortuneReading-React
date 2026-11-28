import sys, json, random, warnings
warnings.filterwarnings('ignore')
sys.path.insert(0, sys.argv[1])
from lasotuvi.App import lapDiaBan
from lasotuvi.DiaBan import diaBan
import lasotuvi.Sao as SaoMod
# lasotuvi keeps star objects as module singletons and never clears saoDacTinh, so a brightness
# from the previous chart leaks into the next one. Reset before every chart.
def reset():
    for v in vars(SaoMod).values():
        if isinstance(v, SaoMod.Sao): v.saoDacTinh = None
random.seed(20261128)
cases = []
for i in range(40):
    y, m, d = random.randint(1940, 2030), random.randint(1, 12), random.randint(1, 29)
    gio, gt = random.randint(1, 12), random.choice([1, -1])
    reset()
    db = lapDiaBan(diaBan, d, m, y, gio, gt, False, 7)
    palaces = []
    for c in db.thapNhiCung[1:]:
        palaces.append({
            'stars': sorted([(s['saoID'], s['saoDacTinh']) for s in c.cungSao]),
            'name': c.cungChu, 'body': c.cungThan, 'daiHan': c.cungDaiHan, 'tieuHan': c.cungTieuHan,
            'tuan': getattr(c, 'tuanTrung', False), 'triet': getattr(c, 'trietLo', False),
        })
    cases.append({'lunar': [y, m, d], 'gio': gio, 'gender': gt, 'menh': db.cungMenh, 'than': db.cungThan, 'palaces': palaces})
json.dump({'source': 'lasotuvi @ github.com/doanguyen/lasotuvi master (MIT), lapDiaBan(duongLich=False)', 'cases': cases}, open(sys.argv[2], 'w', encoding='utf8'), ensure_ascii=False)
print(len(cases), 'cases')
