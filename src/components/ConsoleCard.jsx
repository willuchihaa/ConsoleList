import React from "react";

function ConsoleCard({
  consoleItem,
  acaoEmAndamento,
  onExcluir,
  onAlternarJogosFisicos,
}) {
  return (
    <article className="console-card">
      <div className="console-card-top">
        <span className="console-icon" aria-hidden="true">
          ◈
        </span>
        <span className="console-year">{consoleItem.ano}</span>
      </div>
      <h3>{consoleItem.nome}</h3>
      <p className="console-manufacturer">{consoleItem.fabricante}</p>
      <label className="physical-status">
        <input type="checkbox" checked={consoleItem.jogosFisicos} readOnly />
        {consoleItem.jogosFisicos
          ? "Suporta jogos físicos"
          : "Não suporta jogos físicos"}
      </label>
      <div className="console-card-actions">
        <button
          className="button card-action-button"
          type="button"
          onClick={onAlternarJogosFisicos}
          disabled={acaoEmAndamento}
        >
          Alternar marcação
        </button>
        <button
          className="button delete-button card-action-button"
          type="button"
          onClick={onExcluir}
          disabled={acaoEmAndamento}
        >
          Excluir
        </button>
      </div>
    </article>
  );
}

export default ConsoleCard;
