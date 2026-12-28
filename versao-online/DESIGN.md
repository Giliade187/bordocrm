# DESIGN.md — BordoCRM (versão publicada, flowcrm-nautico)

Valores exatos extraídos de `client/src/theme.css` e `client/src/App.tsx` (7.184 linhas).
Nada aqui é estimado: onde o código não fixa medida, está escrito "não fixado no código".

## Fonte

- Inter, via Google Fonts, pesos 400, 500, 600, 700, 800:
  `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap')`
- Corpo: `"Inter", system-ui, -apple-system, "Segoe UI", sans-serif`, 14px,
  `-webkit-font-smoothing: antialiased`, transição de fundo/cor .16s.
- `.font-display`: Inter, letter-spacing -0.01em.
- `.font-num` / `.tabular-nums`: números tabulares (`tnum`), letter-spacing -0.01em.
- Escala tipográfica do tema Tailwind (`@theme`):
  xs 12/16, sm 13/18, base 14/20, lg 16/22, xl 20/26, 2xl 22/28 (tamanho/altura de linha, px).
- Tamanhos usados no App.tsx (contagem de ocorrências): 13px (178), 14px (126),
  12px (101), 12.5px (84), 13.5px (45), 11px (36), 15px (17), 11.5px (12), 16px (10),
  18px (5), 17px (4), 20px (3), 19px (3), 10px (3), 10.5px (3), 9.5px (1), 15.5px (1),
  21px (1, título da tela, leading-7, tracking -0.02em), 26px (1).
- Inputs/select/textarea: 16px no celular, 13px a partir de 1024px (evita zoom no iOS).
- Checkbox/radio: 16×16px, `accent-color: var(--sea)`.

## Cores — claro (`:root`)

| Variável | Hex | Uso |
|---|---|---|
| --bg | #f7f8fa | fundo da página |
| --surface | #ffffff | cartões |
| --surface2 | #f1f4f7 | fundo secundário/hover |
| --elevated | #ffffff | menus flutuantes |
| --text | #101828 | texto principal |
| --dim | #667085 | texto secundário |
| --border | #e4e8ee | bordas |
| --accent | #0b2a3a | destaque |
| --on-accent | #ffffff | texto sobre destaque |
| --primary | #0b2a3a | botão primário |
| --primary-hover | #12394d | hover do primário |
| --primary-text | #ffffff | texto do primário |
| --navy | #0b2233 | menu lateral azul-marinho |
| --navy-text | #c3d2dc | texto do menu |
| --navy-dim | #8299a8 | texto apagado do menu |
| --sea | #0f766e | verde-mar (links de ação, foco, toggle ligado) |
| --deep | #17557f | azul profundo |
| --link | #17557f | links |
| --coral | #e4572e | coral (botão coral, prioridade alta) |
| --amber | #b7791f | âmbar |
| --green / --success | #147a5a | sucesso |
| --danger | #b42318 | erro/excluir |
| --warning-text | #7a5410 | texto de aviso |
| --tint-green | #eaf5f0 | fundo suave verde |
| --tint-amber | #fdf6e0 | fundo suave âmbar |
| --tint-coral | #fff3ee | fundo suave coral |
| --tint-red | #fdf0ef | fundo suave vermelho |
| --tint-blue | #edf3f8 | fundo suave azul |

## Cores — escuro (`:root[data-theme="dark"]` e automático via prefers-color-scheme)

| Variável | Hex |
|---|---|
| --bg | #0b1117 |
| --surface | #121b24 |
| --surface2 | #1b2834 |
| --elevated | #17222d |
| --text | #edf2f7 |
| --dim | #9aa8b5 |
| --border | #243140 |
| --accent | #35b8a6 |
| --on-accent | #06231f |
| --primary | #1d4e63 |
| --primary-hover | #265f78 |
| --primary-text | #ffffff |
| --navy | #0d1822 |
| --navy-text | #c3d2dc |
| --navy-dim | #7d93a5 |
| --sea | #35b8a6 |
| --deep | #6cb3d9 |
| --link | #7cc0e8 |
| --success | #4cc38a |
| --danger | #f87171 |
| --warning-text | #e8c476 |
| --tint-green | #12291f |
| --tint-amber | #2b2410 |
| --tint-coral | #2e1a12 |
| --tint-red | #2e1512 |
| --tint-blue | #13222f |

No escuro, `--coral`, `--amber` e `--green` não são redefinidos (valem os do claro).
Badge de status no escuro: `filter: brightness(1.55) saturate(.82)`.
Seleção de texto: #0f766e33. Foco visível: outline 2px `var(--sea)`, offset 1px, raio 4px.

## Sombras e raio

- `--shadow` claro: `0 1px 2px rgba(16,24,40,.05), 0 1px 3px rgba(16,24,40,.04)`
- `--shadow-lg` claro: `0 12px 32px -8px rgba(16,24,40,.22), 0 4px 12px rgba(16,24,40,.10)`
- `--shadow` escuro: `0 1px 2px rgba(0,0,0,.35)`
- `--shadow-lg` escuro: `0 16px 40px -8px rgba(0,0,0,.6), 0 4px 12px rgba(0,0,0,.4)`
- `--radius`: 10px. Cartões usam `rounded-[10px]` (22 ocorrências).
- Raios no App.tsx: rounded-full 128, rounded-lg 80, rounded-md 62, rounded-xl 5,
  rounded-[10px] 22, rounded-[6px] 1 (bloco da agenda), rounded-[4px] 2,
  rounded-[3px] 6, rounded-[2px] 4, rounded-[20px] 1, rounded-2xl 1.
- Bloco de reserva na agenda: sombra própria `0 1px 2px rgba(16,24,40,.18)`.

## Conversas nativas (WhatsApp / Instagram Direct)

Claro WhatsApp: surface #ffffff, panel #f0f2f5, hover #f5f6f6, text #111b21,
dim #667781, border #e9edef, bolha recebida #ffffff, bolha enviada #d9fdd3,
input #ffffff, área #efeae2, aviso #fdf3c6, chip #ffffff,
info-bg #fff8e6, info-text #5b4a1f, info-border #c9a94e,
remetente #128c7e, remetente2 #c74a26.
Claro Direct: panel #efefef, hover #fafafa, text #262626, dim #737373,
border #dbdbdb, bolha recebida #efefef, área #ffffff.
Escuro WhatsApp: surface #111b21, panel/hover #202c33, text #e9edef, dim #8696a0,
border #222d34, bolha recebida #202c33, enviada #005c4b, input #2a3942,
área #0b141a, aviso/chip #182229, info-bg #2b2410, info-text #e8c476,
info-border #6b5a26, remetente #6ee7c8, remetente2 #ffb59d.
Escuro Direct: surface/input/área #000000, panel/bolha recebida/aviso/chip #262626,
hover #1a1a1a, text #f5f5f5, dim #a8a8a8, border #262626.

## Cores fixas no App.tsx (fora das variáveis)

- Barcos: Sereia #E4572E, Netuno #275E8F, Jet Ski #C98A12, Flyboard #7A4E9E,
  Van #147A5A, padrão #146C94.
- Indicador do item ativo do menu: barra #2dd4bf, 3px de largura, altura h-6 (24px), top 1.5.
- Botão coral: fundo #e4572e, hover #cf4a24, texto branco.
- Botão "Sair da prévia": fundo #b7791f, hover #9c671a.
- Agenda (estilo Google): aba ativa fundo #1a73e826, texto #1a73e8;
  ponto de mar ruim #ea4335.
- Badge padrão: texto/fundo #61747A (fundo com alfa `1c`).
- Tags CRM: Quente #E4572E, Aniversário #D62976, Grupo grande #7A4E9E,
  Já navegou #147A5A, Pediu desconto #B7791F, Retorno #146C94.
- Etapas e funis: cores por etapa no TELAS.md (ex.: #0F766E, #128C7E, #146C94,
  #B7791F, #C65D3B, #147A5A, #073B4C, #B42318).
- Selo "Foto de exemplo": fundo black/55, texto branco 10px semibold.
- Overlay de janela: black/45. Toast e menus: fundo --elevated, sombra --shadow-lg.

## Medidas de estrutura (App.tsx)

- Menu lateral (desktop, ≥1024px `lg`): fixo à esquerda (`sticky top-0 h-dvh`),
  largura 240px aberto, 72px recolhido, transição de largura 150ms,
  fundo --navy, texto --navy-text. Some abaixo de lg.
- Logo da agência no menu: altura 32px (h-8), largura máx. 150px; no topo celular
  altura 28px (h-7), máx. 110px. Tela de carregamento: logo w-72 (288px).
- Navegação do menu: padding px-2 py-2, rolagem própria.
- Topo: barra h-14 (56px), padding px-3 / sm:px-5, gap 2 / sm:gap-3.
- Busca global: altura 36px (h-9), largura total até 340px, raio lg, borda --border,
  fundo --bg, texto 13px; selo "Ctrl K" 11px semibold (some no celular pequeno).
- Menu de avisos: largura min(340px, 88vw); menu da conta: min(280px, 88vw);
  ambos rounded-xl, top-11.
- Conteúdo principal: px-3 / sm:px-5, pt-4, pb-24 no celular, lg:pb-8.
  Largura máxima do conteúdo: não fixada no código (ocupa o espaço ao lado do menu).
- Barra inferior do celular (<lg): fixa embaixo, fundo --navy, borda superior white/10,
  safe-area; cada botão min-height 58px, texto 12px bold, ícone 17px.
- Busca global (Ctrl K): janela max-w 560px, rounded-2xl, abre a 10dvh do topo,
  lista max-height 52dvh; rodapé 12px.
- Janela lateral (Modal): no celular sobe de baixo, max-height 92dvh, rounded-t-2xl;
  no desktop (≥640px) painel à direita largura 520px, máx. 92vw, altura total;
  padding p-4, título 16px semibold, botão fechar circular com ícone X 18px.
- Toast: fixo, bottom-20/right-3 no celular, lg:bottom-5/lg:right-5,
  rounded-xl, px-3.5 py-2.5, texto 13px, ícone Check 17px.
- Configurações: grade lg 224px + 1fr, menu de seções sticky top 76px,
  conteúdo max-w 880px; barra de alterações pendentes sticky bottom-20 / lg:bottom-4.
- Hoje: indicadores grade 2 colunas (celular) / 4 (lg), células px-4 py-3.5;
  gráfico "Reservas · 7 dias" barras largura máx. 34px, altura até 64px, rounded-t 4px;
  ocupação: nome do barco 104px, contagem 86px; foto do barco na lista h-10 w-16 (40×64px).
- Agenda: coluna de horários 52px; mini-calendário/filtros 228px (desktop);
  grade da semana largura mínima 680px (rola de lado no celular);
  célula do mês min-height 76px / sm:104px; título do período 17px / sm:19px;
  abas Dia/Semana/Mês min-height 36px, px-3.5/sm:px-4, 13px semibold;
  bloco de reserva rounded 6px, px-1.5 py-1, altura mínima 22px (calHeight),
  faixa de preparo altura mínima 8px.
- Tabelas: `border-collapse: collapse`; texto 13px; largura mínima 480px na tabela
  de Configurações; densidade compacta: célula td padding vertical .38rem;
  confortável: .72rem.
- Cartão (Card): rounded 10px, borda --border, fundo --surface, padding p-3.5 (14px),
  sombra --shadow.
- Botão (Btn): min-height 36px (min-h-9), px-3 py-1.5, texto 13px semibold,
  raio lg, gap 1.5; tipos primary/coral/ghost/danger; desativado opacity 40%.
  Base global: button/select/summary e inputs min-height 2.25rem (36px).
- Campo (inputCls): largura total, rounded-md, borda --border, px-2.5 py-1.5,
  texto 13px, foco borda --link + anel 2px #0f766e2e.
  Rótulo 12px semibold cor --dim.
- Toggle: trilha h-6 w-11 (24×44px) rounded-full, bolinha 16px, ligada fundo --sea.
- Badge: rounded-full, px-2 py-0.5, texto 11px semibold, leading-4.
- Barra de rolagem: fina, 8px, polegar --border rounded 8px.
- Movimento reduzido: `data-motion="reduzido"` ou prefers-reduced-motion zera
  transições/animações. Transições padrão: cores .14s; fundo do corpo .16s;
  botão ativo desce 0.5px.
- Impressão: fundo branco, texto #101828, dim #475467, borda #d0d5dd.

## Ícones

Biblioteca lucide-react (tarball local da plataforma, ver README). Importados no App.tsx:
Anchor, Archive, ArrowDown, ArrowLeft, ArrowLeftRight, ArrowUp, Bell, CalendarClock,
Copy, Pencil, Target, Bot, Building2, CalendarDays, Camera, Check, CheckCheck,
ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Clock, Compass, CreditCard,
Download, Globe, GripVertical, Heart, Image (ImageIcon), Info, Instagram, KeyRound,
LayoutDashboard, LogOut, MessageCircle, Mic, Monitor, Moon, MoreHorizontal,
MoreVertical, Palette, PanelLeft, Paperclip, Pause, Phone, Play, Plus, QrCode,
RefreshCw, RotateCcw, Search, Send, Settings, ShieldCheck, Ship, Smile, Sparkles,
Sun, Tag, Ticket, Trash2, Unlink, Upload, Video, TriangleAlert, UserRound, Users,
Wallet, Waves, X, Eye, Mail, UserPlus, Lock, History, Ban.

Tamanhos usados (contagem): 16px (88), 15px (76), 17px (24), 14px (19), 18px (15),
13px (14), 19px (8), 20px (7), 22px (5), 21px (4), 24px (3), 23px (2), 12px (2),
52px (2), 44px (1), 34px (1), 26px (1), 11px (1).
Menu lateral: ícones 16px. Barra inferior celular: 17px. Topo: busca 15px,
sino 16px, tema/conta 17px. Canal: Instagram/Sparkles/Compass/MessageCircle 15px.

## Imagens (client/src/assets)

- bordocrm-a-editorial-claro.png / bordocrm-a-editorial-escuro.png — logo BordoCRM claro/escuro.
- barco-sereia.jpg, barco-netuno.jpg, barco-jetski.jpg, barco-flyboard.jpg,
  van-translado.jpg — fotos de exemplo da frota (selo "Foto de exemplo" quando é a de exemplo).
- icon.webp na raiz — ícone do app.
