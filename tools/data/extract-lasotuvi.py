"""Extract star metadata and brightness tables from lasotuvi (MIT, (c) 2016 doanguyen) WITHOUT executing it.
Usage: python -I extract-lasotuvi.py <lasotuvi/lasotuvi dir> <out dir>"""
import ast, json, sys, pathlib
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])

stars = {}
for node in ast.parse((src / 'Sao.py').read_text(encoding='utf8')).body:
    if isinstance(node, ast.Assign) and isinstance(node.value, ast.Call) and getattr(node.value.func, 'id', '') == 'Sao':
        args = [ast.literal_eval(a) for a in node.value.args]
        kw = {k.arg: ast.literal_eval(k.value) for k in node.value.keywords}
        names = ['saoID', 'saoTen', 'saoNguHanh', 'saoLoai', 'saoPhuongVi', 'saoAmDuong', 'vongTrangSinh']
        d = dict(zip(names, args)); d.update(kw)
        stars[node.targets[0].id] = {'id': d['saoID'], 'name': d['saoTen'], 'element': d['saoNguHanh'], 'kind': d.get('saoLoai', 2), 'group': d.get('saoPhuongVi', '')}

bright = None
for node in ast.walk(ast.parse((src / 'DiaBan.py').read_text(encoding='utf8'))):
    if isinstance(node, ast.Assign) and getattr(node.targets[0], 'id', '') == 'maTranDacTinh':
        bright = {str(k): v for k, v in ast.literal_eval(node.value).items()}

(out / 'stars.json').write_text(json.dumps({'source': 'lasotuvi (MIT, (c) 2016 doanguyen) — Sao.py', 'stars': stars}, ensure_ascii=False, indent=1), encoding='utf8')
(out / 'brightness.json').write_text(json.dumps({'source': 'lasotuvi (MIT, (c) 2016 doanguyen) — DiaBan.py maTranDacTinh; index 1–12 = Tý…Hợi; M miếu, V vượng, Đ đắc, B bình, H hãm', 'table': bright}, ensure_ascii=False, indent=1), encoding='utf8')
print(len(stars), 'stars;', len(bright), 'brightness rows')
