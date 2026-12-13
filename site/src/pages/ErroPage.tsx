import { useEffect } from 'react';
import { useRouteError } from 'react-router';
import { PapoSprite } from '@/components/brand/PapoSprite';
import { PaginaSimples } from '@/components/ui/PaginaSimples';
import { useTituloDaPagina } from '@/hooks/useTituloDaPagina';
import { reportarErro } from '@/services/logger';

/**
 * Aparece quando algo quebra numa rota. Não mostra detalhe técnico para quem está usando
 * (o detalhe vai para o registro de erros). O link recarrega a página de propósito,
 * para sair de qualquer estado quebrado.
 */
export function ErroPage() {
  const erro = useRouteError();
  useTituloDaPagina('Deu ruim');

  useEffect(() => {
    reportarErro(erro, 'erro de rota');
  }, [erro]);

  return (
    <main>
      <PapoSprite />
      <PaginaSimples
        titulo="Opa, deu ruim aqui"
        texto="Alguma coisa não carregou direito. Tenta de novo daqui a pouquinho."
      >
        <a className="btn btn-primario" href="/">
          Recarregar o início
        </a>
      </PaginaSimples>
    </main>
  );
}
