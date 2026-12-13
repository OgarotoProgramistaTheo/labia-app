/** Tela de exemplo do app (decorativa): topo com fogo/moedas/vidas e o caminho da unidade. */
export function TelaDaLicao() {
  return (
    <div className="app" aria-hidden="true">
      <div className="app-topo">
        <span style={{ color: 'var(--amarelo)' }}>
          <svg>
            <use href="#i-fogo" />
          </svg>
          12
        </span>
        <span style={{ color: 'var(--amarelo)' }}>
          <svg>
            <use href="#i-moeda" />
          </svg>
          340
        </span>
        <span style={{ color: 'var(--vermelho)' }}>
          <svg>
            <use href="#i-coracao" />
          </svg>
          5
        </span>
      </div>
      <div className="unidade">
        <small>Vendas, seção 3</small>
        <strong>Quando o cliente diz "tá caro"</strong>
      </div>
      <div className="nos">
        <div className="no feito">
          <svg viewBox="0 0 24 24">
            <path d="M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7z" fill="currentColor" />
          </svg>
        </div>
        <div className="no atual">
          <svg viewBox="0 0 24 24">
            <path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2z" fill="currentColor" />
          </svg>
        </div>
        <div className="no bloq">
          <svg viewBox="0 0 24 24">
            <path
              d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3z"
              fill="currentColor"
            />
          </svg>
        </div>
        <div className="no bloq">
          <svg viewBox="0 0 24 24">
            <use href="#i-trofeu-liso" />
          </svg>
        </div>
      </div>
    </div>
  );
}
