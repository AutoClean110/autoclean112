
"use strict";

// ======================================
// AUTO CLEAN - SISTEMA DE SERVIÇOS
// ======================================

const CHAVE_SERVICOS = "autoClean";

let servicos = [];

try {
    const dados = JSON.parse(
        localStorage.getItem(CHAVE_SERVICOS)
    );

    servicos = Array.isArray(dados) ? dados : [];

} catch (erro) {
    servicos = [];
}

// ======================================
// ELEMENTOS
// ======================================

const form = document.getElementById("formServico");

const lista = document.getElementById("listaServicos");

const pesquisa = document.getElementById("buscaHistorico");

// ======================================
// FUNÇÕES AUXILIARES
// ======================================

function dataHoje() {
    const agora = new Date();

    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const dia = String(agora.getDate()).padStart(2, "0");

    return ano + "-" + mes + "-" + dia;
}

function salvarServicos() {
    try {
        localStorage.setItem(
            CHAVE_SERVICOS,
            JSON.stringify(servicos)
        );

        return true;

    } catch (erro) {
        alert("Não foi possível salvar os serviços no navegador.");
        return false;
    }
}

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function escaparHTML(texto) {
    return String(texto || "").replace(/[&<>"']/g, function(caractere) {

        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return caracteres[caractere];
    });
}

function formatarData(data) {

    if (!data) {
        return "";
    }

    const partes = data.split("-");

    if (partes.length !== 3) {
        return data;
    }

    return partes[2] + "/" + partes[1] + "/" + partes[0];
}

// ======================================
// REGISTRAR SERVIÇO
// ======================================

if (form) {

    form.addEventListener("submit", function(event) {

        event.preventDefault();

        const nome = document
            .getElementById("nomeCliente")
            .value.trim();

        const telefone = document
            .getElementById("telefoneCliente")
            .value.trim();

        const veiculo = document
            .getElementById("tipoVeiculo")
            .value;

        const placa = document
            .getElementById("placaCarro")
            .value.trim()
            .toUpperCase();

        const tipo = document
            .getElementById("tipoServico")
            .value;

        const descricao = document
            .getElementById("descricaoServico")
            .value.trim();

        const valor = Number(
            document.getElementById("valorServico").value
        );

        // VALIDAÇÕES

        if (nome === "") {
            alert("Digite o nome do cliente.");
            return;
        }

        if (veiculo === "") {
            alert("Selecione o tipo de veículo.");
            return;
        }

        if (placa === "") {
            alert("Digite a placa do veículo.");
            return;
        }

        if (tipo === "") {
            alert("Selecione o serviço.");
            return;
        }

        if (!Number.isFinite(valor) || valor <= 0) {
            alert("Digite um valor válido.");
            return;
        }

        // CRIAR SERVIÇO

        const agora = new Date();

        const novoServico = {

            id: Date.now(),

            nome: nome,

            telefone: telefone,

            veiculo: veiculo,

            placa: placa,

            tipo: tipo,

            descricao: descricao,

            valor: valor,

            data: dataHoje(),

            hora: agora.toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit"
            })

        };

        servicos.push(novoServico);

        if (!salvarServicos()) {
            servicos.pop();
            return;
        }

        form.reset();

        atualizarSistema();

        // MENSAGEM DE SUCESSO

        const mensagem = document.getElementById("mensagem");

        if (mensagem) {

            mensagem.textContent =
                "Serviço registrado com sucesso!";

            mensagem.style.display = "block";

            setTimeout(function() {
                mensagem.style.display = "none";
            }, 3000);

        }

    });

}

// ======================================
// PESQUISAR SERVIÇOS
// ======================================

if (pesquisa) {

    pesquisa.addEventListener("input", function() {

        mostrarServicos();

    });

}

// ======================================
// ATUALIZAR DASHBOARD
// ======================================

function atualizarSistema() {

    const hoje = dataHoje();

    const servicosHoje = servicos.filter(function(item) {

        return item.data === hoje;

    });

    let faturamento = 0;

    servicosHoje.forEach(function(item) {

        faturamento += Number(item.valor) || 0;

    });

    // FATURAMENTO DE HOJE

    document.getElementById("totalHoje").textContent =
        formatarMoeda(faturamento);

    // QUANTIDADE DE SERVIÇOS DE HOJE

    document.getElementById("quantidadeHoje").textContent =
        servicosHoje.length;

    // TOTAL GERAL DE SERVIÇOS

    document.getElementById("totalServicos").textContent =
        servicos.length;

    // DATA ATUAL

    const dataAtual = document.getElementById("dataAtual");

    if (dataAtual) {

        dataAtual.textContent =
            new Date().toLocaleDateString("pt-BR");

    }

    mostrarServicos();

}

// ======================================
// MOSTRAR HISTÓRICO
// ======================================

function mostrarServicos() {

    if (!lista) {
        return;
    }

    const termo = pesquisa
        ? pesquisa.value.trim().toLowerCase()
        : "";

    const hoje = dataHoje();

    let encontrados = [];

    // PESQUISA GERAL

    if (termo !== "") {

        encontrados = servicos.filter(function(item) {

            const nome = String(item.nome || "").toLowerCase();

            const telefone = String(item.telefone || "").toLowerCase();

            const placa = String(item.placa || "").toLowerCase();

            const tipo = String(item.tipo || "").toLowerCase();

            const veiculo = String(item.veiculo || "").toLowerCase();

            const descricao = String(item.descricao || "").toLowerCase();

            return (
                nome.includes(termo) ||
                telefone.includes(termo) ||
                placa.includes(termo) ||
                tipo.includes(termo) ||
                veiculo.includes(termo) ||
                descricao.includes(termo)
            );

        });

    } else {

        // SEM PESQUISA: MOSTRAR SERVIÇOS DE HOJE

        encontrados = servicos.filter(function(item) {

            return item.data === hoje;

        });

    }

    // ORDENAR DO MAIS RECENTE PARA O MAIS ANTIGO

    encontrados.sort(function(a, b) {

        return Number(b.id) - Number(a.id);

    });

    lista.innerHTML = "";

    // INFORMAÇÃO DA PESQUISA

    const filtroInfo = document.getElementById("filtroInfo");

    if (filtroInfo) {

        if (termo !== "") {

            filtroInfo.textContent =
                encontrados.length +
                " resultado(s) encontrados no histórico";

        } else {

            filtroInfo.textContent =
                "Mostrando todos os serviços de hoje";

        }

    }

    // HISTÓRICO VAZIO

    if (encontrados.length === 0) {

        lista.innerHTML = `
            <div class="empty">
                <div class="empty-icon">📭</div>
                <h3>Nenhum serviço encontrado</h3>
                <p>Pesquise outro nome, telefone ou placa.</p>
            </div>
        `;

        return;

    }

    // EXIBIR SERVIÇOS

    encontrados.forEach(function(item) {

        const elemento = document.createElement("div");

        elemento.className = "servico-item";

        const iconeVeiculo =
            item.veiculo === "Moto" ? "🏍️" : "🚗";

        elemento.innerHTML = `

            <div>

                <div class="cliente">
                    ${escaparHTML(item.nome)}
                </div>

                <div class="tipo">
                    ${iconeVeiculo}
                    ${escaparHTML(item.veiculo || "Carro")}
                </div>

                <div class="tipo">
                    ${escaparHTML(item.tipo || "Serviço")}
                </div>

                <div class="placa">
                    ${escaparHTML(item.placa || "Sem placa")}
                </div>

                <div class="tipo">
                    📞 ${escaparHTML(item.telefone || "Telefone não informado")}
                </div>

                <div class="descricao-historico">
                    <strong>Descrição:</strong><br>
                    ${escaparHTML(item.descricao || "Sem descrição informada")}
                </div>

            </div>

            <div class="hora">
                ${escaparHTML(formatarData(item.data || ""))}<br>
                ${escaparHTML(item.hora || "")}
            </div>

            <div class="valor">
                ${formatarMoeda(item.valor)}
            </div>

            <button
                class="btn-delete"
                data-id="${Number(item.id)}"
                type="button"
                title="Excluir serviço"
                aria-label="Excluir serviço"
            >
                X
            </button>

        `;

        lista.appendChild(elemento);

    });

}

// ======================================
// EXCLUIR SERVIÇO
// ======================================

if (lista) {

    lista.addEventListener("click", function(event) {

        const botao = event.target.closest(".btn-delete");

        if (!botao) {
            return;
        }

        const id = Number(botao.dataset.id);

        const confirmar = confirm(
            "Deseja realmente excluir este serviço?"
        );

        if (!confirmar) {
            return;
        }

        const servicosAnteriores = servicos;

        servicos = servicos.filter(function(item) {

            return Number(item.id) !== id;

        });

        if (!salvarServicos()) {
            servicos = servicosAnteriores;
            return;
        }

        atualizarSistema();

    });

}

// ======================================
// INICIAR SISTEMA
// ======================================

atualizarSistema();
