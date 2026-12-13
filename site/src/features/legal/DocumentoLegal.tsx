import { Link } from 'react-router';
import { dadosDaEmpresaPendentes } from '@/config/empresa';
import { useTituloDaPagina } from '@/hooks/useTituloDaPagina';
import { rotas } from '@/routes/paths';
import type { Documento } from './documentos';

const documentosLegais = [
  { endereco: rotas.termos, nome: 'Termos de Uso' },
  { endereco: rotas.privacidade, nome: 'Política de Privacidade' },
  { endereco: rotas.cookies, nome: 'Política de Cookies' },
];

/** Página de texto longo: resumo no topo, seções numeradas e links pros outros documentos. */
export function DocumentoLegal({ documento }: { documento: Documento }) {
  useTituloDaPagina(documento.tituloDaAba);
  return (
    <article className="legal">
      <div className="container legal-corpo">
        {dadosDaEmpresaPendentes && (
          <p className="legal-pendente" role="note">
            Documento em preparação: os dados da empresa ainda vão ser preenchidos.
          </p>
        )}
        <h1>{documento.titulo}</h1>
        <p className="legal-data">Última atualização: {documento.atualizadoEm}</p>

        <section className="legal-resumo" aria-labelledby="legal-resumo">
          <h2 id="legal-resumo">Em resumo</h2>
          <ul>
            {documento.resumo.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        {documento.secoes.map((secao) => (
          <section key={secao.titulo}>
            <h2>{secao.titulo}</h2>
            {secao.blocos.map((bloco, i) =>
              typeof bloco === 'string' ? (
                <p key={`${secao.titulo}-${String(i)}`}>{bloco}</p>
              ) : (
                <ul key={`${secao.titulo}-${String(i)}`}>
                  {bloco.lista.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ),
            )}
          </section>
        ))}

        <nav className="legal-outros" aria-label="Outros documentos">
          {documentosLegais
            .filter((d) => d.nome !== documento.titulo)
            .map((d) => (
              <Link key={d.endereco} to={d.endereco}>
                {d.nome}
              </Link>
            ))}
        </nav>
      </div>
    </article>
  );
}
