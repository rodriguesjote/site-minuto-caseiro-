document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // VARIÁVEIS GLOBAIS
    // ----------------------------------------------------
    let cart = {};
    // >>> TELEFONE DE DESTINO DO WHATSAPP <<<
    const WHATSAPP_NUMBER = '5569993994727'; 
    const FRETE = 6.00;
    // >>> ENDEREÇO FIXO DE RETIRADA <<<
    const ENDERECO_RETIRADA = 'Rua Itaipava, N° 5769 - Bairro Jardim Vitória';
    // >>> NOME DO RESTAURANTE <<<
    const RESTAURANT_NAME = 'Minuto Caseiro';


    // ----------------------------------------------------
    // ELEMENTOS DO DOM
    // ----------------------------------------------------
    const menuList = document.querySelector('.menu-list');
    const checkoutBar = document.querySelector('.checkout-bar');
    const itemCountSpan = document.getElementById('item-count');
    const totalPriceSpan = document.getElementById('total-price');
    const checkoutButton = document.querySelector('.checkout-button');
    const checkoutModal = document.getElementById('checkoutModal');
    const closeBtn = document.querySelector('.close-btn');
    const btnDelivery = document.getElementById('btnDelivery');
    const btnRetirada = document.getElementById('btnRetirada');
    const deliveryFields = document.getElementById('deliveryFields');
    const retiradaInfoGroup = document.getElementById('retiradaInfoGroup');
    const enderecoRetiradaDisplay = document.getElementById('enderecoRetiradaDisplay');
    const pagamentoSelect = document.getElementById('pagamento');
    const trocoGroup = document.getElementById('trocoGroup');
    const cartaoGroup = document.getElementById('cartaoGroup');
    const tipoCartaoSelect = document.getElementById('tipoCartao');
    const modalSubtotalSpan = document.getElementById('modalSubtotal');
    const modalFreteSummary = document.getElementById('freteSummary');
    const modalFreteSpan = document.getElementById('modalFrete');
    const modalTotalSpan = document.getElementById('modalTotal');
    const sendWhatsAppButton = document.getElementById('sendWhatsApp');

    let isDelivery = true; 

    // Preenche o endereço de retirada no modal ao carregar
    if (enderecoRetiradaDisplay) {
        enderecoRetiradaDisplay.textContent = ENDERECO_RETIRADA;
    }


    // ----------------------------------------------------
    // FUNÇÕES DO CARRINHO (AJUSTADA PARA FORÇAR O DISPLAY DO CONTADOR)
    // ----------------------------------------------------

    function updateCartDisplay() {
        let totalItems = 0;
        let subtotal = 0;

        for (const id in cart) {
            const item = cart[id];
            totalItems += item.quantity;
            subtotal += item.quantity * item.price;
        }

        itemCountSpan.textContent = `${totalItems} Itens`;
        totalPriceSpan.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;

        if (totalItems > 0) {
            checkoutBar.classList.remove('hidden');
        } else {
            checkoutBar.classList.add('hidden');
        }
        
        document.querySelectorAll('.menu-item').forEach(itemElement => {
            const itemId = itemElement.dataset.id;
            const controls = document.querySelector(`.item-controls[data-item-id="${itemId}"]`);
            const quantitySpan = controls.querySelector('.item-quantity');
            const plusButton = controls.querySelector('.plus');
            const minusButton = controls.querySelector('.minus');

            if (cart[itemId] && cart[itemId].quantity > 0) {
                quantitySpan.textContent = cart[itemId].quantity;
                quantitySpan.classList.remove('hidden');
                // LINHA DE CORREÇÃO: Força o display para garantir que o CSS não o esconda
                quantitySpan.style.display = 'block'; 
                minusButton.classList.remove('hidden');
                
                plusButton.innerHTML = '<i class="fas fa-plus"></i>';
                plusButton.style.padding = '8px 12px';
                plusButton.style.borderRadius = '0 5px 5px 0';
            } else {
                quantitySpan.classList.add('hidden');
                // LINHA DE CORREÇÃO: Esconde quando a quantidade é zero
                quantitySpan.style.display = 'none'; 
                minusButton.classList.add('hidden');
                
                plusButton.textContent = 'ADICIONAR';
                plusButton.style.padding = '8px 10px';
                plusButton.style.borderRadius = '5px';
            }
        });

        updateModalSummary(subtotal);
    }

    function updateModalSummary(subtotal) {
        modalSubtotalSpan.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
        
        let freteTotal = 0;
        if (isDelivery) {
            freteTotal = FRETE;
            modalFreteSummary.classList.remove('hidden');
            modalFreteSpan.textContent = `R$ ${freteTotal.toFixed(2).replace('.', ',')}`;
        } else {
            modalFreteSummary.classList.add('hidden');
        }

        const totalPagar = subtotal + freteTotal;
        modalTotalSpan.textContent = `R$ ${totalPagar.toFixed(2).replace('.', ',')}`;
    }

    menuList.addEventListener('click', (e) => {
        const target = e.target.closest('.control-btn');
        if (!target) return;

        const controls = target.closest('.item-controls');
        const itemId = controls.dataset.itemId;
        const itemElement = target.closest('.menu-item');

        const itemName = itemElement.dataset.name;
        const itemPrice = parseFloat(itemElement.dataset.price);

        if (!cart[itemId]) {
            cart[itemId] = { name: itemName, price: itemPrice, quantity: 0 };
        }

        if (target.classList.contains('plus')) {
            cart[itemId].quantity++;
        } else if (target.classList.contains('minus')) {
            cart[itemId].quantity--;
            if (cart[itemId].quantity <= 0) {
                delete cart[itemId];
            }
        }
        updateCartDisplay();
    });

    // ----------------------------------------------------
    // LÓGICA DO CHECKOUT
    // ----------------------------------------------------

    checkoutButton.addEventListener('click', () => {
        let subtotal = 0;
        for (const id in cart) {
            subtotal += cart[id].quantity * cart[id].price;
        }
        if (subtotal === 0) {
            alert('Seu carrinho está vazio!');
            return;
        }
        updateModalSummary(subtotal);
        checkoutModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; 
    });

    closeBtn.addEventListener('click', () => {
        checkoutModal.classList.add('hidden');
        document.body.style.overflow = 'auto'; 
    });

    window.addEventListener('click', (e) => {
        if (e.target === checkoutModal) {
            checkoutModal.classList.add('hidden');
            document.body.style.overflow = 'auto';
        }
    });
    
    // Função de alternar entrega/retirada (MOSTRA ENDEREÇO FIXO DE RETIRADA)
    function setDeliveryMode(isDel) {
        isDelivery = isDel;
        if (isDelivery) {
            btnDelivery.classList.add('selected');
            btnRetirada.classList.remove('selected');
            deliveryFields.classList.remove('hidden');
            retiradaInfoGroup.classList.add('hidden'); // Oculta retirada
        } else {
            btnDelivery.classList.remove('selected');
            btnRetirada.classList.add('selected');
            deliveryFields.classList.add('hidden');
            retiradaInfoGroup.classList.remove('hidden'); // Mostra retirada
        }
        
        let subtotal = 0;
        for (const id in cart) {
            subtotal += cart[id].quantity * cart[id].price;
        }
        updateModalSummary(subtotal);
    }
    
    btnDelivery.addEventListener('click', () => setDeliveryMode(true));
    btnRetirada.addEventListener('click', () => setDeliveryMode(false));

    pagamentoSelect.addEventListener('change', (e) => {
        trocoGroup.classList.add('hidden');
        cartaoGroup.classList.add('hidden');

        if (e.target.value === 'dinheiro') {
            trocoGroup.classList.remove('hidden');
        } else if (e.target.value === 'cartao') {
            cartaoGroup.classList.remove('hidden');
        }
    });
    
    // ----------------------------------------------------
    // >>> FUNÇÃO DE ENVIO PARA WHATSAPP (VALIDAÇÃO DESATIVADA PARA TESTE) <<<
    // ----------------------------------------------------

    sendWhatsAppButton.addEventListener('click', () => {
        const form = document.getElementById('checkoutForm');
        
        // ** VALIDAÇÃO DESATIVADA (COMENTADA) PARA GARANTIR QUE O ENVIO FUNCIONE **
        // if (!form.checkValidity()) {
        //     form.reportValidity();
        //     return;
        // }
        // ** FIM DO BLOCO COMENTADO **

        // --- 1. Coleta de Dados do Pedido ---
        const nome = document.getElementById('nome').value;
        const telefone = document.getElementById('telefone').value;
        const endereco = document.getElementById('endereco').value;
        const bairro = document.getElementById('bairro').value;
        const complemento = document.getElementById('complemento').value;
        const pagamento = pagamentoSelect.value;
        const tipoCartao = tipoCartaoSelect.value;
        const troco = document.getElementById('troco').value;
        
        let subtotal = 0;
        for (const id in cart) {
            subtotal += cart[id].quantity * cart[id].price;
        }

        const tipoPedido = isDelivery ? 'delivery' : 'retirada';
        const totalPagar = subtotal + (isDelivery ? FRETE : 0);


        // --- 2. Formatação da Mensagem para o WhatsApp ---
        let mensagem = `*Olá, ${RESTAURANT_NAME}! Novo Pedido Chegando! 🚀*\n\n`; 
        mensagem += `*------------------------------*\n`;
        mensagem += `*🛒 ITENS DO PEDIDO*\n`;
        mensagem += `*------------------------------*\n`;
        
        // Lista de Itens
        for (const id in cart) {
            const item = cart[id];
            const precoItemUnitario = item.price.toFixed(2).replace('.', ',');
            const totalItem = (item.quantity * item.price).toFixed(2).replace('.', ',');
            mensagem += `*${item.quantity}x* ${item.name} (R$ ${precoItemUnitario} un.) = R$ ${totalItem}\n`;
        }

        mensagem += `\n*------------------------------*\n`;
        mensagem += `*👤 DADOS DO CLIENTE*\n`;
        mensagem += `*------------------------------*\n`;

        // Dados de Contato e Endereço
        if (tipoPedido === 'retirada') {
            mensagem += `*Tipo:* Retirada no Local\n`;
            mensagem += `*Nome:* ${nome}\n`;
            mensagem += `*Telefone:* ${telefone}\n`;
            // ENDEREÇO DE RETIRADA NO WHATSAPP (FIXO)
            mensagem += `*Endereço de Retirada:* ${ENDERECO_RETIRADA}\n`; 
        } else { // Delivery
            mensagem += `*Tipo:* Delivery\n`;
            mensagem += `*Nome:* ${nome}\n`;
            mensagem += `*Telefone:* ${telefone}\n`;
            
            // Endereço Completo
            mensagem += `*Rua:* ${endereco}\n`;
            mensagem += `*Bairro:* ${bairro}\n`;
            if (complemento) {
                 mensagem += `*Complemento:* ${complemento}\n`;
            }
        }

        mensagem += `\n*------------------------------*\n`;
        mensagem += `*💰 TOTAL E PAGAMENTO*\n`;
        mensagem += `*------------------------------*\n`;
        mensagem += `*Subtotal:* R$ ${subtotal.toFixed(2).replace('.', ',')}\n`;
        
        if (tipoPedido === 'delivery') {
            mensagem += `*Entrega:* R$ ${FRETE.toFixed(2).replace('.', ',')}\n`;
        }
        
        mensagem += `*TOTAL GERAL:* R$ ${totalPagar.toFixed(2).replace('.', ',')}*\n`;
        
        // Forma de Pagamento Detalhe
        let pagamentoDetalhe = pagamento.charAt(0).toUpperCase() + pagamento.slice(1);
        
        if (pagamento === 'cartao') {
            pagamentoDetalhe = `Cartão (${tipoCartao})`;
        } else if (pagamento === 'pix') {
            pagamentoDetalhe = `Pix`;
        } else if (pagamento === 'dinheiro') {
            pagamentoDetalhe = `Dinheiro`;
        }

        mensagem += `*Forma de Pagamento:* ${pagamentoDetalhe}\n`;
        
        // Troco
        if (pagamento === 'dinheiro' && troco) {
             const trocoNum = parseFloat(troco.replace(',', '.'));
            if (trocoNum > totalPagar) {
                mensagem += `*Troco para:* R$ ${trocoNum.toFixed(2).replace('.', ',')}\n`;
            } else {
                mensagem += `*OBS:* Valor do troco não especificado ou menor que o total.\n`;
            }
        }
        
        mensagem += '\n*===========================*\n';

        // --- 3. ENVIO PARA O WHATSAPP ---
        const urlEncodedMessage = encodeURIComponent(mensagem);
        const whatsappUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${urlEncodedMessage}`;
        window.open(whatsappUrl, '_blank');
        
        checkoutModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    });

    // Inicialização
    updateCartDisplay(); 
    setDeliveryMode(isDelivery); 
});