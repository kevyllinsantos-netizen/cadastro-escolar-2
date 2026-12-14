

const chaves = {
    alunos: "escola_alunos",
    professores: "escola_professores",
    turmas: "escola_turmas"
};

const dados = {
    alunos: carregar("alunos"),
    professores: carregar("professores"),
    turmas: carregar("turmas")
};

function carregar(tipo) {
    try {
        return JSON.parse(localStorage.getItem(chaves[tipo])) || [];
    } catch {
        return [];
    }
}

function salvar(tipo) {
    localStorage.setItem(chaves[tipo], JSON.stringify(dados[tipo]));
    atualizar();
}

function novoId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function seguro(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#39;"
    }[c]));
}

function dataBR(data) {
    if (!data) return "—";
    const partes = data.split("-");
    return partes.length === 3
        ? `${partes[2]}/${partes[1]}/${partes[0]}`
        : data;
}

function botoes(tipo, id) {
    return `
        <button class="acao" data-acao="editar"
            data-tipo="${tipo}" data-id="${id}">Editar</button>
        <button class="acao excluir" data-acao="excluir"
            data-tipo="${tipo}" data-id="${id}">Excluir</button>
    `;
}

function vazio(colunas, mensagem) {
    return `<tr><td class="vazio" colspan="${colunas}">${mensagem}</td></tr>`;
}

function atualizar() {
    document.getElementById("totalAlunos").textContent = dados.alunos.length;
    document.getElementById("totalProfessores").textContent = dados.professores.length;
    document.getElementById("totalTurmas").textContent = dados.turmas.length;

    const select = document.getElementById("alunoTurma");
    const turmaAtual = select.value;

    select.innerHTML = '<option value="">Sem turma selecionada</option>' +
        dados.turmas.map(t =>
            `<option value="${seguro(t.id)}">${seguro(t.nome)}</option>`
        ).join("");

    select.value = turmaAtual;

    const buscaA = document.getElementById("buscaAlunos").value.toLowerCase();
    const alunos = dados.alunos.filter(a =>
        `${a.nome} ${a.cpf}`.toLowerCase().includes(buscaA)
    );

    document.getElementById("listaAlunos").innerHTML =
        alunos.map(a => {
            const turma = dados.turmas.find(t => t.id === a.turmaId);
            return `<tr>
                <td>${seguro(a.nome)}</td>
                <td>${seguro(a.cpf || "—")}</td>
                <td>${dataBR(a.nascimento)}</td>
                <td>${seguro(turma?.nome || "—")}</td>
                <td>${botoes("alunos", a.id)}</td>
            </tr>`;
        }).join("") || vazio(5, "Nenhum aluno cadastrado.");

    const buscaP = document.getElementById("buscaProfessores").value.toLowerCase();
    const professores = dados.professores.filter(p =>
        `${p.nome} ${p.disciplina}`.toLowerCase().includes(buscaP)
    );

    document.getElementById("listaProfessores").innerHTML =
        professores.map(p => `<tr>
            <td>${seguro(p.nome)}</td>
            <td>${seguro(p.disciplina)}</td>
            <td>${seguro(p.email || "—")}</td>
            <td>${botoes("professores", p.id)}</td>
        </tr>`).join("") || vazio(4, "Nenhum professor cadastrado.");

    const buscaT = document.getElementById("buscaTurmas").value.toLowerCase();
    const turmas = dados.turmas.filter(t =>
        `${t.nome} ${t.periodo}`.toLowerCase().includes(buscaT)
    );

    document.getElementById("listaTurmas").innerHTML =
        turmas.map(t => `<tr>
            <td>${seguro(t.nome)}</td>
            <td>${seguro(t.periodo || "—")}</td>
            <td>${seguro(t.ano || "—")}</td>
            <td>${botoes("turmas", t.id)}</td>
        </tr>`).join("") || vazio(4, "Nenhuma turma cadastrada.");
}

function configurarFormulario(tipo, campos, idCampo, cancelarId, salvarId, textoBotao) {
    const nome = tipo[0].toUpperCase() + tipo.slice(1);
    const form = document.getElementById("form" + nome);
    const idInput = document.getElementById(idCampo);
    const cancelar = document.getElementById(cancelarId);
    const salvarBotao = document.getElementById(salvarId);

    form.addEventListener("submit", function(evento) {
        evento.preventDefault();

        const id = idInput.value;
        const item = { id: id || novoId() };

        campos.forEach(campo => {
            item[campo] = document.getElementById(campo).value.trim();
        });

        const indice = dados[tipo].findIndex(x => x.id === id);

        if (indice >= 0) {
            dados[tipo][indice] = item;
        } else {
            dados[tipo].push(item);
        }

        salvar(tipo);
        form.reset();
        idInput.value = "";
        cancelar.hidden = true;
        salvarBotao.textContent = textoBotao;
    });

    cancelar.addEventListener("click", function() {
        form.reset();
        idInput.value = "";
        cancelar.hidden = true;
        salvarBotao.textContent = textoBotao;
    });
}

configurarFormulario(
    "alunos",
    ["alunoNome", "alunoCpf", "alunoNascimento", "alunoTurma"],
    "alunoId", "cancelarAluno", "salvarAluno", "Cadastrar aluno"
);

configurarFormulario(
    "professores",
    ["professorNome", "professorDisciplina", "professorEmail"],
    "professorId", "cancelarProfessor", "salvarProfessor", "Cadastrar professor"
);

configurarFormulario(
    "turmas",
    ["turmaNome", "turmaPeriodo", "turmaAno"],
    "turmaId", "cancelarTurma", "salvarTurma", "Cadastrar turma"
);

document.querySelectorAll(".aba").forEach(botao => {
    botao.addEventListener("click", function() {
        document.querySelectorAll(".aba").forEach(b => b.classList.remove("ativa"));
        document.querySelectorAll(".secao").forEach(s => s.classList.remove("ativa"));

        botao.classList.add("ativa");
        document.getElementById("secao-" + botao.dataset.secao).classList.add("ativa");
    });
});

["buscaAlunos", "buscaProfessores", "buscaTurmas"].forEach(id => {
    document.getElementById(id).addEventListener("input", atualizar);
});

document.addEventListener("click", function(evento) {
    const botao = evento.target.closest("button[data-acao]");
    if (!botao) return;

    const { acao, tipo, id } = botao.dataset;
    const item = dados[tipo].find(x => x.id === id);
    if (!item) return;

    if (acao === "excluir") {
        if (!confirm("Deseja realmente excluir este cadastro?")) return;

        dados[tipo] = dados[tipo].filter(x => x.id !== id);

        if (tipo === "turmas") {
            dados.alunos.forEach(a => {
                if (a.alunoTurma === id) a.alunoTurma = "";
            });
            localStorage.setItem(chaves.alunos, JSON.stringify(dados.alunos));
        }

        salvar(tipo);
        return;
    }

    const configuracoes = {
        alunos: {
            form: "formAlunos",
            id: "alunoId",
            cancelar: "cancelarAluno",
            salvar: "salvarAluno",
            campos: {
                alunoNome: "alunoNome",
                alunoCpf: "alunoCpf",
                alunoNascimento: "alunoNascimento",
                alunoTurma: "alunoTurma"
            }
        },
        professores: {
            form: "formProfessores",
            id: "professorId",
            cancelar: "cancelarProfessor",
            salvar: "salvarProfessor",
            campos: {
                professorNome: "professorNome",
                professorDisciplina: "professorDisciplina",
                professorEmail: "professorEmail"
            }
        },
        turmas: {
            form: "formTurmas",
            id: "turmaId",
            cancelar: "cancelarTurma",
            salvar: "salvarTurma",
            campos: {
                turmaNome: "turmaNome",
                turmaPeriodo: "turmaPeriodo",
                turmaAno: "turmaAno"
            }
        }
    };

    const config = configuracoes[tipo];
    document.getElementById(config.id).value = item.id;

    Object.entries(config.campos).forEach(([campo, propriedade]) => {
        const valor = tipo === "alunos" && campo === "alunoTurma"
            ? item.alunoTurma
            : item[campo.replace("aluno", "").replace("professor", "").replace("turma", "").toLowerCase()] || "";
        document.getElementById(campo).value = valor;
    });

    document.getElementById(config.cancelar).hidden = false;
    document.getElementById(config.salvar).textContent = "Salvar alterações";

    document.querySelector(`.aba[data-secao="${tipo}"]`).click();
    document.getElementById(config.form).scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

atualizar();
