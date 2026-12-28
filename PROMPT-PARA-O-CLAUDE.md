# Prompt para o Claude — BordoCRM / Passeios.com

Cole este texto no Claude junto com o ZIP. Leia também `ESPECIFICACAO.md` e `MODELO-DE-DADOS.md` antes de programar.

## O que eu quero

Continue o sistema **BordoCRM** para a agência **Passeios.com** (passeios de lancha em Angra dos Reis + van de translado). Nome do sistema provisório: **BordoCRM**, tagline “Do primeiro oi até embarcar”. Nome da agência: **Passeios.com** — nunca “Mar Azul” (foi corrigido em 23/12/2026).

**Importante e honesto:** este ZIP **não contém o código-fonte completo** do sistema que roda dentro do Muse — esse código interno não exporta. O ZIP contém tudo que era acessível: especificação completa, modelo de dados, dados de exemplo, identidade/logo, PDF de design original e proposta. Reconstrua/continue o sistema a partir da especificação, sem inventar que canais reais estão ligados.

**Prints das telas:** não foi possível incluir prints conferidos das telas atuais neste ZIP. Use a descrição de cada tela na especificação e o PDF de design original em `referencias/`.

## O que foi pedido (histórico)

1. Sistema operacional profissional de verdade, cara de sistema moderno organizado — primeira versão foi rejeitada como “cara de Canva” (“NAO FICOU COM CARA DE SISTEMA”). Design forte, sem cara de IA, fontes bonitas.
2. Conversas como os apps reais abertos dentro: WhatsApp igual WhatsApp Web, Direct igual Instagram Direct, comentários igual Instagram.
3. Agenda igual Google Agenda em formato/design (“deixa igual google agenda”, “formato design”). Tela **Hoje** é a principal e precisa estar certa.
4. Configurações completas + tema Claro/Escuro/Automático.
5. CRM com vários funis editáveis por objetivo, tags configuráveis, arrastar card (não botão “avançar”), clique curto abre detalhe do lead sobre o funil com “Ver conversa”, descrição interna editável, atribuir vendedora sincronizado CRM ↔ Conversas.
6. Equipe: convite por e-mail, cada pessoa cria o próprio login, permissões limitadas pelo dono — nem todos veem tudo. “Ver como essa pessoa”.
7. Página pública de reserva **separada** do sistema interno, com link pra WhatsApp/Instagram/anúncio: cliente escolhe barco/van, dia, horário livre, pessoas, extras, nome/WhatsApp; segura **2 horas** com sinal de **30%**; código de reserva começando com **PC-**; horário segurado aparece ocupado para outros sem mostrar nome/telefone de ninguém.
8. Van de translado cadastrada na frota: **15 pessoas**, pacotes ida **R$250**, volta **R$250**, dia inteiro **R$800** (editáveis).
9. Financeiro: vendedor de cada venda, comissão dele, qual foi a venda e quanto ficou de lucro pra empresa. Conta: venda − comissão − custos − impostos/taxas = lucro. Resumo e filtro por vendedor, **total sempre no fim da lista**.
10. Robô **Marina** que cota pela agenda real, pré-reserva (30% sinal, 2h de hold) e passa lead quente pra vendedora.

## O que existe hoje (dentro do Muse, modo teste)

- Sistema interno abrindo na tela Hoje (computador e celular), menu completo Operação/Vendas/Gestão/Automação, dados de exemplo editáveis salvos na parte de trás (não é só imagem/front).
- Agenda da frota estilo Google Agenda (Dia/Semana/Mês, mini calendário, colunas por barco), com conflito, marinheiro, manutenção e trava de pré-reserva de 2h.
- Barcos editáveis com foto de exemplo rotulada, van de translado na frota/agenda/ocupação/reserva, filtro Van.
- Conversas WhatsApp/Direct escuros simulados; CRM com funis/tags/arrastar; equipe com convite/permissões simulados; voucher/lembretes; financeiro com vendedor/comissão/lucro (exemplo: vendido R$9.340, comissões R$934, lucro R$8.406, comissão padrão editável de 10%).
- Página pública de reserva separada, testada: cliente reserva, segura 2h, sinal 30% combinado no WhatsApp, código PC-, área do dono só pro dono confirmar sinal/cancelar/liberar.
- **Nada real ligado:** sem WhatsApp real, sem Instagram real, sem Pix real, sem robô de IA real. Tudo teste/simulação. Não afirme o contrário.

## O que falta / corrigir / entregar

1. Veredito visual final da Agenda e da tela Hoje (o dono ainda não aprovou o visual final).
2. Testar com a mão: arrastar card do CRM e arrastar reserva na Agenda (só revisado em código, nunca provado no gesto real).
3. Trocar dados de exemplo por dados reais: agência, barcos, fotos, preços, equipe (ainda não confirmados pelo dono — não inventar).
4. Van de translado confirmada no sistema interno; confirmar também na página pública de reserva.
5. Ligar canais reais **só quando o dono mandar**: WhatsApp via UazAPI/Orkesio (QR não oficial, referência ~R$38/mês até 2 números) e Instagram via Datafy (parceiro Meta, referência ~R$49,90/mês por conta; total referência R$87,90/mês por agência). Conectar fácil dentro de Conversas, parte técnica escondida. Nenhuma conta/token real conectado até aqui.
6. Pagamento real do sinal (Pix) — hoje é combinado no WhatsApp.
7. Nome BordoCRM é provisório: marca/domínio não checados.
8. Link público do sistema interno ainda mostrava versão anterior até sincronizar/publicar a nova.

## Regras que não podem quebrar

- Português simples e direto na interface e nas respostas, sem jargão desnecessário.
- Listas de dinheiro: **total sempre no fim**.
- Não inventar preço, barco, foto, venda, depoimento ou dado real. Exemplo é rotulado como exemplo.
- Não publicar, não gastar, não conectar canal real sem ordem do dono.
- Reserva pública separada do sistema interno; cliente nunca entra no sistema interno.
- Horário segurado aparece ocupado sem expor nome/telefone de outro cliente.
- Pré-reserva só entra nos totais do financeiro depois que o sinal confirma.
- Verificar cada entrega abrindo e clicando (computador e celular) antes de dizer que está pronto. Arquivo existir não é prova.
- Uma amostra/tela aprovada antes de escalar mudanças visuais grandes.

## ATUALIZAÇÃO 2026-12-28 — sistema standalone no pacote
Este pacote agora inclui o sistema FUNCIONANDO em HTML/CSS/JS puro:
- `index.html` — BordoCRM completo (Hoje, Agenda, Barcos+Van, Conversas WhatsApp/Instagram/comentários, CRM funis/tags/arrastar, Reserva, Equipe, Financeiro vendedor/comissão/lucro, Voucher/lembretes, Robô Marina, Configurações claro/escuro/automático), dados de exemplo editáveis salvos em localStorage. Abre com duplo clique ou localhost, sem build.
- `reserva.html` — página pública do cliente (30% sinal, 2h hold, códigos PC-, área do dono).
Continue a partir DESSE código, sem refazer do zero e sem mudar o visual sem ordem. Canais reais (WhatsApp/Instagram/Pix/API Muse) seguem DESLIGADOS — modo de teste. Nenhuma chave/senha vai no código.
