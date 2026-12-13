"""Exporta o catálogo público (trilhas, seções, unidades, lições, cartões e perguntas, SEM gabarito)
pro arquivo que gera as páginas /aprender. Rodar de novo quando o conteúdo mudar:

    python -I site/config/exportar_catalogo.py

Lê a chave do .env.local da raiz e nunca imprime ela.
"""
import json
import pathlib
import re
import urllib.request

RAIZ = pathlib.Path(__file__).resolve().parents[2]
SAIDA = RAIZ / 'site' / 'src' / 'features' / 'aprender' / 'dados'


def slug(texto):
    import unicodedata
    t = unicodedata.normalize('NFKD', texto).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')

env = {}
for linha in (RAIZ / '.env.local').read_text(encoding='utf-8').splitlines():
    m = re.match(r'\s*([A-Z0-9_]+)\s*=\s*"?([^"\n]*)"?\s*$', linha)
    if m:
        env[m.group(1)] = m.group(2).strip()


def buscar(caminho):
    pedido = urllib.request.Request(
        f"{env['SUPABASE_URL']}/rest/v1/{caminho}",
        headers={'apikey': env['SUPABASE_SECRET_KEY'], 'Authorization': f"Bearer {env['SUPABASE_SECRET_KEY']}"},
    )
    with urllib.request.urlopen(pedido, timeout=60) as r:
        return json.load(r)


trilhas = buscar(
    'trilhas?publicada=eq.true&order=ordem'
    '&select=slug,nome,resumo,categoria,ordem,'
    'secoes(nome,ordem,unidades(nome,ordem,licoes(nome,ordem,minutos,cards,exercicios(tipo,enunciado,ordem))))'
)

for t in trilhas:
    t['secoes'].sort(key=lambda s: s['ordem'])
    for s in t['secoes']:
        s['unidades'].sort(key=lambda u: u['ordem'])
        for u in s['unidades']:
            u['licoes'].sort(key=lambda l: l['ordem'])
            for l in u['licoes']:
                ex = sorted(l.pop('exercicios'), key=lambda e: e['ordem'])
                # Só a pergunta. Opções e resposta certa ficam no app (é o jogo).
                l['perguntas'] = [e['enunciado'] for e in ex if e['tipo'] != 'conversa_ia' and e['enunciado']]
                l['cards'] = [c for c in (l.get('cards') or []) if isinstance(c, str)]

SAIDA.mkdir(parents=True, exist_ok=True)
indice = []
for t in trilhas:
    usados = set()
    for s in t['secoes']:
        for u in s['unidades']:
            base = slug(u['nome']) or 'unidade'
            u['slug'] = base if base not in usados else f"{base}-{s['ordem']}-{u['ordem']}"
            usados.add(u['slug'])
    # Um arquivo por trilha: a página só baixa a trilha que mostra.
    (SAIDA / f"{t['slug']}.json").write_text(json.dumps(t, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    indice.append({
        'slug': t['slug'], 'nome': t['nome'], 'resumo': t['resumo'], 'categoria': t['categoria'],
        'secoes': len(t['secoes']),
        'licoes': sum(len(u['licoes']) for s in t['secoes'] for u in s['unidades']),
        'unidades': [u['slug'] for s in t['secoes'] for u in s['unidades']],
    })
(SAIDA / 'indice.json').write_text(json.dumps(indice, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(f"{len(indice)} trilhas, {sum(i['licoes'] for i in indice)} lições, {sum(len(i['unidades']) for i in indice)} unidades")
