// Adiciona uma nova linha de inputs para peças dinamicamente
function adicionarPeca() {
    const container = document.getElementById('container-pecas');
    const novaPeca = document.createElement('div');
    
    // Configura classe e estilo do novo bloco
    novaPeca.className = 'item-peca formulario-grid';
    novaPeca.style.cssText = 'border: 1px solid #ddd; padding: 15px; border-radius: 8px; margin-bottom: 15px; background-color: #f9f9f9;';
    
    // Injeta os campos HTML
    novaPeca.innerHTML = `
        <div class="campo"><label>Peça: </label><input type="text" class="peca-nome"></div>
        <div class="campo"><label>Código da peça: </label><input type="text" class="peca-codigo"></div>
        <div class="campo"><label>Valor da peça PIX (R$): </label><input type="number" class="peca-avista"></div>
        <div class="campo"><label>Valor da peça parcelado (R$): </label><input type="number" class="peca-parcelado"></div>
    `;
    container.appendChild(novaPeca);
}

// Coleta os dados e gera o layout do PDF
function gerarOrcamento() {
    
    // Captura valores com segurança (evita quebrar se o ID não existir)
    function pegarValorSeguro(id) {
        const elemento = document.getElementById(id);
        if (!elemento) {
            console.error("ALERTA: Campo id='" + id + "' não encontrado!");
            return ""; 
        }
        return elemento.value;
    }

    // Formata números para o padrão moeda (R$ X.XXX,XX)
    function formatarMoeda(valor) {
        return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    // 1. Coleta dados do aparelho
    const sku = pegarValorSeguro('sku');
    const imei = pegarValorSeguro('imei');
    const os = pegarValorSeguro('os');
    const parcelas = pegarValorSeguro('parcelas');
    
    // Inverte a data para o padrão brasileiro (DD/MM/YYYY)
    let validade = pegarValorSeguro('validade');
    if (validade) {
        validade = validade.split('-').reverse().join('/'); 
    }

    // 2. Coleta e soma os valores das peças
    const blocosPecas = document.querySelectorAll('.item-peca'); 
    let htmlPecas = ''; 
    let totalAvista = 0;
    let totalParcelado = 0;

    blocosPecas.forEach((bloco, index) => {
        const nomePeca = bloco.querySelector('.peca-nome').value;
        const codigo = bloco.querySelector('.peca-codigo').value;
        const valorAvista = parseFloat(bloco.querySelector('.peca-avista').value) || 0;
        const valorParcelado = parseFloat(bloco.querySelector('.peca-parcelado').value) || 0;

        // Adiciona à lista do PDF apenas se houver nome preenchido
        if (nomePeca) { 
            htmlPecas += `
                <div class="linha"><strong>${index + 1}. ${nomePeca}</strong> (Cód: ${codigo})</div>
                <div class="linha" style="margin-left: 15px; color: #555; margin-bottom: 10px;">
                    R$ ${formatarMoeda(valorAvista)} à vista | R$ ${formatarMoeda(valorParcelado)} parcelado
                </div>
            `;
            totalAvista += valorAvista;
            totalParcelado += valorParcelado;
        }
    });

    // 3. Monta a estrutura HTML do documento para impressão
    const conteudoDocumento = `
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">
            <style>
                @font-face {
                    font-family: 'SamsungOne';
                    src: url('SamsungOne.ttf') format('truetype');
                }
                body { font-family: 'SamsungOne', Arial, sans-serif; padding: 40px; color: #333; }
                .cabecalho-pdf { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 10px; margin-bottom: 30px; }
                .logo-pdf { height: 40px; }
                .titulo-pdf { text-align: right; }
                .titulo-pdf h2 { margin: 0; color: #000000; }
                .secao { margin-bottom: 20px; }
                .secao h3 { background: #f0f0f0; padding: 5px 10px; font-size: 16px; border-left: 5px solid #000000; }
                .linha { margin: 5px 0; font-size: 14px; }
                .valores { margin-top: 30px; padding: 15px; border: 1px solid #000000; border-radius: 5px; background: #f9f9f9;}
            </style>
        </head>

        <body>
            <div class="cabecalho-pdf">
                <img src="https://static.vecteezy.com/ti/vetor-gratis/p1/14018566-logotipo-da-samsung-em-fundo-transparente-gratis-vetor.jpg" class="logo-pdf" alt="Samsung"> 
                <div class="titulo-pdf">
                    <h2>Orçamento de Reparo</h2>
                    <p>OS: ${os} | Data: ${new Date().toLocaleDateString('pt-BR')}</p>
                </div>
            </div>

            <div class="secao">
                <h3>Informações do Aparelho</h3>
                <div class="linha"><strong>Modelo:</strong> ${sku}</div>
                <div class="linha"><strong>IMEI | Serial:</strong> ${imei}</div>
                <div class="linha"><strong>Validade do Orçamento:</strong> ${validade}</div>
            </div>

            <div class="secao">
                <h3>Peças Relacionadas</h3>
                ${htmlPecas}
            </div>

            <div class="valores">
                <h3 style="margin-top: 0; border: none; background: transparent; padding: 0;">Totalização</h3>
                <div class="linha" style="font-size: 18px; color: #000000;"><strong>Total à Vista (PIX):</strong> R$ ${formatarMoeda(totalAvista)}</div>
                <div class="linha"><strong>Total Parcelado:</strong> R$ ${formatarMoeda(totalParcelado)} em até ${parcelas}x</div>
            </div>

            <div style="margin-top: 50px; text-align: center; font-size: 12px; color: #777;">
                <p>Havendo desistência do reparo ou reprovação, não sera devolvido a taxa referente a mão de obra e analise do técnico. 
                Os orçamentos pre-aprovados estão sujeitos a alterações de valores e são validos por 5 dias.</p>
                <p>O valor indicado corresponde ao orçamento após analise para reparo do produto. 
                Na impossibilidade do reparo, será ofertada a troca pelo mesmo modelo, hipótese em que o valor indicado será devido pelo usuário.</p>
            </div>

            <div style="margin-top: 50px; text-align: center; font-size: 12px; color: #777;">
                <p>Nome e CPF do Cliente</p>
                <p>__________________________________________________</p>
            </div>

            <div style="margin-top: 50px; text-align: center; font-size: 12px; color: #777;">
                <p>Estou ciente e concordo com os termos e condições</p>
                <p>__________________________________________________</p>
            </div>

            <div style="margin-top: 50px; text-align: center; font-size: 12px; color: #777;">
                <p>Samsung Smart Center - Av. Dom Pedro II, 1874 - Jardim / Santo André - SP, 09080-001</p>
            </div>
        </body>
        </html>
    `;

    // 4. Abre nova janela e chama a impressão
    const janelaImpressao = window.open('', '', 'width=800,height=600');
    janelaImpressao.document.write(conteudoDocumento);
    janelaImpressao.document.close();

    // Pequeno atraso para garantir renderização antes de exibir a tela de imprimir
    setTimeout(() => {
        janelaImpressao.print();
        janelaImpressao.close();
    }, 250);
}