/**
 * Exemplo de treino com cliente de IA. A conversa vai aparecendo quando a tela chega
 * (classe `rodando`, posta pela Landing). É texto fixo: não chama IA nenhuma.
 */
export function TreinoDemo() {
  return (
    <div className="app demo" id="treino">
      <div className="treino-cab">
        <svg viewBox="40 0 220 230" aria-hidden="true">
          <use href="#papo-rosto" />
        </svg>
        <div>
          <strong>Treino de Lábia</strong>
          <span className="pill">Objeção de preço</span>
        </div>
      </div>
      <div className="conversa">
        <span className="quem">Cliente (IA)</span>
        <p className="balao cliente">Curti o site, mas R$ 900 tá caro pra mim.</p>
        <span className="quem voce d1">Você</span>
        <p className="balao voce d1">Entendo. E hoje, quantos clientes chegam pelo seu Instagram por mês?</p>
        <span className="quem d2">Cliente (IA)</span>
        <p className="balao cliente d2">Uns 5, por aí.</p>
        <span className="quem voce d3">Você</span>
        <p className="balao voce d3">Então se o site trouxer só mais 2 por mês, ele se paga rapidinho.</p>
        <div className="resultado d4">
          <div className="resultado-linha">
            <span>Sua nota</span>
            <strong>8,5</strong>
          </div>
          <div className="barra" aria-hidden="true">
            <i></i>
          </div>
          <p>Mandou bem. Só faltou perguntar quando ele pretende decidir.</p>
        </div>
      </div>
    </div>
  );
}
