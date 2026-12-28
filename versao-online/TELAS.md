# TELAS.md — BordoCRM (versão publicada, flowcrm-nautico)

Cada tela, janela, botão, filtro e regra, lidos de `client/src/App.tsx`.
Modo de teste: WhatsApp, Instagram, Pix e robô são simulados; nenhum canal real ligado.
Nome da agência nos dados salvos: Passeios.com. Marca do sistema: BordoCRM,
tagline "Do primeiro oi até embarcar."

## Estrutura geral

- Menu lateral azul-marinho (desktop ≥1024px): grupos Operação (Hoje, Agenda, Barcos),
  Vendas (Conversas, CRM, Reserva do cliente), Gestão (Equipe, Financeiro,
  Voucher e lembretes), Automação (Robô Muse), Sistema (Configurações).
  Item ativo com barra teal; recolher/expandir (240px ↔ 72px); rodapé com tema
  dia/noite, configurações, sair da prévia de acesso e conta.
- Topo: breadcrumb agência › tela (≥768px), busca global com Ctrl K (cliente,
  telefone, código, barco, tela ou ação; ↑↓ navega, Enter abre), selo "Modo de teste",
  botão de tema, sino de avisos com contador e menu da conta (Meu perfil,
  Configurações, tema, aparência, sair da prévia, sair).
- Celular (<1024px): barra inferior fixa Hoje, Agenda, Conversas, CRM e Mais.
  "Mais" abre folha com os demais módulos, troca de tema, restaurar dados de
  exemplo e sair da prévia. Menu lateral some; logo vai pro topo.
- Janelas de detalhe: sobem de baixo no celular, painel lateral de 520px no desktop.
- Toast de confirmação no canto inferior direito.
- Permissões cortam o que cada pessoa vê: módulo sem permissão some do menu e
  os dados são filtrados (leads, conversas, reservas e barcos por pessoa).

## Hoje (Dashboard)

- Indicadores clicáveis: embarques hoje, aguardando vendedora, sinais pendentes
  em R$, a receber hoje.
- Gráfico "Reservas · 7 dias" (barras por dia) e "Ocupação de hoje por barco"
  (ocupados/total de pacotes, ou "manutenção").
- "Precisa de atenção agora": pendências com prioridade Alta/Média.
- Lista de embarques/reservas do dia com horário, foto do barco, cliente,
  status e valores; clique abre a reserva na Agenda.
- Funil "Vendas de passeio" resumido e atalhos para os módulos.

## Agenda

- Visões Dia, Semana e Mês estilo Google Agenda; mini-calendário e filtros
  (barcos) na lateral no desktop; no celular filtros em "detalhes" recolhível.
- Grade de horários com blocos coloridos por barco; bloco mostra pacote, cliente,
  status (confirmada, pré-reserva aguardando sinal, bloqueio/manutenção).
- Faixa de preparo/limpeza depois de cada passeio (minutos das regras da agência).
- Arrastar bloco para remarcar (quando pode editar e não é bloqueio).
- Mar ruim: dia marcado com ponto vermelho no mini-calendário e aviso na grade.
- Novo lançamento: pré-reserva (segura pelo tempo da regra), reserva com sinal
  a registrar, ou bloqueio/manutenção; mostra total, sinal e saldo.
- Detalhe da reserva: cliente, telefone, pessoas, barco, pacote, marinheiro
  (troca com checagem de choque de escala), marina, valores, sinal pago,
  confirmar sinal, remarcar (sem custo até o limite de horas, horário antigo só
  libera depois de garantir o novo), cancelar (libera o horário na hora),
  liberar pré-reserva manualmente.
- Regras de choque: pacote que cruza bloqueia o outro no mesmo barco; mesmo
  marinheiro não conduz dois barcos no mesmo horário; barco em manutenção/
  inativo não pode ser oferecido nem reservado; sem marinheiro não confirma.

## Barcos

- Frota com foto (selo "Foto de exemplo" nas de exemplo), nome, modelo, tipo,
  capacidade, marinheiro e reserva, marina, status ativo/manutenção,
  aparece online, robô pode oferecer, dias de operação.
- Filtro por tipo, incluindo Van de translado (15 pessoas; pacotes ida R$250,
  volta R$250, dia inteiro R$800 nos dados de exemplo).
- Cadastro/edição: foto por arquivo ou link (limpar volta à de exemplo),
  inclui, regras, criança conta na capacidade, pets, comida, idade mínima,
  pacotes com nome, início, fim e preço (adicionar/remover pacote).
- Excluir barco (com permissão de excluir).

## Conversas

- Três canais com cara de app real: WhatsApp (verde, bolha enviada #d9fdd3 no
  claro), Instagram Direct e Comentários do Instagram.
- Lista de conversas com não lidas, responsável (robô ou pessoa), busca e filtro
  por canal; conversa aberta com histórico, caixa de mensagem, enviar (simulado),
  assumir conversa, direcionar para vendedora, ver lead no CRM.
- Comentários: responder comentário (simulado).
- Selo de canal conectado em teste / botão conectar abre o assistente de conexão.

## CRM

- Vários funis por objetivo, cada um com dono, cor, objetivo e etapas próprias;
  funil padrão "Vendas de passeio". Criar, duplicar, arquivar, excluir, definir
  padrão e editar etapas (nome, cor, objetivo, tempo máximo parado em horas,
  probabilidade %, tipo aberta/ganha/perdida).
- Quadro Kanban por etapa com arrastar card entre etapas; card mostra cliente,
  canal, interesse, data, pessoas, valor, responsável, tags, temperatura e
  alerta de etapa vencida (tempo parado acima do limite da etapa).
- Filtros: funil, responsável, canal, tag, busca; contadores por etapa.
- Tags editáveis (criar, renomear, cor, excluir): Quente, Aniversário,
  Grupo grande, Já navegou, Pediu desconto, Retorno.
- Novo lead manual (nome, canal, interesse, data, pessoas, valor, responsável, funil).
- Detalhe do lead: resumo, próxima ação, descrição interna editável com
  histórico, linha do tempo, conversa embutida com botão de abrir conversa
  completa, trocar responsável, mover de etapa/funil, follow-up e cadência
  em dias, motivo de perda, tags.
- Automação: pré-reserva, sinal confirmado, cancelamento e robô assumindo movem
  o card pela etapa de papel (system) do funil dele; nunca joga em etapa que
  não existe naquele funil.

### Funis de exemplo e limite de tempo por etapa

Vendas de passeio (padrão, objetivo: fechar com sinal confirmado):
Lead novo 2h/10% · Em atendimento robô 4h/20% · Orçamento enviado 24h/40% ·
Pré-reserva 2h/70% · Negociação vendedora 4h/60% · Confirmada (ganha) ·
Concluída (ganha) · Perdida/Cancelada (perdida).

Eventos e aniversário (dona Priscila): Pedido recebido 2h/10% · Montando
proposta 24h/30% · Proposta enviada 48h/50% · Negociando data e valor 24h/70% ·
Evento fechado (ganha) · Não fechou (perdida).

Pós-venda (dona Camila): Passeio feito 24h/20% · Pedir avaliação 24h/40% ·
Avaliou 72h/60% · Oferecer retorno 168h/75% · Voltou/indicou (ganha) ·
Sem retorno (perdida).

Recuperação (dono Rafael): Não fechou 24h/10% · Primeiro retorno 72h/25% ·
Nova proposta 48h/45% · Negociando 24h/65% · Reativado/fechou (ganha) ·
Desistiu de vez (perdida).

Etapa vencida: lead aberto parado além do limite gera alerta com horas e limite.

## Reserva do cliente

- Visão de quem reserva: escolhe barco/van com foto e preço, dia, pacote/
  horário livre (ocupado aparece bloqueado, sem mostrar quem reservou),
  pessoas, extra opcional, nome e WhatsApp.
- Cria pré-reserva: código gerado, sinal calculado, horário segurado pelo
  tempo da regra, botão para combinar o sinal no WhatsApp.
- Regras: sinal padrão 30% do pacote; extra só entra no sinal se marcado
  "extra no sinal"; pré-reserva segura 2h por padrão (editável de 15min a 48h);
  vencida libera o horário e vira "Pré-reserva expirada".

## Equipe

- Membros com nome, e-mail, função, status ativo/pendente/desativado,
  último acesso; convite por e-mail com função e permissões (simulado:
  janela mostra o e-mail do convite e permite aceitar na simulação).
- Funções: Dono (tudo), Administrador (quase tudo, não exclui equipe nem dono),
  Vendedora (conversas, CRM, agenda, sinal; sem financeiro/configurações/canais),
  Atendimento (canais e CRM; não confirma sinal nem direciona), Financeiro
  (valores/sinais/saldos), Marinheiro (só a escala dele), Somente leitura.
- Permissões por área e ação: áreas Hoje, Agenda, Barcos, WhatsApp, Direct,
  Comentários, CRM, Reserva, Voucher, Equipe, Financeiro, Robô, Configurações,
  Canais; ações Ver, Criar/editar, Excluir, Exportar, Direcionar lead,
  Assumir conversa, Confirmar sinal, Ver valores. Matriz editável por pessoa
  e modelo por função; escopo de leads/conversas: meus ou equipe.
- "Ver como essa pessoa": prévia do sistema com o acesso dela, com botão de sair.
- Vendedoras: online, canais, horário, limite de leads, divisão de leads
  (rodízio por peso), leads abertos; registro de acessos (histórico).

## Financeiro

- Resumo: vendido, comissões, lucro pra empresa, sinais pendentes, a receber.
- Venda por venda: cliente, código, barco, pacote, dia, horário, origem,
  vendedor, comissão dele (%), custos da venda, impostos/taxas, lucro.
- Conta: lucro = valor da venda − comissão − custos − impostos/taxas.
  Comissão padrão 10% (Configurações), editável venda por venda; venda sem
  vendedor é direta, comissão zero; imposto/taxa % das Configurações (padrão 0).
- Resumo por vendedor e filtro por vendedor; total sempre no fim da lista.
- Pré-reserva só entra nos totais depois que o sinal confirma; editar custo,
  vendedor ou comissão recalcula na hora.
- Confirmar sinal e registrar saldo recebido (com permissão).

## Voucher e lembretes

- Bilhete de embarque do cliente: código, barco com foto, dia, horário, marina,
  pessoas, marinheiro, valores e o que falta pagar; QR de exemplo (não escanear).
- Lembretes do passeio e aviso de mar ruim (remarcar sem custo, sinal transferido);
  remarcar e cancelar a partir do voucher.

## Robô Muse

- Atendente automático em teste (nome de exemplo Marina): liga/desliga, canais
  onde atende, roteiro, perguntas frequentes, quando passa para vendedora
  (lead quente, pedido de desconto etc.), o que nunca faz (inventar preço,
  confirmar sem sinal...).
- Teste do robô: conversa simulada cotando pela agenda real da frota, cria
  pré-reserva de verdade no sistema e passa para a vendedora quando esquenta.
- Tom, horário, tempo de retorno, modelo e limite de gasto nas Configurações;
  chave de API só mascarada, nenhuma chave real no código.

## Configurações

Seções com menu próprio (lateral no desktop, rolável no celular) e barra de
alterações pendentes para salvar/descartar:

- Agência: nome, cidade, telefone, logo (arquivo/link), razão social, CNPJ,
  e-mail, site, Instagram, endereço, marina/ponto de embarque, horário.
- Conta/perfil: nome, e-mail, telefone, função, foto; sessões (este aparelho).
- Aparência: tema claro/escuro/automático, agendar noite, densidade
  confortável/compacta, cor de destaque, reduzir movimento, mostrar contadores.
- Reservas: sinal % (0–100), tempo segurando pré-reserva (0,25–48h), preparo/
  limpeza entre passeios (0–180min), remarcação sem custo até X horas antes,
  antecedência mínima, criança conta, pets padrão, políticas de cancelamento,
  reembolso e mar ruim, confirmação manual.
- Pagamentos: chave Pix (exemplo), Pix manual/automático, banco, métodos
  (Pix, cartão, dinheiro), quando paga o saldo, recibo, instruções, taxa %.
- Notificações: por evento (novo lead, aguardando vendedora, pré-reserva
  vencendo, sinal, reserva, mar ruim, manutenção, resumo do dia, escala)
  canais sistema/e-mail/WhatsApp; silêncio 22:00–07:00, resumo 07:30.
- Canais conectados: WhatsApp pela UazAPI e Instagram pela Datafy API,
  assistente de conexão com QR de exemplo (não escanear), status
  desconectado/conectado-teste, permissões Direct/Comentários, custo de
  referência dos canais; nenhum token real, só mascarado.
- Financeiro: comissão padrão %, impostos/taxas %, categorias, dia de fechamento.
- Robô: tom, horário, retorno em minutos, modelo, limite de gasto, chave mascarada.
- Região: português Brasil, real BRL, America/Sao_Paulo, dd/mm/aaaa, 24 horas.
- Segurança: verificação em duas etapas (interruptor de teste).
- Dados: exportar cópia, restaurar backup, restaurar dados de exemplo.

## Servidor (server/src/actions.ts)

- getState: lê o estado salvo (tabela app_state, JSON) ou devolve o exemplo.
- saveState: grava o estado inteiro editado.
- resetExample: volta aos dados de exemplo.
- Banco SQLite via Drizzle; app.db NÃO vai no pacote (dados salvos do dono).
