# Especificação — BordoCRM / Passeios.com

Sistema de operação e vendas para agência de passeios de lancha (Angra dos Reis) + van de translado. Nome do sistema provisório **BordoCRM**, tagline “Do primeiro oi até embarcar”. Agência de exemplo/atual: **Passeios.com** (nunca Mar Azul). Estado atual: modo teste dentro do Muse, dados de exemplo editáveis salvos, **sem WhatsApp/Instagram/Pix/robô reais ligados**.

## Design

- Cara de sistema profissional moderno e organizado, não landing page, não Canva, sem cara de IA. Fontes bonitas.
- Logo escolhida: conceito A editorial premium (BORDO em caixa alta espaçada, CRM pequeno em latão/dourado, linha fina, tagline espaçada) — arquivos em `identidade-v2/`.
- Tema Claro / Escuro / Automático configurável. Conversas WhatsApp/Direct em tema escuro como os apps reais.
- Menu agrupado: Operação / Vendas / Gestão / Automação.
- Funciona em computador e celular.

## Módulos e telas

### 1. Hoje (tela principal)
- 4 números do dia, fila de atenção (o que precisa de ação), próximos embarques.
- É a tela que abre primeiro; precisa estar certa visualmente (veredito final do dono pendente).

### 2. Agenda da frota
- Igual Google Agenda em formato/design: visões Dia/Semana/Mês, mini calendário, colunas por barco/veículo.
- Mostra conflito de horário, marinheiro responsável, manutenção e trava de pré-reserva de 2h.
- Arrastar reserva para remarcar (revisado em código, gesto real ainda não provado).
- Van de translado aparece na agenda e na ocupação do dia.

### 3. Barcos e frota
- Cadastro editável: nome, foto (exemplo rotulada “Foto de exemplo”), capacidade, pacotes/preços editáveis.
- Exemplos usados: Lancha Sereia, Lancha Netuno, Jet Ski, Flyboard.
- **Van de translado:** 15 pessoas, foto de exemplo, pacotes ida R$250 / volta R$250 / dia inteiro R$800, editáveis. Filtro “Van” na tela da frota.

### 4. Conversas
- WhatsApp igual WhatsApp Web aberto dentro do sistema; Instagram Direct igual Direct; comentários igual Instagram.
- Selos de canal no CRM. Conectar canal fácil aqui dentro (QR/login simulados), parte técnica/token escondida em configurações avançadas.
- Canais planejados (não ligados): WhatsApp UazAPI/Orkesio QR não oficial ~R$38/mês até 2 números; Instagram Datafy (parceiro Meta) ~R$49,90/mês por conta. Referência total R$87,90/mês por agência. Cada agência conecta os próprios canais (multi-cliente).

### 5. CRM
- Vários funis editáveis por objetivo (ex.: Vendas de passeio, Eventos e aniversário, Pós-venda, Recuperação), funil por pessoa, duplicar/arquivar/excluir/definir padrão, etapas editáveis.
- Tags configuráveis (botão no CRM e em Configurações > CRM e tags).
- Arrastar card entre etapas (não botão “avançar”). Clique curto abre detalhe do lead sobre o funil, sem sair do CRM: seção “Ver conversa”, descrição interna editável, atribuir vendedora — sincronizado entre CRM e Conversas.
- Leads também vêm de anúncios Meta (planejado).

### 6. Reserva pública (página separada, com link)
- Separada do sistema interno; link para WhatsApp/Instagram/anúncio. Cliente nunca entra no sistema interno.
- Fluxo: escolhe barco/van com foto e preço → dia → horário livre → nº de pessoas → extras → nome e WhatsApp → confirma.
- Segura o horário por **2 horas** com sinal de **30%** (hoje combinado no WhatsApp, sem pagamento real). Código de reserva **PC-####**.
- Horário segurado aparece ocupado para outros, sem mostrar nome/telefone.
- Área do dono (só dono): reservas recebidas, confirmar sinal, cancelar, liberar horário, dados da agência editáveis.
- Exemplo testado: Lancha Netuno, pôr do sol 16h–18h, 3 pessoas, kit aniversário, total R$850, sinal R$210 (30% do pacote; kit fora do sinal).

### 7. Equipe
- Convite por e-mail; cada pessoa cria o próprio login.
- Permissões limitadas pelo dono: nem todos veem tudo.
- “Ver como essa pessoa” para conferir o que cada um enxerga. (Simulado no teste.)

### 8. Financeiro
- Venda por venda: **vendedor, comissão dele, qual foi a venda** (cliente, código, barco/veículo, pacote, dia, horário, origem) e **lucro pra empresa**.
- Conta: valor da venda − comissão do vendedor − custos da venda − impostos/taxas = lucro pra empresa.
- Resumo por vendedor, filtro por vendedor, **total sempre no fim da lista**.
- Editável venda por venda: vendedor, comissão %, custos. Comissão padrão de exemplo: 10% (editável).
- Pré-reserva só entra nos totais depois que o sinal confirma.
- Exemplo atual: vendido R$9.340, comissões R$934, lucro pra empresa R$8.406.

### 9. Voucher e lembretes
- Voucher da reserva confirmada para o cliente.
- Lembretes antes do embarque; tratamento de mar ruim/remarcação (planejado).

### 10. Robô Marina
- Atende no WhatsApp/Instagram, cota pela agenda real (não inventa horário), pré-reserva com 30% de sinal e hold de 2h, passa lead quente para a vendedora.
- Hoje simulado; dono disse que pagaria tokens de API de IA, mas não conectar agora.

### 11. Configurações
- Completas e salvando: agência, CRM e tags, canais (avançado escondido), equipe/permissões, tema Claro/Escuro/Automático.

## O que NÃO está ligado / não existe ainda
- WhatsApp real, Instagram real, Pix/pagamento real, robô de IA real: **desligados**.
- Dados reais de barcos/fotos/preços/equipe: não confirmados.
- Marca/domínio BordoCRM: não checados.
- Código-fonte completo do sistema interno do Muse: **não exporta** e não está neste ZIP.
- Prints conferidos das telas atuais: não incluídos neste ZIP.
