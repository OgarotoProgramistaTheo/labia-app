import { Navigate, useParams } from 'react-router';
import { guardarConvite } from '@/features/convite/convite';
import { rotas } from '@/routes/paths';

/** Link de convite (/c/<codigo>): guarda quem convidou e mostra a página inicial. */
export function ConvitePage() {
  guardarConvite(useParams().codigo);
  return <Navigate to={rotas.inicio} replace />;
}
