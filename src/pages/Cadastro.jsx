import React, { useEffect, useState } from "react";
import ConsoleCard from "../components/ConsoleCard.jsx";

const API_URL = "http://localhost:3000/consoles";

const formularioInicial = {
  nome: "",
  ano: "",
  fabricante: "",
  jogosFisicos: false,
};

function Cadastro() {
  const [consoles, setConsoles] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erroApi, setErroApi] = useState("");
  const [erroAcao, setErroAcao] = useState("");
  const [processandoAcao, setProcessandoAcao] = useState(false);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function carregarConsoles() {
      try {
        const resposta = await fetch(API_URL, { signal: controller.signal });
        if (!resposta.ok) {
          throw new Error(`A API respondeu com o status ${resposta.status}.`);
        }

        const dados = await resposta.json();
        if (!Array.isArray(dados)) {
          throw new Error("A lista de consoles é invalida. verifique se o json-server está retornando um array.");
        }

        setConsoles(dados);
        setErroApi("");
      } catch (error) {
        if (error.name !== "AbortError") {
          setErroApi(
            "Nao é possivel ver o historico de consoles salvos. Verifique se o json-server está ligado (npm run server).",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setCarregando(false);
        }
      }
    }

    carregarConsoles();
    return () => controller.abort();
  }, []);

  function atualizarCampo(event) {
    const { name, value, checked, type } = event.target;
    setFormulario((formularioAtual) => ({
      ...formularioAtual,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErro("");
  }

  function validarFormulario() {
    const nome = formulario.nome.trim();
    if (!nome) {
      return "Informe o nome do console.";
    }

    if (Number.isFinite(Number(nome))) {
      return "O nome do console não pode ser apenas um número.";
    }

    if (formulario.ano.trim() === "") {
      return "Informe o ano de lançamento.";
    }

    const ano = Number(formulario.ano);
    if (!Number.isFinite(ano) || ano <= 0) {
      return "O valor deve ser maior que zero.";
    }

    if (!formulario.fabricante) {
      return "Selecione o fabricante.";
    }

    return "";
  }

  async function lidarComEnvio(event) {
    event.preventDefault();

    const mensagemErro = validarFormulario();
    if (mensagemErro) {
      setErro(mensagemErro);
      return;
    }

    setSalvando(true);
    try {
      const resposta = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formulario,
          nome: formulario.nome.trim(),
          ano: Number(formulario.ano),
        }),
      });
      if (!resposta.ok) {
        throw new Error(`Status ${resposta.status}.`);
      }

      const novoConsole = await resposta.json();
      setConsoles((listaAtual) => [...listaAtual, novoConsole]);
      setFormulario(formularioInicial);
      setErro("");
      setErroApi("");
    } catch {
      setErro(
        "Nao é possivel ver o historico de consoles salvos. verifique se o json-server está ativado...",
      );
    } finally {
      setSalvando(false);
    }
  }

  async function excluirConsole(consoleItem) {
    setProcessandoAcao(true);
    setErroAcao("");

    try {
      const resposta = await fetch(`${API_URL}/${consoleItem.id}`, {
        method: "DELETE",
      });
      if (!resposta.ok) {
        throw new Error(`Status ${resposta.status}.`);
      }

      setConsoles((listaAtual) =>
        listaAtual.filter((item) => item.id !== consoleItem.id),
      );
    } catch {
      setErroAcao(
        "Nao foi possivel excluir o console. Verifique se o json-server esta ligado (npm run server).",
      );
    } finally {
      setProcessandoAcao(false);
    }
  }

  async function alternarJogosFisicos(consoleItem) {
    setProcessandoAcao(true);
    setErroAcao("");
    const consoleAtualizado = {
      ...consoleItem,
      jogosFisicos: !consoleItem.jogosFisicos,
    };

    try {
      const resposta = await fetch(`${API_URL}/${consoleItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(consoleAtualizado),
      });
      if (!resposta.ok) {
        throw new Error(`Status ${resposta.status}.`);
      }

      setConsoles((listaAtual) =>
        listaAtual.map((item) =>
          item.id === consoleItem.id ? consoleAtualizado : item,
        ),
      );
    } catch {
      setErroAcao(
        "Nao foi possivel marcar o console. Verifique se o json-server esta ligado (npm run server).",
      );
    } finally {
      setProcessandoAcao(false);
    }
  }

  return (
    <div className="catalog-page container">
      <div className="page-heading">
        <h1>Catálogo de consoles</h1>
      </div>

      <div className="catalog-layout">
        <section className="form-panel" aria-labelledby="form-title">
          <h2 id="form-title">Novo console</h2>

          <form onSubmit={lidarComEnvio} noValidate>
            <div className="form-field">
              <label htmlFor="nome">Nome do console</label>
              <input
                id="nome"
                name="nome"
                type="text"
                placeholder="Ex.: Nintendo Switch"
                value={formulario.nome}
                onChange={atualizarCampo}
                aria-describedby={erro ? "form-error" : undefined}
              />
            </div>

            <div className="form-field">
              <label htmlFor="ano">Ano de lançamento</label>
              <input
                id="ano"
                name="ano"
                type="number"
                min="1"
                step="1"
                placeholder="Ex.: 2017"
                value={formulario.ano}
                onChange={atualizarCampo}
                aria-describedby={erro ? "form-error" : undefined}
              />
            </div>

            <div className="form-field">
              <label htmlFor="fabricante">Fabricante</label>
              <select
                id="fabricante"
                name="fabricante"
                value={formulario.fabricante}
                onChange={atualizarCampo}
                aria-describedby={erro ? "form-error" : undefined}
              >
                <option value="">Selecione um fabricante</option>
                <option value="Nintendo">Nintendo</option>
                <option value="Sony">Sony</option>
                <option value="Microsoft">Microsoft</option>
                <option value="Sega">Sega</option>
                <option value="Atari">Atari</option>
                <option value="Outros">Outros</option>
              </select>
            </div>

            <label className="checkbox-field" htmlFor="jogosFisicos">
              <input
                id="jogosFisicos"
                name="jogosFisicos"
                type="checkbox"
                checked={formulario.jogosFisicos}
                onChange={atualizarCampo}
              />
              <span>Possui suporte a jogos físicos</span>
            </label>

            {erro && (
              <p className="error-message" id="form-error" role="alert">
                {erro}
              </p>
            )}

            <button
              className="button submit-button"
              type="submit"
              disabled={salvando}
            >
              {salvando ? "salvando" : "salvar console"}
            </button>
          </form>
        </section>

        <section className="list-panel" aria-labelledby="list-title">
          <h2 id="list-title">Consoles cadastrados</h2>

          {erroApi && (
            <p className="error-message" role="alert">
              {erroApi}
            </p>
          )}
          {erroAcao && (
            <p className="error-message" role="alert">
              {erroAcao}
            </p>
          )}

          {carregando ? (
            <p className="empty-state">Carregando...</p>
          ) : !erroApi && consoles.length === 0 ? (
            <p className="empty-state">Nenhum console cadastrado.</p>
          ) : !erroApi ? (
            <div className="console-list">
              {consoles.map((consoleItem) => (
                <ConsoleCard
                  key={consoleItem.id}
                  consoleItem={consoleItem}
                  acaoEmAndamento={processandoAcao}
                  onExcluir={() => excluirConsole(consoleItem)}
                  onAlternarJogosFisicos={() =>
                    alternarJogosFisicos(consoleItem)
                  }
                />
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}

export default Cadastro;
