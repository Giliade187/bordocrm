# Modelo de dados — BordoCRM / Passeios.com

Modelo proposto a partir do comportamento do sistema em teste. IDs estáveis, valores em centavos ou decimal BRL, datas com fuso America/Sao_Paulo.

## Entidades

### Agencia
`id, nome ("Passeios.com"), logo, whatsapp, instagram, endereco, tema (claro|escuro|automatico), configuracoes`

### UsuarioEquipe
`id, agencia_id, nome, email, papel (dono|vendedora|operacao|financeiro), permissoes[], convite_status (convidado|ativo), comissao_padrao_percentual`

### Veiculo (barco ou van)
`id, agencia_id, tipo (lancha|jet_ski|flyboard|van), nome, foto_url, foto_exemplo (bool), capacidade_pessoas, ativo, observacoes`
- Van de translado: tipo `van`, capacidade 15.

### Pacote
`id, veiculo_id, nome, duracao_horas, preco, inclui[], ativo`
- Van: Ida R$250, Volta R$250, Dia inteiro R$800.

### Extra
`id, nome, preco, entra_no_sinal (bool)` — ex.: kit aniversário fora do sinal.

### Lead / Cliente
`id, agencia_id, nome, whatsapp, instagram, origem (whatsapp|instagram|anuncio_meta|reserva_publica|indicacao), tags[], descricao_interna, vendedor_id, funil_id, etapa_id, criado_em`

### Funil / Etapa / Tag
`Funil: id, nome, objetivo, padrao, arquivado`
`Etapa: id, funil_id, nome, ordem`
`Tag: id, nome, cor`

### Conversa / Mensagem
`Conversa: id, lead_id, canal (whatsapp|instagram_direct|instagram_comentario), status, vendedor_id, ultima_mensagem_em`
`Mensagem: id, conversa_id, autor (cliente|vendedor|robo_marina), texto, anexos[], enviada_em, lida`

### Reserva
`id, codigo ("PC-1001"), agencia_id, veiculo_id, pacote_id, extras[], cliente_nome, cliente_whatsapp, data, hora_inicio, hora_fim, pessoas, valor_total, sinal_percentual (30), sinal_valor, status (pre_reserva|confirmada|cancelada|concluida|remarcada), hold_expira_em (criado_em + 2h), vendedor_id, origem, marinheiro_id, observacoes`
- Regra: pré-reserva bloqueia o horário até `hold_expira_em`; expirada sem sinal, libera.
- Regra: conflito = mesmo veículo com horários sobrepostos em pré-reserva válida ou confirmada; manutenção também bloqueia.

### Manutencao / BloqueioAgenda
`id, veiculo_id, inicio, fim, motivo`

### Venda / Financeiro
`id, reserva_id, vendedor_id, valor_venda, comissao_percentual, comissao_valor, custos, impostos_taxas, lucro_empresa, status (aguardando_sinal|confirmada|paga), criado_em`
- `comissao_valor = valor_venda × comissao_percentual`
- `lucro_empresa = valor_venda − comissao_valor − custos − impostos_taxas`
- Só entra nos totais quando o sinal está confirmado.
- Totais sempre exibidos no fim da lista; resumo agrupado por vendedor.

### Voucher / Lembrete
`Voucher: id, reserva_id, codigo, emitido_em, enviado_por`
`Lembrete: id, reserva_id, tipo (vespera|dia|mar_ruim), agendado_para, enviado_em, canal`

### CanalConectado
`id, agencia_id, tipo (whatsapp_uazapi|instagram_datafy), status (desconectado|conectando|conectado), identificador_conta` — sem token em texto puro no front; segredo só no servidor. Hoje: todos desconectados (teste).

## Regras de negócio resumidas
1. Sinal padrão 30% do pacote; extras podem ficar fora do sinal.
2. Hold de pré-reserva: 2 horas.
3. Códigos de reserva começam com `PC-`.
4. Página pública nunca expõe nome/telefone de outro cliente; horário ocupado é só “ocupado”.
5. Permissão por usuário: nem todos veem tudo; financeiro e configurações restritos ao dono por padrão.
6. Robô Marina cota só pela agenda real e passa lead quente pra vendedora.
