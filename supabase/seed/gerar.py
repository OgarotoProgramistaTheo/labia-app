"""Gera o SQL que importa as lições de conteudo/*.json no Supabase, um arquivo por trilha.

Uso: python supabase/seed/gerar.py  (da pasta LábIA). Sai em supabase/seed/<trilha>.sql.
- Seções renumeradas em sequência (Vendas e Cibersegurança pulam um número nos arquivos).
- Opções embaralhadas com semente fixa: rodar de novo gera o mesmo SQL.
- Gabarito e explicação vão pra privado.gabaritos. No treino com IA, a ficha do personagem
  e os critérios também ficam lá, pra o aluno não ler pelo navegador.
"""
import glob, json, os, random, re, uuid

RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
SAIDA = os.path.dirname(__file__)
# slug, nome, resumo e categoria iguais à vitrine do site (site/src/features/landing/conteudo.ts)
TRILHAS = [
    ('vendas', 'Vendas', 'Do primeiro papo até o sim do cliente, sem parecer chato.', 'vender'),
    ('prospeccao', 'Prospecção', 'Onde achar cliente e o que mandar na primeira mensagem.', 'vender'),
    ('vibe-coding', 'Vibe coding', 'Cria site e app pedindo pra IA, sem saber programar.', 'criar'),
    ('inteligencia-artificial', 'Inteligência artificial', 'Prompt que funciona e IA no seu dia a dia.', 'criar'),
    ('automacao-agentes-ia', 'Automação e agentes', 'Atendente de IA no WhatsApp e tarefa que roda sozinha.', 'criar'),
    ('video-e-conteudo-com-ia', 'Vídeo e conteúdo com IA', 'Roteiro, edição e vídeo que prende do começo ao fim.', 'criar'),
    ('ciberseguranca', 'Cibersegurança', 'Protege você, o que você cria e o seu cliente.', 'proteger'),
]
NS = uuid.UUID('6f1c2a7e-0d4b-4c7a-9a51-1a3b5c7d9e00')


def q(v):
    """Literal SQL: texto entre aspas simples, com aspas duplicadas."""
    if isinstance(v, (dict, list)):
        return q(json.dumps(v, ensure_ascii=False)) + '::jsonb'
    if isinstance(v, bool):
        return 'true' if v else 'false'
    if isinstance(v, int):
        return str(v)
    return "'" + str(v).replace("'", "''") + "'"


def embaralha(itens, chave, evitar=None):
    r = random.Random(chave)
    for _ in range(20):
        novo = itens[:]
        r.shuffle(novo)
        if novo != evitar:
            return novo
    return novo


def exercicio(ex, chave):
    t = ex['tipo']
    if t == 'multipla_escolha':
        assert ex['resposta'] in {o['id'] for o in ex['opcoes']}, chave
        return {'opcoes': embaralha(ex['opcoes'], chave)}, ex['resposta']
    if t == 'ordenar':
        ids = [i['id'] for i in ex['itens']]
        assert sorted(ids) == sorted(ex['resposta']), chave
        certo = [next(i for i in ex['itens'] if i['id'] == k) for k in ex['resposta']]
        return {'itens': embaralha(ex['itens'], chave, evitar=certo)}, ex['resposta']
    if t == 'completar':
        assert ex['resposta'] in ex['opcoes'], chave
        return {'opcoes': embaralha(ex['opcoes'], chave)}, ex['resposta']
    if t == 'conversa_ia':
        return ({'abertura': ex['abertura'], 'objetivo': ex['objetivo']},
                {'personagem': ex['personagem'], 'criterios': ex['criterios']})
    raise ValueError(f'tipo desconhecido {t} em {chave}')


def gerar(ordem, slug, nome, resumo, categoria):
    arquivos = sorted(glob.glob(os.path.join(RAIZ, 'conteudo', f'{slug}-secao-*.json')),
                      key=lambda f: int(re.search(r'secao-(\d+)', f).group(1)))
    assert arquivos, slug
    tid = uuid.uuid5(NS, slug)
    sql = ['begin;', f'insert into public.trilhas (id, slug, nome, resumo, categoria, ordem, publicada) values '
           f'({q(str(tid))}, {q(slug)}, {q(nome)}, {q(resumo)}, {q(categoria)}, {ordem}, true);']
    conta = {'secoes': 0, 'licoes': 0, 'exercicios': 0}
    for si, arq in enumerate(arquivos, 1):
        d = json.load(open(arq, encoding='utf-8'))
        assert d['trilha'] == slug, arq
        sid = uuid.uuid5(tid, f's{si}')
        sql.append(f'insert into public.secoes (id, trilha_id, nome, ordem) values ({q(str(sid))}, {q(str(tid))}, {q(d["secao"]["nome"])}, {si});')
        conta['secoes'] += 1
        for ui, u in enumerate(d['unidades'], 1):
            uid = uuid.uuid5(sid, f'u{ui}')
            sql.append(f'insert into public.unidades (id, secao_id, nome, ordem) values ({q(str(uid))}, {q(str(sid))}, {q(u["nome"])}, {ui});')
            for li, l in enumerate(u['licoes'], 1):
                lid = uuid.uuid5(uid, f'l{li}')
                sql.append(f'insert into public.licoes (id, unidade_id, nome, tipo, minutos, ordem, cards) values '
                           f'({q(str(lid))}, {q(str(uid))}, {q(l["nome"])}, {q(l["tipo"])}, {int(l["minutos"])}, {li}, {q(l.get("cards", []))});')
                conta['licoes'] += 1
                for ei, ex in enumerate(l['exercicios'], 1):
                    eid = uuid.uuid5(lid, f'e{ei}')
                    conteudo, resposta = exercicio(ex, str(eid))
                    sql.append(f'insert into public.exercicios (id, licao_id, tipo, enunciado, conteudo, ordem) values '
                               f'({q(str(eid))}, {q(str(lid))}, {q(ex["tipo"])}, {q(ex["enunciado"])}, {q(conteudo)}, {ei});')
                    sql.append(f'insert into privado.gabaritos (exercicio_id, resposta, explicacao) values '
                               f'({q(str(eid))}, {q(json.dumps(resposta, ensure_ascii=False))}::jsonb, {q(ex.get("explicacao", ""))});')
                    conta['exercicios'] += 1
    sql.append('commit;')
    open(os.path.join(SAIDA, f'{slug}.sql'), 'w', encoding='utf-8').write('\n'.join(sql) + '\n')
    return conta


if __name__ == '__main__':
    for ordem, t in enumerate(TRILHAS, 1):
        c = gerar(ordem, *t)
        tam = os.path.getsize(os.path.join(SAIDA, f'{t[0]}.sql')) / 1e6
        print(t[0], c, f'{tam:.2f} MB')
