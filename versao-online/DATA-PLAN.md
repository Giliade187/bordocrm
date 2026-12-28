# Data Plan

No external data sources for system data: the artifact is populated by user input and its own actions (example simulation data, editable).

## Example boat photos (simulation)
Real photos found via image search, downloaded and owned as build-time assets in `client/src/assets/`, shown marked "Foto de exemplo" and replaceable in the boat registration:
- Lancha Sereia (`barco-sereia.jpg`) — source page: https://www.voguer.com.br/barcos/brasil/rio-de-janeiro/angra-dos-reis/intermarine75
- Lancha Netuno (`barco-netuno.jpg`) — source page: https://theabroadguide.com/explore-corfu-north-east-coast/
- Jet Ski Yamaha VX (`barco-jetski.jpg`) — source page: https://www.hippopx.com/da/free-photo-ogyoc
- Flyboard (`barco-flyboard.jpg`) — source page: https://jetskidubai.tours/
- Van de translado (`van-translado.jpg`, frota junto dos barcos, pedido do dono 2026-12-23; agência de exemplo renomeada para Passeios.com no mesmo dia) — source page: https://www.luvianatransfer.com.br/

## Equipe, permissões e canais (decisão do usuário, 2026-12-17)
- Equipe: convite por e-mail com login próprio por pessoa, limitado às permissões que o dono libera (funções Dono, Administrador, Vendedora, Atendimento, Financeiro, Marinheiro, Somente leitura + personalizada). Simulação: nenhum e-mail real, senha não guardada. Exemplos editáveis: Camila (vendedora, só leads dela, sem financeiro), Priscila, Rafael (atendimento), Jorge (marinheiro, só escala), Paula (financeiro).
- Canais por agência cliente, modo teste honesto: WhatsApp via UazAPI (Orkesio), QR Code, não oficial com risco de banimento, referência R$ 38/mês até 2 números; Instagram via Datafy API, parceiro oficial Meta, conta profissional sem página do Facebook, referência R$ 49,90/mês por conta com 7 dias de teste. Total de referência R$ 87,90/mês por agência. Valores informados pelo usuário na decisão de configuração; podem mudar. Tokens só mascarados na simulação; na ligação real, cofre seguro no servidor. Nenhuma conexão ou mensagem real.

## Financeiro por venda (pedido do dono, 2026-12-24)
- Cada reserva guarda vendedor, comissão % e custos da venda, editáveis no Financeiro. Vendedor vem do responsável do lead/distribuição; sem vendedor = venda direta, sem comissão.
- Lucro pra empresa = valor da venda − comissão do vendedor − custos da venda − impostos/taxas (% das Configurações). Comissão e lucro só entram nos totais com a venda confirmada (sinal pago).
- Comissão padrão de exemplo: 10%, editável no Financeiro e nas Configurações; pode ser aplicada a todas as vendas ou ajustada venda por venda.
