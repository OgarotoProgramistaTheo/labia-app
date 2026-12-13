import { useEffect } from 'react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { PaginaSimples } from '@/components/ui/PaginaSimples';
import { useTituloDaPagina } from '@/hooks/useTituloDaPagina';
import { rotas } from '@/routes/paths';

export function NaoEncontradaPage() {
  useTituloDaPagina('Página não encontrada');
  // O servidor devolve 200 pra qualquer endereço (o React decide a tela): avisa o buscador pra não guardar esta.
  useEffect(() => {
    const robo = document.querySelector('meta[name="robots"]');
    const antes = robo?.getAttribute('content') ?? null;
    robo?.setAttribute('content', 'noindex');
    return () => {
      if (antes !== null) robo?.setAttribute('content', antes);
    };
  }, []);
  return (
    <PaginaSimples
      titulo="Essa página não existe"
      texto="O Papo procurou em todo canto e não achou. Pode ser que o endereço esteja errado."
    >
      <ButtonLink to={rotas.inicio}>Voltar pro início</ButtonLink>
    </PaginaSimples>
  );
}
