
const menuToggle = document.getElementById("menuToggle");
const navegacao = document.getElementById("navegacao");
const temaBtn = document.getElementById("temaBtn");
const voltarTopo = document.getElementById("voltarTopo");
const formContato = document.getElementById("formContato");

menuToggle.addEventListener("click", () => {
    navegacao.classList.toggle("aberto");
});

navegacao.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        navegacao.classList.remove("aberto");
    });
});

temaBtn.addEventListener("click", () => {
    document.body.classList.toggle("escuro");

    if (document.body.classList.contains("escuro")) {
        temaBtn.textContent = "☀ Tema claro";
    } else {
        temaBtn.textContent = "☾ Tema escuro";
    }
});

window.addEventListener("scroll", () => {
    if (window.scrollY > 350) {
        voltarTopo.classList.add("visivel");
    } else {
        voltarTopo.classList.remove("visivel");
    }
});

voltarTopo.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

formContato.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const nome = document.getElementById("nome").value;

    document.getElementById("retorno").textContent =
        "Obrigado pelo contato, " + nome + "!";

    formContato.reset();
});
