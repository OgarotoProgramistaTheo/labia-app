import { useState } from 'react';
import { mensagem } from '@/features/licao/mensagem';
import { useCarregar } from '@/hooks/useCarregar';
import { buscarMeuConvite, linkDoConvite } from './convite';
import { gerarImagemDaOfensiva, type Formato } from './imagemDaOfensiva';

// Firefox do PC não tem canShare: aí cai no plano B (baixar a imagem, copiar o link).
const podeCompartilhar = (dados: ShareData) =>
  typeof navigator.canShare === 'function' && navigator.canShare(dados);

const TEXTO = 'Tô aprendendo a vender e a criar com IA na Lábia. Vem comigo:';

/**
 * Postar a ofensiva (Stories, Status, feed) e mandar o link de convite.
 * No celular abre a janela de compartilhar do próprio aparelho, com a imagem pronta.
 * No PC, onde não dá pra mandar arquivo, a imagem é baixada.
 */
export function Compartilhar({ dias, contagem = false }: { dias: number; contagem?: boolean }) {
  const { dados } = useCarregar(buscarMeuConvite, 'meu-convite');
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  if (!dados) return null;
  const link = linkDoConvite(dados.codigo);

  async function postar(formato: Formato) {
    setOcupado(true);
    setAviso(null);
    try {
      const imagem = await gerarImagemDaOfensiva(dias, link, formato);
      const arquivo = new File([imagem], `labia-ofensiva-${String(dias)}.png`, { type: 'image/png' });
      if (podeCompartilhar({ files: [arquivo] })) {
        await navigator.share({ files: [arquivo], text: `${TEXTO} ${link}` });
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(arquivo);
        a.download = arquivo.name;
        a.click();
        URL.revokeObjectURL(a.href);
        setAviso('Imagem baixada. É só postar.');
      }
    } catch (e) {
      // Fechar a janela de compartilhar não é erro.
      if (!(e instanceof DOMException && e.name === 'AbortError')) setAviso(mensagem(e));
    } finally {
      setOcupado(false);
    }
  }

  async function mandarLink() {
    setAviso(null);
    try {
      if (podeCompartilhar({ url: link })) await navigator.share({ text: TEXTO, url: link });
      else {
        await navigator.clipboard.writeText(link);
        setAviso('Link copiado.');
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError'))
        setAviso('Não deu pra compartilhar. Copia o link aí de cima.');
    }
  }

  return (
    <div className="compartilhar">
      <div className="compartilhar-botoes">
        <button
          type="button"
          className="perfil-botao"
          disabled={ocupado}
          onClick={() => void postar('stories')}
        >
          Postar nos Stories ou Status
        </button>
        <button
          type="button"
          className="perfil-botao fraco"
          disabled={ocupado}
          onClick={() => void postar('feed')}
        >
          Postar no feed
        </button>
        <button type="button" className="perfil-botao fraco" onClick={() => void mandarLink()}>
          Mandar meu link
        </button>
      </div>
      <p className="perfil-dica">
        Seu link: <strong className="compartilhar-link">{link}</strong>
      </p>
      {contagem && (
        <p className="perfil-dica">
          {dados.entraram === 1 ? '1 pessoa entrou' : `${String(dados.entraram)} pessoas entraram`} pelo seu
          link. Cada uma que assinar um plano te dá 1 mês grátis do plano Lábia.
        </p>
      )}
      {contagem && dados.premio_ate && (
        <p className="perfil-aviso ok">
          Você tá com o plano Lábia grátis até {new Date(dados.premio_ate).toLocaleDateString('pt-BR')}.
        </p>
      )}
      {aviso && (
        <p className="perfil-aviso ok" role="status">
          {aviso}
        </p>
      )}
    </div>
  );
}
