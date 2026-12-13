import { nomeDaCategoria, trilhas } from '../../conteudo';
import { IconeTrilha } from '../IconeTrilha';

/** As 7 trilhas. Os cards entram em cascata (--i = posição). */
export function TrilhasGrid() {
  return (
    <ul className="trilhas" aria-label="As 7 trilhas">
      {trilhas.map((trilha, i) => (
        <li className="trilha-card revela" style={{ '--i': i }} key={trilha.nome}>
          <span className={`tile ${trilha.categoria}`} aria-hidden="true">
            <IconeTrilha nome={trilha.icone} />
          </span>
          <h4>{trilha.nome}</h4>
          <p>{trilha.resumo}</p>
          <span className={`tag ${trilha.categoria}`}>{nomeDaCategoria[trilha.categoria]}</span>
        </li>
      ))}
    </ul>
  );
}
