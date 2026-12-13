import { generatePath, Navigate, useParams, useSearchParams } from 'react-router';
import { ListaDeTrilhas, MapaDeTrilha, trilhaGuardada } from '@/features/trilha/Trilhas';
import { rotas } from '@/routes/paths';

export function TrilhasPage() {
  const [busca] = useSearchParams();
  const guardada = trilhaGuardada();
  // Já escolheu uma trilha: vai direto pra ela. ?todas mostra a lista mesmo assim.
  if (guardada && !busca.has('todas'))
    return <Navigate to={generatePath(rotas.trilha, { slug: guardada })} replace />;
  return <ListaDeTrilhas />;
}

export function MapaPage() {
  const { slug = '' } = useParams();
  return <MapaDeTrilha slug={slug} />;
}
