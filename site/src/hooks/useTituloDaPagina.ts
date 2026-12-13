import { useEffect } from 'react';
import { site } from '@/config/site';

/** Título da aba. Sem argumento, usa o título padrão do site (o mesmo do index.html). */
export function useTituloDaPagina(titulo?: string): void {
  useEffect(() => {
    document.title = titulo ? `${titulo} | ${site.nome}` : site.tituloPadrao;
  }, [titulo]);
}
