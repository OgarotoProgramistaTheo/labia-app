import { useParams } from 'react-router';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { PaginaSimples } from '@/components/ui/PaginaSimples';
import { JogarLicao } from '@/features/licao/JogarLicao';
import { useTituloDaPagina } from '@/hooks/useTituloDaPagina';
import { rotas } from '@/routes/paths';
import { id as uuid } from '@/schemas/comum';

export function LicaoPage() {
  useTituloDaPagina('Lição');
  const { id = '' } = useParams();
  if (!uuid.safeParse(id).success) {
    return (
      <PaginaSimples titulo="Essa lição não existe" texto="Confere o endereço ou volta pro início.">
        <ButtonLink to={rotas.inicio}>Voltar pro início</ButtonLink>
      </PaginaSimples>
    );
  }
  // key: trocar de lição começa do zero.
  return <JogarLicao key={id} id={id} />;
}
