import { createBrowserRouter, type RouteObject } from 'react-router';
import { AreaLogada } from '@/layouts/AreaLogada';
import { MarketingLayout } from '@/layouts/MarketingLayout';
import { RootLayout } from '@/layouts/RootLayout';
import { ErroPage } from '@/pages/ErroPage';
import { InicioPage } from '@/pages/InicioPage';
import { rotas } from './paths';

/**
 * Mapa das rotas.
 *  - A página inicial vem no pacote principal: é a primeira coisa que quase todo mundo abre.
 *  - O resto carrega sob demanda (`lazy`), cada página no seu próprio arquivo JS.
 *  - Área logada e admin vão entrar aqui com um layout próprio e uma checagem de sessão
 *    (ver ARCHITECTURE.md, Rotas). A checagem no navegador só esconde a tela: quem decide
 *    o que cada pessoa pode ver e fazer é sempre o servidor.
 */
export const definicaoDasRotas: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <ErroPage />,
    children: [
      // Telas do app: tela cheia, sem cabeçalho e rodapé do site, só com login.
      {
        element: <AreaLogada />,
        children: [
          // Telas com o menu do lado (no celular, embaixo). A lição fica de fora: tela cheia.
          {
            lazy: async () => ({ Component: (await import('@/layouts/Casca')).Casca }),
            children: [
              {
                path: rotas.trilhas,
                lazy: async () => ({ Component: (await import('@/pages/TrilhasPages')).TrilhasPage }),
              },
              {
                path: rotas.trilha,
                lazy: async () => ({ Component: (await import('@/pages/TrilhasPages')).MapaPage }),
              },
              {
                path: rotas.praticar,
                lazy: async () => ({ Component: (await import('@/features/praticar/Praticar')).Praticar }),
              },
              {
                path: rotas.planos,
                lazy: async () => ({ Component: (await import('@/features/planos/Planos')).Planos }),
              },
              {
                path: rotas.ranking,
                lazy: async () => ({ Component: (await import('@/features/ranking/Ranking')).Ranking }),
              },
              {
                path: rotas.loja,
                lazy: async () => ({ Component: (await import('@/features/loja/Loja')).Loja }),
              },
              {
                path: rotas.perfil,
                lazy: async () => ({ Component: (await import('@/features/perfil/Perfil')).Perfil }),
              },
            ],
          },
          {
            path: rotas.licao,
            lazy: async () => ({ Component: (await import('@/pages/LicaoPage')).LicaoPage }),
          },
        ],
      },
      {
        element: <MarketingLayout />,
        children: [
          { index: true, element: <InicioPage /> },
          {
            path: rotas.aprender,
            lazy: async () => ({ Component: (await import('@/features/aprender/Aprender')).AprenderInicio }),
          },
          {
            path: rotas.aprenderTrilha,
            lazy: async () => {
              const [p, d] = await Promise.all([
                import('@/features/aprender/Aprender'),
                import('@/features/aprender/dados'),
              ]);
              return { Component: p.AprenderTrilha, loader: d.carregarTrilha };
            },
          },
          {
            path: rotas.aprenderUnidade,
            lazy: async () => {
              const [p, d] = await Promise.all([
                import('@/features/aprender/Aprender'),
                import('@/features/aprender/dados'),
              ]);
              return { Component: p.AprenderUnidade, loader: d.carregarUnidade };
            },
          },
          {
            path: rotas.convite,
            lazy: async () => ({ Component: (await import('@/pages/ConvitePage')).ConvitePage }),
          },
          {
            path: rotas.entrar,
            lazy: async () => ({ Component: (await import('@/pages/EntrarPage')).EntrarPage }),
          },
          {
            path: rotas.cadastro,
            lazy: async () => ({ Component: (await import('@/pages/CadastroPage')).CadastroPage }),
          },
          {
            path: rotas.termos,
            lazy: async () => ({ Component: (await import('@/pages/DocumentosLegaisPages')).TermosPage }),
          },
          {
            path: rotas.privacidade,
            lazy: async () => ({
              Component: (await import('@/pages/DocumentosLegaisPages')).PrivacidadePage,
            }),
          },
          {
            path: rotas.cookies,
            lazy: async () => ({ Component: (await import('@/pages/DocumentosLegaisPages')).CookiesPage }),
          },
          {
            path: '*',
            lazy: async () => ({ Component: (await import('@/pages/NaoEncontradaPage')).NaoEncontradaPage }),
          },
        ],
      },
    ],
  },
];

export const criarRoteador = () => createBrowserRouter(definicaoDasRotas);
