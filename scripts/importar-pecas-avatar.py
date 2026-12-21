#!/usr/bin/env python3
"""
Importa uma folha de peças gerada pela IA de imagem para o banco de peças dos avatares modulares (pedido 80).

Uso:
  python3 scripts/importar-pecas-avatar.py FOLHA.png --tipo cabelo-frente --sexo f --grade 3x3 \
      [--fundo auto|#RRGGBB] [--tolerancia 38] [--nomes a,b,c...] [--saida public/avatar-parts]

O que faz, para cada célula da grade:
  1. recorta a célula;
  2. tira o fundo liso (cor da borda, ou a informada) com tolerância e bordas suaves;
  3. corta as sobras transparentes;
  4. encaixa a peça na caixa do tipo (SLOTS de src/avatar/modular/anchors.ts), mantendo a proporção,
     centralizada no eixo do rosto (x = 256) e presa à âncora do tipo (topo, centro ou base);
  5. salva PNG 512×512 transparente em <saida>/<tipo>/<nome>.png e atualiza <saida>/manifesto.json.

A folha deve seguir o molde (docs/avatares-modulares/molde-limpo-512.png): peças na mesma escala do molde.
"""
import argparse, json, os, re
from PIL import Image, ImageFilter

CANVAS = 512
# caixas iguais às de anchors.ts (x, y, w, h) e onde a peça se prende
SLOTS = {
    'cabelo-tras': ((96, 40, 320, 360), 'topo'),
    'cabelo-frente': ((120, 40, 272, 200), 'topo'),
    'barba': ((160, 270, 192, 130), 'base'),
    'maquiagem': ((170, 200, 172, 130), 'centro'),
    'oculos': ((166, 200, 180, 64), 'centro'),
    'chapeu': ((96, 0, 320, 190), 'base'),
    'roupa': ((0, 330, 512, 182), 'base'),
    'fundo': ((0, 0, 512, 512), 'centro'),
    'moldura': ((0, 0, 512, 512), 'centro'),
}


def hex2rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def border_color(img):
    w, h = img.size
    px = [img.getpixel((x, y))[:3] for x in range(0, w, max(1, w // 20)) for y in (0, h - 1)]
    px += [img.getpixel((x, y))[:3] for y in range(0, h, max(1, h // 20)) for x in (0, w - 1)]
    px.sort()
    return px[len(px) // 2]


def remove_bg(cell, bg, tol):
    cell = cell.convert('RGBA')
    data = []
    for r, g, b, a in cell.getdata():
        d = max(abs(r - bg[0]), abs(g - bg[1]), abs(b - bg[2]))
        if d <= tol:
            data.append((r, g, b, 0))
        elif d <= tol * 1.6:  # borda suave
            data.append((r, g, b, int(255 * (d - tol) / (tol * 0.6))))
        else:
            data.append((r, g, b, a))
    cell.putdata(data)
    # tira halos de 1px
    alpha = cell.getchannel('A').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    cell.putalpha(alpha)
    return cell


def place(piece, tipo):
    (x, y, w, h), anchor = SLOTS[tipo]
    box = piece.getbbox()
    if not box:
        return None
    piece = piece.crop(box)
    s = min(w / piece.width, h / piece.height)
    piece = piece.resize((max(1, round(piece.width * s)), max(1, round(piece.height * s))), Image.LANCZOS)
    out = Image.new('RGBA', (CANVAS, CANVAS), (0, 0, 0, 0))
    px = 256 - piece.width // 2 if tipo not in ('fundo', 'moldura') else x + (w - piece.width) // 2
    py = y if anchor == 'topo' else (y + h - piece.height if anchor == 'base' else y + (h - piece.height) // 2)
    out.alpha_composite(piece, (px, py))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('folha')
    ap.add_argument('--tipo', required=True, choices=sorted(SLOTS))
    ap.add_argument('--sexo', required=True, choices=['m', 'u', 'f'])
    ap.add_argument('--grade', default='3x3')
    ap.add_argument('--fundo', default='auto')
    ap.add_argument('--tolerancia', type=int, default=38)
    ap.add_argument('--nomes', default='')
    ap.add_argument('--raridade', default='', help='só para roupa/chapéu/óculos/maquiagem/fundo/moldura')
    ap.add_argument('--saida', default='public/avatar-parts')
    a = ap.parse_args()
    cols, rows = map(int, a.grade.lower().split('x'))
    sheet = Image.open(a.folha).convert('RGBA')
    cw, ch = sheet.width // cols, sheet.height // rows
    nomes = [n.strip() for n in a.nomes.split(',') if n.strip()]
    os.makedirs(os.path.join(a.saida, a.tipo), exist_ok=True)
    man_path = os.path.join(a.saida, 'manifesto.json')
    man = json.load(open(man_path)) if os.path.exists(man_path) else []
    base = re.sub(r'[^a-z0-9]+', '-', os.path.splitext(os.path.basename(a.folha))[0].lower()).strip('-')
    n = 0
    for r in range(rows):
        for c in range(cols):
            cell = sheet.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
            bg = border_color(cell) if a.fundo == 'auto' else hex2rgb(a.fundo)
            out = place(remove_bg(cell, bg, a.tolerancia), a.tipo)
            if out is None:
                continue
            nome = nomes[n] if n < len(nomes) else f'{base}-{n + 1}'
            n += 1
            path = os.path.join(a.saida, a.tipo, f'{nome}.png')
            out.save(path)
            man = [m for m in man if not (m['tipo'] == a.tipo and m['id'] == nome)]
            man.append({'id': nome, 'tipo': a.tipo, 'sexo': a.sexo, 'arquivo': f'{a.tipo}/{nome}.png', **({'raridade': a.raridade} if a.raridade else {})})
            print('ok', path)
    json.dump(sorted(man, key=lambda m: (m['tipo'], m['id'])), open(man_path, 'w'), indent=1, ensure_ascii=False)
    print(f'{n} peças importadas em {a.saida}/{a.tipo}')


if __name__ == '__main__':
    main()
