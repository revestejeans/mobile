
/* ==========================================
   REVESTE - SISTEMA COMPLETO
   Carrinho, preços, frete e checkout
========================================== */


/* 1. PREÇOS DOS PRODUTOS
   Altere os valores quando quiser.
*/

const precos = {
    "Bolsa Ecobag": 150.00,
    "Nécessaire P": 79.00,
    "Nécessaire G": 85.00,
    "Porta-cartão": 76.00
};


/* 2. FRETE ESTIMADO POR ESTADO */

const fretesPorEstado = {
    "MG": 11.30,

    "SP": 18.90,
    "RJ": 18.90,
    "ES": 18.90,

    "GO": 24.90,
    "DF": 24.90,
    "PR": 24.90,

    "SC": 29.90,
    "MS": 29.90,

    "BA": 34.90,
    "MT": 34.90,

    "RS": 39.90,
    "TO": 39.90,

    "AL": 44.90,
    "SE": 44.90,
    "PE": 44.90,
    "PB": 44.90,

    "RN": 49.90,
    "CE": 49.90,
    "PI": 49.90,
    "MA": 49.90,

    "PA": 54.90,
    "RO": 54.90,

    "AC": 59.90,
    "AP": 59.90,
    "AM": 59.90,
    "RR": 59.90
};


/* 3. FORMATAR VALORES EM REAIS */

function formatarReal(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}


/* 4. CARREGAR CARRINHO SALVO */

let carrinho = [];

try {
    const itensSalvos = JSON.parse(
        localStorage.getItem("carrinhoREVESTE")
    ) || [];

    itensSalvos.forEach(item => {

        let nome = item.nome;

        // Atualizar nomes antigos
        if (nome === "Carteira") {
            nome = "Porta-cartão";
        }

        // Converter nécessaire antiga para P
        if (nome === "Nécessaire") {
            nome = "Nécessaire P";
        }

        if (precos[nome] === undefined) return;

        const quantidade = Math.max(
            1,
            Number(item.quantidade) || 1
        );

        const existente = carrinho.find(
            produto => produto.nome === nome
        );

        if (existente) {
            existente.quantidade += quantidade;
        } else {
            carrinho.push({
                nome: nome,
                preco: precos[nome],
                quantidade: quantidade
            });
        }
    });

} catch (erro) {
    carrinho = [];
}


/* 5. CALCULAR SUBTOTAL DOS PRODUTOS */

function calcularSubtotal() {
    return carrinho.reduce((soma, item) => {
        return soma + item.preco * item.quantidade;
    }, 0);
}


/* 6. CALCULAR FRETE DO ESTADO */

function calcularFrete() {

    const campoEstado = document.getElementById("cliente-estado");

    if (!campoEstado || !campoEstado.value) {
        return 0;
    }

    return fretesPorEstado[campoEstado.value] ?? 49.90;
}


/* 7. ATUALIZAR PREÇO DA NÉCESSAIRE */

function atualizarPrecoNecessaire() {

    const seletor = document.getElementById("modelo-necessaire");
    const campoPreco = document.getElementById("preco-necessaire");

    if (!seletor || !campoPreco) return;

    const tamanho = seletor.value;
    const nome = `Nécessaire ${tamanho}`;

    campoPreco.textContent = formatarReal(precos[nome]);
}


/* 8. SALVAR CARRINHO */

function salvarCarrinho() {

    try {
        localStorage.setItem(
            "carrinhoREVESTE",
            JSON.stringify(carrinho)
        );
    } catch (erro) {
        // navegador bloqueou o armazenamento: o carrinho segue funcionando na página
    }

    atualizarCarrinho();
}


/* 9. ADICIONAR PRODUTO */

function adicionarCarrinho(nome) {

    if (precos[nome] === undefined) {
        alert("Produto não encontrado.");
        return;
    }

    let produto = carrinho.find(
        item => item.nome === nome
    );

    if (produto) {
        produto.quantidade++;
    } else {
        carrinho.push({
            nome: nome,
            preco: precos[nome],
            quantidade: 1
        });
    }

    salvarCarrinho();
    abrirCarrinho();
}


/* 10. ADICIONAR NÉCESSAIRE ESCOLHIDA */

function adicionarNecessaireSelecionada() {

    const seletor = document.getElementById("modelo-necessaire");

    if (!seletor) return;

    const tamanho = seletor.value;
    const nome = `Nécessaire ${tamanho}`;

    adicionarCarrinho(nome);
}


/* TRAVAR/LIBERAR ROLAGEM DO FUNDO QUANDO HÁ PAINEL ABERTO */

function atualizarTravaRolagem() {

    const aberto = document.querySelector(
        "#cart-panel.active, #checkout-overlay.active, #success-overlay.active"
    );

    document.documentElement.style.overflow = aberto ? "hidden" : "";
    document.body.style.overflow = aberto ? "hidden" : "";
}


/* 11. ABRIR CARRINHO */

function abrirCarrinho() {

    document.getElementById("cart-panel")
        ?.classList.add("active");

    document.getElementById("cart-overlay")
        ?.classList.add("active");

    atualizarTravaRolagem();
}


/* 12. FECHAR CARRINHO */

function fecharCarrinho() {

    document.getElementById("cart-panel")
        ?.classList.remove("active");

    document.getElementById("cart-overlay")
        ?.classList.remove("active");

    atualizarTravaRolagem();
}


/* 13. ALTERAR QUANTIDADE */

function alterarQuantidade(nome, valor) {

    const produto = carrinho.find(
        item => item.nome === nome
    );

    if (!produto) return;

    produto.quantidade += valor;

    if (produto.quantidade <= 0) {
        carrinho = carrinho.filter(
            item => item.nome !== nome
        );
    }

    salvarCarrinho();
}


/* 14. REMOVER PRODUTO */

function removerProduto(nome) {

    carrinho = carrinho.filter(
        item => item.nome !== nome
    );

    salvarCarrinho();
}


/* 15. ATUALIZAR VISUAL DO CARRINHO */

function atualizarCarrinho() {

    const container = document.getElementById("cart-items");
    const contador = document.getElementById("cart-count");
    const total = document.getElementById("cart-total");

    if (!container || !contador || !total) return;

    const quantidadeTotal = carrinho.reduce(
        (soma, item) => soma + item.quantidade,
        0
    );

    contador.textContent = quantidadeTotal;

    if (carrinho.length === 0) {

        container.innerHTML = `
            <p class="empty-cart">
                Seu carrinho está vazio.
            </p>
        `;

        total.textContent = "Subtotal: R$ 0,00";
        atualizarResumoCheckout();
        return;
    }

    container.innerHTML = "";

    carrinho.forEach(item => {

        const totalItem = item.preco * item.quantidade;

        const elemento = document.createElement("div");
        elemento.className = "cart-item";

        const informacoes = document.createElement("div");

        const titulo = document.createElement("h3");
        titulo.textContent = item.nome;

        const preco = document.createElement("p");
        preco.textContent =
            `${formatarReal(item.preco)} por unidade`;

        const subtotal = document.createElement("p");
        subtotal.textContent =
            `Subtotal: ${formatarReal(totalItem)}`;

        const controles = document.createElement("div");
        controles.className = "quantity-controls";

        const diminuir = document.createElement("button");
        diminuir.type = "button";
        diminuir.textContent = "-";
        diminuir.addEventListener("click", () => {
            alterarQuantidade(item.nome, -1);
        });

        const quantidade = document.createElement("span");
        quantidade.textContent = item.quantidade;

        const aumentar = document.createElement("button");
        aumentar.type = "button";
        aumentar.textContent = "+";
        aumentar.addEventListener("click", () => {
            alterarQuantidade(item.nome, 1);
        });

        controles.append(diminuir, quantidade, aumentar);

        informacoes.append(
            titulo,
            preco,
            subtotal,
            controles
        );

        const remover = document.createElement("button");
        remover.type = "button";
        remover.className = "remove-item";
        remover.textContent = "Remover";

        remover.addEventListener("click", () => {
            removerProduto(item.nome);
        });

        elemento.append(informacoes, remover);
        container.appendChild(elemento);
    });

    total.textContent =
        "Subtotal: " + formatarReal(calcularSubtotal());

    atualizarResumoCheckout();
}


/* 16. ABRIR CHECKOUT */

function abrirCheckout() {

    if (carrinho.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
    }

    fecharCarrinho();

    atualizarResumoCheckout();

    document.getElementById("checkout-overlay")
        ?.classList.add("active");

    atualizarTravaRolagem();
}


/* 17. FECHAR CHECKOUT */

function fecharCheckout() {

    document.getElementById("checkout-overlay")
        ?.classList.remove("active");

    atualizarTravaRolagem();
}


/* 18. ATUALIZAR RESUMO, FRETE E TOTAL */

function atualizarResumoCheckout() {

    const container = document.getElementById(
        "checkout-summary-items"
    );

    if (!container) return;

    // Mostrar produtos
    container.innerHTML = "";

    carrinho.forEach(item => {

        const totalItem = item.preco * item.quantidade;

        const linha = document.createElement("div");
        linha.className = "checkout-item";

        const nome = document.createElement("span");
        nome.textContent =
            `${item.nome} (${item.quantidade} un.)`;

        const valor = document.createElement("strong");
        valor.textContent = formatarReal(totalItem);

        linha.append(nome, valor);
        container.appendChild(linha);
    });

    // Somar produtos
    const subtotal = calcularSubtotal();

    // Identificar estado
    const campoEstado = document.getElementById("cliente-estado");
    const estado = campoEstado ? campoEstado.value : "";

    // Calcular frete
    const frete = calcularFrete();

    // Calcular total
    const total = subtotal + frete;

    // Localizar campos do resumo
    const campoSubtotal = document.getElementById("checkout-subtotal");
    const campoFrete = document.getElementById("checkout-frete");
    const campoTotal = document.getElementById("checkout-total");

    // Atualizar subtotal
    if (campoSubtotal) {
        campoSubtotal.textContent = formatarReal(subtotal);
    }

    // Atualizar frete
    if (campoFrete) {
        campoFrete.textContent = estado
            ? formatarReal(frete)
            : "Selecione o estado";
    }

    // Atualizar total
    if (campoTotal) {
        campoTotal.textContent = estado
            ? formatarReal(total)
            : "Selecione o estado";
    }
}


/* 19. FINALIZAR PEDIDO */

function finalizarPedido(event) {

    event.preventDefault();

    const formulario = document.getElementById("checkout-form");

    if (!formulario) return;

    if (!formulario.reportValidity()) return;

    if (carrinho.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
    }

    const estado = document.getElementById("cliente-estado").value;

    if (!estado) {
        alert("Selecione seu estado para calcular o frete.");
        return;
    }

    const subtotal = calcularSubtotal();
    const frete = calcularFrete();
    const total = subtotal + frete;

    const dadosFormulario = Object.fromEntries(
        new FormData(formulario).entries()
    );

    const pedido = {
        numero: Date.now(),
        data: new Date().toLocaleString("pt-BR"),
        cliente: dadosFormulario,
        produtos: carrinho.map(item => ({ ...item })),
        subtotal: subtotal,
        frete: frete,
        total: total
    };

    // Registro demonstrativo no navegador
    console.log("Pedido REVESTE:", pedido);

    // Limpar carrinho
    carrinho = [];
    try { localStorage.removeItem("carrinhoREVESTE"); } catch (erro) {}

    atualizarCarrinho();

    // Limpar formulário
    formulario.reset();

    // Fechar checkout
    fecharCheckout();

    // Mostrar confirmação
    document.getElementById("success-overlay")
        ?.classList.add("active");

    atualizarTravaRolagem();
}


/* 20. VOLTAR PARA A LOJA */

function voltarParaLoja() {

    document.getElementById("success-overlay")
        ?.classList.remove("active");

    window.location.href = "produtos.html";
}


/* 21. INICIALIZAR SISTEMA */

function atualizarPrecosExibidos() {

    document.querySelectorAll("[data-produto]").forEach(el => {
        const valor = precos[el.dataset.produto];
        if (valor !== undefined) el.textContent = formatarReal(valor);
    });
}

function inicializarReveste() {

    atualizarCarrinho();
    atualizarPrecoNecessaire();
    atualizarPrecosExibidos();

    // Esc fecha carrinho/checkout
    document.addEventListener("keydown", evento => {
        if (evento.key !== "Escape") return;
        fecharCarrinho();
        fecharCheckout();
    });

    // Tocar no fundo escuro fora da caixa fecha o checkout
    document.getElementById("checkout-overlay")
        ?.addEventListener("click", evento => {
            if (evento.target.id === "checkout-overlay") fecharCheckout();
        });

    // Atualizar preço ao trocar P/G
    const seletor = document.getElementById("modelo-necessaire");

    if (seletor) {
        seletor.addEventListener(
            "change",
            atualizarPrecoNecessaire
        );
    }

    // ATUALIZAR FRETE QUANDO O ESTADO FOR SELECIONADO
    const campoEstado = document.getElementById("cliente-estado");

    if (campoEstado) {
        campoEstado.addEventListener(
            "change",
            atualizarResumoCheckout
        );
    }

    // Atualizar checkout ao enviar formulário
    const formulario = document.getElementById("checkout-form");

    if (formulario) {
        formulario.addEventListener(
            "submit",
            finalizarPedido
        );
    }
}


// Iniciar quando a página carregar
if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        inicializarReveste
    );

} else {

    inicializarReveste();

}

