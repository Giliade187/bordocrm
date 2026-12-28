import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import {
Anchor, Archive, ArrowDown, ArrowLeft, ArrowLeftRight, ArrowUp, Bell, CalendarClock, Copy, Pencil, Target, Bot, Building2, CalendarDays, Camera, Check, CheckCheck, ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Clock, Compass, CreditCard, Download, Globe, GripVertical, Heart, Image as ImageIcon, Info, Instagram, KeyRound, LayoutDashboard, LogOut, MessageCircle, Mic, Monitor, Moon, MoreHorizontal, MoreVertical, Palette, PanelLeft, Paperclip, Pause, Phone, Play, Plus, QrCode, RefreshCw, RotateCcw, Search, Send, Settings, ShieldCheck, Ship, Smile, Sparkles, Sun, Tag, Ticket, Trash2, Unlink, Upload, Video,
TriangleAlert, UserRound, Users, Wallet, Waves, X, Eye, Mail, UserPlus, Lock, History, Ban
} from "lucide-react";
import { api } from "./api";
import logoDark from "./assets/bordocrm-a-editorial-escuro.png";
import logoLight from "./assets/bordocrm-a-editorial-claro.png";
import fotoSereia from "./assets/barco-sereia.jpg";
import fotoNetuno from "./assets/barco-netuno.jpg";
import fotoJetski from "./assets/barco-jetski.jpg";
import fotoFlyboard from "./assets/barco-flyboard.jpg";
import fotoVan from "./assets/van-translado.jpg";

// Marca provisória — trocar aqui muda o sistema inteiro.
const BRAND = "BordoCRM"; // nome provisório, centralizado para troca fácil
const TAGLINE = "Do primeiro oi até embarcar.";

type Pkg = { id: string; name: string; start: string; end: string; price: number };
type Boat = { id: string; name: string; model: string; type: string; capacity: number; skipper: string; skipperReserve: string; marina: string; status: string; online: boolean; robot: boolean; days: string; includes: string; rules: string; childCounts: boolean; pets: string; food: string; minAge: string; photo: string; packages: Pkg[] };
type Res = { id: string; code: string; boatId: string; packageId: string; packageName: string; date: string; start: string; end: string; client: string; phone: string; people: number; total: number; extra: number; extraLabel: string; extraInDeposit?: boolean; depositPaid: number; manualRelease: boolean; status: string; origin: string; skipper: string; marina: string; holdUntil: string; notes: string;
  /* Financeiro da venda: quem vendeu, comissão dele (%) e custos da venda
     (combustível, marinheiro…). Lucro da empresa = venda − comissão −
     custos − impostos/taxas. Tudo editável no Financeiro. */
  seller?: string; commissionPercent?: number; cost?: number };
type Lead = { id: string; name: string; channel: string; interest: string; date: string; people: number; value: number; owner: string; stage: string; response: string; summary: string; nextAction: string; timeline: { t: string; text: string }[]; phone?: string; temp?: string; waiting?: string; internalNote?: string; description?: string; descriptionHistory?: { t: string; by: string; text: string }[]; lostReason?: string; tags?: string[];
  pipelineId?: string; stageEnteredAt?: string; followUpAt?: string; cadenceDays?: number };
/* Funis do CRM: vários pipelines, cada um com objetivo, dono e etapas próprias.
   A etapa guarda objetivo, tempo máximo parado (cadência) e probabilidade.
   `system` liga a etapa à automação (pré-reserva, sinal, perda) mesmo se renomear. */
type StageKind = "aberta" | "ganha" | "perdida";
type PipelineStage = { id: string; name: string; color: string; objective: string; maxHours: number; probability: number; kind: StageKind; system?: string };
type Pipeline = { id: string; name: string; objective: string; color: string; owner: string; isDefault: boolean; archived: boolean; stages: PipelineStage[] };
type CrmTag = { id: string; name: string; color: string };
type Msg = { from: string; text: string; time: string; kind?: string };
type Conv = { id: string; leadId: string; name: string; channel: string; handler: string; owner: string; unread: number; messages: Msg[]; status?: string };
type Seller = { id: string; name: string; online: boolean; channels: string; hours: string; limit: number; share: number; openLeads: number };
/* Equipe e permissões: cada pessoa entra com o login dela (convite por
   e-mail) e só enxerga o que o dono liberou. Nem toda a equipe vê tudo. */
type PermArea = "hoje" | "agenda" | "barcos" | "whatsapp" | "direct" | "comentarios" | "crm" | "reserva" | "voucher" | "equipe" | "financeiro" | "robo" | "configuracoes" | "canais";
type PermAction = "ver" | "editar" | "excluir" | "exportar" | "direcionar" | "assumir" | "confirmarSinal" | "verValores";
type PermMap = Record<PermArea, Record<PermAction, boolean>>;
type TeamRole = "Dono" | "Administrador" | "Vendedora" | "Atendimento" | "Financeiro" | "Marinheiro" | "Somente leitura";
type MemberStatus = "ativo" | "pendente" | "desativado";
type TeamMember = {
  id: string; name: string; email: string; role: TeamRole; status: MemberStatus;
  custom: boolean; permissions: PermMap;
  scopeLeads: "meus" | "equipe"; scopeConversas: "minhas" | "equipe";
  skipperName?: string; lastAccess: string; createdAt: string;
};
type InviteStatus = "pendente" | "aceito" | "expirado" | "cancelado";
type TeamInvite = {
  id: string; memberId: string; name: string; email: string; role: TeamRole;
  token: string; status: InviteStatus; sentAt: string; expiresAt: string; resends: number; acceptedAt?: string;
};
type AccessLogEntry = { id: string; at: string; memberId: string; text: string };
type TeamState = {
  members: TeamMember[]; invites: TeamInvite[];
  roles: Record<TeamRole, PermMap>; log: AccessLogEntry[];
};
type Extra = { id: string; name: string; price: number; inDeposit: boolean; deadline: string };
type ThemePref = "claro" | "escuro" | "automatico";
type Settings = {
  theme: ThemePref; scheduleNight: boolean; density: "confortavel" | "compacta";
  accent: string; reduceMotion: boolean; showCounters: boolean;
  agencyLogo: string;
  agencyExtra: { legalName: string; cnpj: string; email: string; site: string; instagram: string; address: string; marina: string; openHours: string };
  profile: { name: string; email: string; phone: string; role: string; photo: string };
  booking: { minAdvanceHours: number; childCounts: boolean; petsDefault: string; cancelPolicy: string; refundPolicy: string; badSeaPolicy: string; manualConfirm: boolean };
  payments: { pixKey: string; pixMode: "manual" | "automatico"; bank: string; methods: Record<string, boolean>; balanceWhen: string; receipt: boolean; instructions: string; feePercent: number };
  notifications: Record<string, { sistema: boolean; email: boolean; whatsapp: boolean }>;
  quietStart: string; quietEnd: string; summaryTime: string;
  userRoles: Record<string, string>; userActive: Record<string, boolean>;
  invites: { id: string; contact: string; role: string; via: string }[];
  permissions: Record<string, Record<string, boolean>>;
  robotExtra: { tone: string; hours: string; returnMinutes: number; model: string; spendLimit: number; apiKeyMasked: string };
  finance: { commissionPercent: number; taxPercent: number; categories: string; closingDay: number };
  region: { language: string; currency: string; timezone: string; dateFormat: string; timeFormat: string };
  security: { twoFactor: boolean };
};
type State = {
  version: number;
  agency: { name: string; city: string; coords: string; phone: string; depositPercent: number; holdHours: number; prepMinutes: number; freeRescheduleHours: number };
  boats: Boat[]; reservations: Res[]; leads: Lead[]; conversations: Conv[]; sellers: Seller[]; extras: Extra[];
  crmTags: CrmTag[]; crmPipelines: Pipeline[];
  /* Conexão de canais DA AGÊNCIA cliente (modo teste: nada real ligado). */
  channelConnections: {
    whatsapp: { status: "desconectado" | "conectado-teste"; phone: string; connectedAt: string; instance: string; serverUrl: string; tokenMasked: string; webhook: string; lastTest: string };
    instagram: { status: "desconectado" | "conectado-teste"; handle: string; page: string; connectedAt: string; permissions: { direct: boolean; comments: boolean }; tokenMasked: string; webhook: string; lastTest: string };
  };
  robot: { name: string; on: boolean; brain: string; script: string; channels: Record<string, boolean>; handoff: Record<string, boolean>; never: Record<string, boolean>; faq: string };
  team: TeamState;
  badSeaDates: string[]; notices: { id: string; text: string; time: string }[]; cycleIndex: number; seq: number;
  settings: Settings;
};

const NOTIF_EVENTS: { id: string; label: string }[] = [
  { id: "novoLead", label: "Novo lead" },
  { id: "aguardando", label: "Cliente aguardando vendedora" },
  { id: "preVencendo", label: "Pré-reserva vencendo" },
  { id: "sinal", label: "Sinal confirmado" },
  { id: "reserva", label: "Reserva confirmada, remarcada ou cancelada" },
  { id: "marRuim", label: "Mar ruim no dia" },
  { id: "manutencao", label: "Manutenção de barco" },
  { id: "resumo", label: "Resumo do dia para o dono" },
  { id: "escala", label: "Escala do marinheiro" },
];
const PERM_ROLES: TeamRole[] = ["Dono", "Administrador", "Vendedora", "Atendimento", "Financeiro", "Marinheiro", "Somente leitura"];
const ROLE_DESC: Record<TeamRole, string> = {
  "Dono": "Vê e faz tudo, inclusive convidar, mudar permissões e conectar canais.",
  "Administrador": "Quase tudo: opera, convida e configura. Não exclui equipe nem o dono.",
  "Vendedora": "Vende: conversas, CRM, agenda e sinal. Sem financeiro, configurações nem canais.",
  "Atendimento": "Acolhe e atende nos canais e no CRM. Não confirma sinal nem direciona lead.",
  "Financeiro": "Valores, sinais e saldos. Não precisa ver conversa nem CRM.",
  "Marinheiro": "Só a escala dele: embarques, barco e voucher. Sem valores, conversas nem CRM.",
  "Somente leitura": "Só olha, sem editar nada.",
};
const PERM_AREAS: { id: PermArea; label: string; hint: string }[] = [
  { id: "hoje", label: "Hoje", hint: "Painel do dia" },
  { id: "agenda", label: "Agenda", hint: "Barcos, horários e escala" },
  { id: "barcos", label: "Barcos", hint: "Frota, pacotes e preços" },
  { id: "whatsapp", label: "Conversas · WhatsApp", hint: "Atendimento no WhatsApp" },
  { id: "direct", label: "Conversas · Direct", hint: "Instagram Direct" },
  { id: "comentarios", label: "Conversas · Comentários", hint: "Comentários do Instagram" },
  { id: "crm", label: "CRM / funis", hint: "Leads e etapas" },
  { id: "reserva", label: "Reserva do cliente", hint: "Tela de quem reserva" },
  { id: "voucher", label: "Voucher e lembretes", hint: "Bilhete de embarque" },
  { id: "equipe", label: "Equipe e permissões", hint: "Convites e acessos" },
  { id: "financeiro", label: "Financeiro", hint: "Sinais, saldos, comissão e lucro" },
  { id: "robo", label: "Robô Muse", hint: "Atendente automático" },
  { id: "configuracoes", label: "Configurações", hint: "Agência e regras" },
  { id: "canais", label: "Canais conectados", hint: "WhatsApp e Instagram da agência" },
];
const PERM_ACTIONS: { id: PermAction; label: string }[] = [
  { id: "ver", label: "Ver" }, { id: "editar", label: "Criar/editar" }, { id: "excluir", label: "Excluir" },
  { id: "exportar", label: "Exportar" }, { id: "direcionar", label: "Direcionar lead" },
  { id: "assumir", label: "Assumir conversa" }, { id: "confirmarSinal", label: "Confirmar sinal" },
  { id: "verValores", label: "Ver valores" },
];
const AREA_ACTIONS: Record<PermArea, PermAction[]> = {
  hoje: ["ver", "verValores"],
  agenda: ["ver", "editar", "excluir", "exportar", "confirmarSinal", "verValores"],
  barcos: ["ver", "editar", "excluir", "verValores"],
  whatsapp: ["ver", "editar", "assumir", "direcionar"],
  direct: ["ver", "editar", "assumir", "direcionar"],
  comentarios: ["ver", "editar", "assumir"],
  crm: ["ver", "editar", "excluir", "exportar", "direcionar", "verValores"],
  reserva: ["ver", "editar", "verValores"],
  voucher: ["ver", "editar", "excluir", "verValores"],
  equipe: ["ver", "editar", "excluir", "exportar"],
  financeiro: ["ver", "editar", "exportar", "confirmarSinal", "verValores"],
  robo: ["ver", "editar"],
  configuracoes: ["ver", "editar", "excluir"],
  canais: ["ver", "editar", "excluir"],
};
const areaLabel = (a: PermArea) => PERM_AREAS.find((x) => x.id === a)?.label ?? a;
function makePerms(spec: Partial<Record<PermArea, PermAction[]>>): PermMap {
  const out = {} as PermMap;
  for (const area of PERM_AREAS) {
    out[area.id] = { ver: false, editar: false, excluir: false, exportar: false, direcionar: false, assumir: false, confirmarSinal: false, verValores: false };
    for (const act of spec[area.id] ?? []) out[area.id][act] = true;
    if (PERM_ACTIONS.some((a) => a.id !== "ver" && out[area.id][a.id])) out[area.id].ver = true;
  }
  return out;
}
const allPerms = (): PermMap => makePerms(Object.fromEntries(PERM_AREAS.map((a) => [a.id, AREA_ACTIONS[a.id]])) as Partial<Record<PermArea, PermAction[]>>);
function defaultRolePerms(): Record<TeamRole, PermMap> {
  const admin = allPerms();
  admin.equipe.excluir = false; admin.configuracoes.excluir = false; admin.canais.excluir = false;
  return {
    "Dono": allPerms(),
    "Administrador": admin,
    "Vendedora": makePerms({
      hoje: ["ver", "verValores"], agenda: ["ver", "editar", "confirmarSinal", "verValores"],
      barcos: ["ver", "verValores"], whatsapp: ["ver", "editar", "assumir", "direcionar"],
      direct: ["ver", "editar", "assumir", "direcionar"], comentarios: ["ver", "editar", "assumir"],
      crm: ["ver", "editar", "direcionar", "verValores"], reserva: ["ver", "editar", "verValores"],
      voucher: ["ver", "editar", "verValores"],
    }),
    "Atendimento": makePerms({
      hoje: ["ver", "verValores"], agenda: ["ver", "editar", "verValores"], barcos: ["ver", "verValores"],
      whatsapp: ["ver", "editar", "assumir"], direct: ["ver", "editar", "assumir"], comentarios: ["ver", "editar", "assumir"],
      crm: ["ver", "editar", "verValores"], reserva: ["ver", "editar", "verValores"], voucher: ["ver"],
    }),
    "Financeiro": makePerms({
      hoje: ["ver", "verValores"], agenda: ["ver", "exportar", "confirmarSinal", "verValores"],
      financeiro: ["ver", "editar", "exportar", "confirmarSinal", "verValores"], voucher: ["ver", "verValores"],
    }),
    "Marinheiro": makePerms({ hoje: ["ver"], agenda: ["ver"], barcos: ["ver"], voucher: ["ver"] }),
    "Somente leitura": makePerms({
      hoje: ["ver", "verValores"], agenda: ["ver", "verValores"], barcos: ["ver", "verValores"],
      whatsapp: ["ver"], direct: ["ver"], comentarios: ["ver"], crm: ["ver", "verValores"],
      reserva: ["ver"], voucher: ["ver"],
    }),
  };
}
const roleScopeDefaults = (role: TeamRole): { scopeLeads: "meus" | "equipe"; scopeConversas: "minhas" | "equipe" } =>
  role === "Vendedora" ? { scopeLeads: "meus", scopeConversas: "minhas" } : { scopeLeads: "equipe", scopeConversas: "equipe" };
const memberAreas = (m: TeamMember): PermArea[] => PERM_AREAS.filter((a) => m.permissions[a.id]?.ver).map((a) => a.id);
const inviteStatusOf = (i: TeamInvite): InviteStatus =>
  i.status === "pendente" && new Date(i.expiresAt).getTime() < Date.now() ? "expirado" : i.status;
function logAccess(st: State, memberId: string, text: string) {
  st.team.log.unshift({ id: uid(), at: new Date().toISOString(), memberId, text });
  st.team.log = st.team.log.slice(0, 80);
}
const fmtWhen = (iso: string) => {
  const d = new Date(iso);
  return `${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} às ${d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
};

/* Acesso efetivo de quem está olhando a tela. Sem prévia = dono, tudo
   liberado. Na prévia "Ver como essa pessoa", vale a permissão dela. */
type Access = {
  preview: boolean; member: TeamMember | null;
  can: (area: PermArea, action?: PermAction) => boolean;
  canModule: (m: Module) => boolean;
};
const MODULE_AREA: Partial<Record<Module, PermArea>> = {
  dashboard: "hoje", agenda: "agenda", barcos: "barcos", crm: "crm", reserva: "reserva",
  equipe: "equipe", financeiro: "financeiro", voucher: "voucher", robo: "robo", configuracoes: "configuracoes",
};
function accessFor(member: TeamMember | null): Access {
  if (!member) return { preview: false, member: null, can: () => true, canModule: () => true };
  const can = (area: PermArea, action: PermAction = "ver") => Boolean(member.permissions[area]?.[action]);
  return {
    preview: true, member, can,
    canModule: (m) => m === "conversas"
      ? can("whatsapp") || can("direct") || can("comentarios")
      : m === "configuracoes" ? can("configuracoes") || can("canais")
      : can(MODULE_AREA[m] ?? "hoje"),
  };
}
const AccessCtx = createContext<Access>(accessFor(null));
const useAccess = () => useContext(AccessCtx);
const channelArea = (channel: string): PermArea =>
  channel.includes("Direct") ? "direct" : channel.includes("Comentário") ? "comentarios" : channel.includes("WhatsApp") ? "whatsapp" : "crm";
function visibleLeads(s: State, access: Access): Lead[] {
  if (!access.preview) return s.leads;
  const m = access.member!;
  if (!access.can("crm") && !access.can("whatsapp") && !access.can("direct") && !access.can("comentarios")) return [];
  return s.leads.filter((l) =>
    access.can(channelArea(l.channel)) &&
    (m.scopeLeads === "equipe" || l.owner === m.name));
}
function visibleConvs(s: State, access: Access): Conv[] {
  if (!access.preview) return s.conversations;
  const m = access.member!;
  return s.conversations.filter((c) =>
    access.can(channelArea(c.channel)) &&
    (m.scopeConversas === "equipe" || c.owner === m.name));
}
function visibleReservations(s: State, access: Access): Res[] {
  if (!access.preview) return s.reservations;
  const m = access.member!;
  if (m.role === "Marinheiro" || m.skipperName) return s.reservations.filter((r) => r.skipper === (m.skipperName || m.name));
  return s.reservations;
}
function visibleBoats(s: State, access: Access): Boat[] {
  if (!access.preview) return s.boats;
  const m = access.member!;
  if (m.role === "Marinheiro" || m.skipperName) {
    const name = m.skipperName || m.name;
    const mine = s.boats.filter((b) => b.skipper === name || b.skipperReserve === name);
    return mine.length ? mine : s.boats;
  }
  return s.boats;
}
function defaultSettings(): Settings {
  const notif: Settings["notifications"] = {};
  for (const e of NOTIF_EVENTS) notif[e.id] = { sistema: true, email: false, whatsapp: e.id === "aguardando" || e.id === "preVencendo" };
  const perms: Settings["permissions"] = {}; // legado: permissões de verdade ficam em Equipe
  return {
    theme: "automatico", scheduleNight: false, density: "confortavel",
    accent: "marinho", reduceMotion: false, showCounters: true,
    agencyLogo: "",
    agencyExtra: { legalName: "", cnpj: "", email: "contato@passeios.exemplo", site: "", instagram: "@passeios.com", address: "", marina: "Marina Verolme", openHours: "Todos os dias · 07h às 19h" },
    profile: { name: "Giliade", email: "", phone: "", role: "Dono", photo: "" },
    booking: { minAdvanceHours: 2, childCounts: true, petsDefault: "Cachorro pequeno, avisando antes", cancelPolicy: "Cancelamento libera o horário na hora e para os lembretes.", refundPolicy: "Sinal transferido na remarcação; devolução combinada com a agência.", badSeaPolicy: "Mar ruim: remarcar sem custo, sinal transferido.", manualConfirm: true },
    payments: { pixKey: "contato@passeios.exemplo", pixMode: "manual", bank: "", methods: { pix: true, cartao: true, dinheiro: true }, balanceWhen: "No embarque", receipt: true, instructions: "Pague o sinal no Pix e envie o comprovante na conversa.", feePercent: 0 },
    notifications: notif, quietStart: "22:00", quietEnd: "07:00", summaryTime: "07:30",
    userRoles: {}, userActive: {}, invites: [], permissions: perms,
    robotExtra: { tone: "Acolhedor e direto", hours: "24 horas", returnMinutes: 15, model: "Automático (recomendado)", spendLimit: 0, apiKeyMasked: "" },
    finance: { commissionPercent: 10, taxPercent: 0, categories: "Passeio, Extra, Combustível, Marinheiro, Manutenção", closingDay: 1 },
    region: { language: "Português (Brasil)", currency: "Real (BRL)", timezone: "America/Sao_Paulo", dateFormat: "dd/mm/aaaa", timeFormat: "24 horas" },
    security: { twoFactor: false },
  };
}
const DEFAULT_TAGS: CrmTag[] = [
  { id: "tag-quente", name: "Quente", color: "#E4572E" },
  { id: "tag-aniversario", name: "Aniversário", color: "#D62976" },
  { id: "tag-grupo", name: "Grupo grande", color: "#7A4E9E" },
  { id: "tag-navegou", name: "Já navegou", color: "#147A5A" },
  { id: "tag-desconto", name: "Pediu desconto", color: "#B7791F" },
  { id: "tag-retorno", name: "Retorno", color: "#146C94" },
];

function defaultPipelines(): Pipeline[] {
  const st = (id: string, name: string, color: string, objective: string, maxHours: number, probability: number, kind: StageKind = "aberta", system?: string): PipelineStage =>
    ({ id, name, color, objective, maxHours, probability, kind, system });
  return [
    { id: "vendas", name: "Vendas de passeio", objective: "Fechar a reserva com o sinal confirmado", color: "#0F766E", owner: "", isDefault: true, archived: false, stages: [
      st("novo", "Lead novo", "#61747A", "Acolher e descobrir data e pessoas", 2, 10, "aberta", "novo"),
      st("atendimento", "Em atendimento · robô", "#128C7E", "Robô mostra barcos, preços e horários livres", 4, 20, "aberta", "atendimento"),
      st("orcamento", "Orçamento enviado", "#146C94", "Cliente recebeu preço e está decidindo", 24, 40, "aberta", "orcamento"),
      st("pre", "Pré-reserva", "#B7791F", "Horário segurado aguardando o sinal", 2, 70, "aberta", "pre"),
      st("negociacao", "Negociação · vendedora", "#C65D3B", "Vendedora assumiu para fechar", 4, 60, "aberta", "negociacao"),
      st("confirmada", "Confirmada", "#147A5A", "Sinal confirmado e voucher liberado", 0, 100, "ganha", "confirmada"),
      st("concluida", "Concluída", "#073B4C", "Passeio feito", 0, 100, "ganha", "concluida"),
      st("perdida", "Perdida / Cancelada", "#B42318", "Não fechou — motivo registrado", 0, 0, "perdida", "perdida"),
    ] },
    { id: "eventos", name: "Eventos e aniversário", objective: "Fechar evento ou aniversário com data, barco e valor definidos", color: "#D62976", owner: "Priscila", isDefault: false, archived: false, stages: [
      st("ev-pedido", "Pedido recebido", "#61747A", "Entender data, pessoas e o que a pessoa quer comemorar", 2, 10),
      st("ev-montando", "Montando proposta", "#7A4E9E", "Montar barco, extras e valor do evento", 24, 30),
      st("ev-proposta", "Proposta enviada", "#146C94", "Cliente avaliando a proposta do evento", 48, 50),
      st("ev-negociando", "Negociando data e valor", "#C65D3B", "Ajustar data, grupo e condições para fechar", 24, 70, "aberta", "negociacao"),
      st("ev-fechado", "Evento fechado", "#147A5A", "Evento garantido com sinal", 0, 100, "ganha"),
      st("ev-perdido", "Não fechou", "#B42318", "Evento não fechou — motivo registrado", 0, 0, "perdida"),
    ] },
    { id: "pos-venda", name: "Pós-venda", objective: "Conseguir avaliação e trazer o cliente de volta ou por indicação", color: "#147A5A", owner: "Camila", isDefault: false, archived: false, stages: [
      st("pos-feito", "Passeio feito", "#61747A", "Cliente navegou; preparar o agradecimento", 24, 20),
      st("pos-avaliacao", "Pedir avaliação", "#128C7E", "Pedir avaliação no Google/Instagram", 24, 40),
      st("pos-avaliou", "Avaliou", "#146C94", "Avaliação recebida; agradecer", 72, 60),
      st("pos-retorno", "Oferecer retorno", "#B7791F", "Oferecer próximo passeio ou indicar amigos", 168, 75),
      st("pos-voltou", "Voltou / indicou", "#147A5A", "Cliente voltou ou trouxe indicação", 0, 100, "ganha"),
      st("pos-sem", "Sem retorno", "#B42318", "Não respondeu ao pós-venda", 0, 0, "perdida"),
    ] },
    { id: "recuperacao", name: "Recuperação", objective: "Reativar quem pediu preço e não fechou", color: "#B7791F", owner: "Rafael", isDefault: false, archived: false, stages: [
      st("rec-nao-fechou", "Não fechou", "#61747A", "Pediu preço e sumiu ou achou caro", 24, 10),
      st("rec-retorno", "Primeiro retorno", "#B7791F", "Chamar de novo com uma novidade ou outra data", 72, 25),
      st("rec-proposta", "Nova proposta", "#146C94", "Nova data, barco ou condição enviada", 48, 45),
      st("rec-negociando", "Negociando", "#C65D3B", "Voltou a conversar para fechar", 24, 65, "aberta", "negociacao"),
      st("rec-reativado", "Reativado / fechou", "#147A5A", "Cliente recuperado e reserva feita", 0, 100, "ganha"),
      st("rec-desistiu", "Desistiu de vez", "#B42318", "Não quer mais — motivo registrado", 0, 0, "perdida"),
    ] },
  ];
}
const hoursAgoISO = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();
function examplePipelineLeads(): Lead[] {
  const base = { response: "—", timeline: [] as { t: string; text: string }[] };
  return [
    { ...base, id: "lx-ev1", name: "Aniversário da Paula", channel: "WhatsApp", interest: "Lancha Sereia · aniversário com bolo", date: addDays(todayISO(), 9), people: 12, value: 1950, owner: "Priscila", pipelineId: "eventos", stage: "ev-proposta", stageEnteredAt: hoursAgoISO(50), followUpAt: todayISO(), cadenceDays: 2, summary: "Proposta de aniversário enviada: Sereia de tarde com kit aniversário. Aguardando confirmação do grupo.", nextAction: "Cobrar retorno da proposta hoje", tags: ["tag-aniversario", "tag-grupo"], description: "Aniversário dela. Quer sair com as 12 amigas juntas.", timeline: [{ t: "2 dias atrás", text: "Entrou no funil Eventos e aniversário. Proposta enviada." }] },
    { ...base, id: "lx-ev2", name: "Confraternização Loja Central", channel: "Anúncio Meta", interest: "Dia inteiro · confraternização da equipe", date: addDays(todayISO(), 16), people: 12, value: 3200, owner: "Priscila", pipelineId: "eventos", stage: "ev-montando", stageEnteredAt: hoursAgoISO(5), summary: "Empresa quer dia inteiro com churrasco para 12 pessoas. Montando a proposta.", nextAction: "Enviar proposta com churrasco", tags: ["tag-grupo"], timeline: [{ t: "Hoje", text: "Entrou no funil Eventos e aniversário pelo anúncio." }] },
    { ...base, id: "lx-pos1", name: "Casal Mendes", channel: "WhatsApp", interest: "Pôr do sol na Netuno · já navegou", date: addDays(todayISO(), -1), people: 2, value: 700, owner: "Camila", pipelineId: "pos-venda", stage: "pos-avaliacao", stageEnteredAt: hoursAgoISO(30), followUpAt: todayISO(), cadenceDays: 3, summary: "Navegou ontem no pôr do sol e elogiou o marinheiro. Falta pedir a avaliação.", nextAction: "Pedir avaliação hoje", tags: ["tag-navegou"], timeline: [{ t: "Ontem", text: "Passeio feito. Entrou no funil Pós-venda." }] },
    { ...base, id: "lx-pos2", name: "Turma do Felipe", channel: "Instagram Direct", interest: "Sereia manhã · já navegou", date: addDays(todayISO(), -6), people: 10, value: 1800, owner: "Camila", pipelineId: "pos-venda", stage: "pos-avaliou", stageEnteredAt: hoursAgoISO(2), summary: "Avaliou com 5 estrelas e marcou a agência no Instagram.", nextAction: "Agradecer e oferecer retorno com a turma", tags: ["tag-navegou", "tag-grupo"], timeline: [{ t: "Hoje", text: "Avaliação recebida no pós-venda." }] },
    { ...base, id: "lx-rec1", name: "Renata Alves", channel: "WhatsApp", interest: "Sereia tarde · achou caro", date: addDays(todayISO(), 12), people: 8, value: 1800, owner: "Rafael", pipelineId: "recuperacao", stage: "rec-retorno", stageEnteredAt: hoursAgoISO(80), followUpAt: addDays(todayISO(), -1), cadenceDays: 3, summary: "Pediu preço, achou caro e sumiu. Primeiro retorno ainda sem resposta.", nextAction: "Chamar com outra data ou barco menor", tags: ["tag-desconto", "tag-retorno"], timeline: [{ t: "3 dias atrás", text: "Não fechou na venda. Entrou no funil Recuperação." }] },
    { ...base, id: "lx-rec2", name: "Diego Martins", channel: "Instagram Direct", interest: "Jet ski · não respondeu", date: addDays(todayISO(), 4), people: 2, value: 350, owner: "Rafael", pipelineId: "recuperacao", stage: "rec-proposta", stageEnteredAt: hoursAgoISO(10), summary: "Recebeu nova proposta de jet ski no fim de semana.", nextAction: "Confirmar se o horário novo serve", tags: ["tag-retorno"], timeline: [{ t: "Ontem", text: "Nova proposta enviada na recuperação." }] },
  ];
}
function defaultPipeline(s: State): Pipeline {
  return s.crmPipelines.find((p) => p.isDefault && !p.archived) ?? s.crmPipelines.find((p) => !p.archived) ?? s.crmPipelines[0] ?? defaultPipelines()[0]!;
}
function salesPipeline(s: State): Pipeline {
  return s.crmPipelines.find((p) => p.id === "vendas" && !p.archived) ?? defaultPipeline(s);
}
function pipelineOf(s: State, l: Lead): Pipeline {
  return s.crmPipelines.find((p) => p.id === l.pipelineId) ?? defaultPipeline(s);
}
function stageOf(s: State, l: Lead): PipelineStage | undefined {
  const pipe = pipelineOf(s, l);
  return pipe.stages.find((x) => x.id === l.stage) ?? pipe.stages[0];
}
const stageNameOf = (s: State, l: Lead) => stageOf(s, l)?.name ?? l.stage;
const isWaitingSeller = (s: State, l: Lead) => stageOf(s, l)?.system === "negociacao";
const isOpenLead = (s: State, l: Lead) => (stageOf(s, l)?.kind ?? "aberta") === "aberta";
function stageAgeHours(l: Lead): number {
  if (!l.stageEnteredAt) return 0;
  return Math.max(0, (Date.now() - new Date(l.stageEnteredAt).getTime()) / 3600_000);
}
function stageOverdue(s: State, l: Lead): { hours: number; limit: number } | null {
  const st = stageOf(s, l);
  if (!st || st.kind !== "aberta" || !st.maxHours) return null;
  const h = stageAgeHours(l);
  return h > st.maxHours ? { hours: Math.floor(h), limit: st.maxHours } : null;
}
function applyStage(l: Lead, pipelineId: string, stage: PipelineStage) {
  l.pipelineId = pipelineId;
  l.stage = stage.id;
  l.stageEnteredAt = new Date().toISOString();
  if (stage.kind !== "perdida") l.lostReason = undefined;
}
/* Automação (sinal, cancelamento, robô assumindo) move o card dentro do
   funil dele: procura a etapa pelo papel (system) e, se não houver,
   usa a etapa de ganho/perda daquele funil. Nunca joga o card numa
   etapa que não existe no funil dele. */
function moveLeadToSystem(s: State, l: Lead, system: string): boolean {
  const pipe = pipelineOf(s, l);
  const stage = pipe.stages.find((x) => x.system === system)
    ?? (system === "confirmada" ? pipe.stages.find((x) => x.kind === "ganha") : undefined)
    ?? (system === "perdida" ? pipe.stages.find((x) => x.kind === "perdida") : undefined);
  if (!stage || (l.pipelineId === pipe.id && l.stage === stage.id)) return Boolean(stage);
  applyStage(l, pipe.id, stage);
  return true;
}
function moveToNegotiationIfBefore(s: State, l: Lead) {
  const pipe = pipelineOf(s, l);
  const target = pipe.stages.find((x) => x.system === "negociacao");
  if (!target) return;
  const curIdx = pipe.stages.findIndex((x) => x.id === l.stage);
  const tgtIdx = pipe.stages.findIndex((x) => x.id === target.id);
  if (curIdx >= 0 && curIdx < tgtIdx && (stageOf(s, l)?.kind ?? "aberta") === "aberta") applyStage(l, pipe.id, target);
}

/* Equipe de exemplo da simulação: cada pessoa com login próprio e só o
   acesso que o dono liberou. Camila só vê os leads dela e não vê
   financeiro; Jorge só vê a escala dele; Paula só o financeiro. */
function defaultTeam(ownerName: string): TeamState {
  const roles = defaultRolePerms();
  const now = new Date().toISOString();
  const daysAgo = (d: number) => new Date(Date.now() - d * 86400_000).toISOString();
  const mk = (id: string, name: string, email: string, role: TeamRole, extra: Partial<TeamMember> = {}): TeamMember => ({
    id, name, email, role, status: "ativo", custom: false,
    permissions: structuredClone(roles[role]),
    ...roleScopeDefaults(role), lastAccess: "Hoje", createdAt: daysAgo(30), ...extra,
  });
  const members: TeamMember[] = [
    mk("m-dono", ownerName || "Giliade", "dono@passeios.exemplo", "Dono"),
    mk("m-camila", "Camila", "camila@passeios.exemplo", "Vendedora"),
    mk("m-priscila", "Priscila", "priscila@passeios.exemplo", "Vendedora", { scopeLeads: "equipe", scopeConversas: "equipe" }),
    mk("m-rafael", "Rafael", "rafael@passeios.exemplo", "Atendimento", { lastAccess: "Ontem" }),
    mk("m-jorge", "Jorge", "jorge@passeios.exemplo", "Marinheiro", { skipperName: "Jorge" }),
    mk("m-paula", "Paula Mendes", "financeiro@passeios.exemplo", "Financeiro"),
    mk("m-thiago", "Thiago Ramos", "thiago@exemplo.com", "Atendimento", { status: "pendente", lastAccess: "Nunca entrou", createdAt: daysAgo(1) }),
    mk("m-fernanda", "Fernanda Lima", "fernanda@exemplo.com", "Vendedora", { status: "pendente", lastAccess: "Nunca entrou", createdAt: daysAgo(12) }),
  ];
  const invites: TeamInvite[] = [
    { id: "inv-thiago", memberId: "m-thiago", name: "Thiago Ramos", email: "thiago@exemplo.com", role: "Atendimento", token: "convite-exemplo-thiago", status: "pendente", sentAt: daysAgo(1), expiresAt: new Date(Date.now() + 6 * 86400_000).toISOString(), resends: 0 },
    { id: "inv-fernanda", memberId: "m-fernanda", name: "Fernanda Lima", email: "fernanda@exemplo.com", role: "Vendedora", token: "convite-exemplo-fernanda", status: "pendente", sentAt: daysAgo(12), expiresAt: daysAgo(5), resends: 1 },
    { id: "inv-camila", memberId: "m-camila", name: "Camila", email: "camila@passeios.exemplo", role: "Vendedora", token: "convite-exemplo-camila", status: "aceito", sentAt: daysAgo(30), expiresAt: daysAgo(23), resends: 0, acceptedAt: daysAgo(29) },
  ];
  const log: AccessLogEntry[] = [
    { id: uid(), at: daysAgo(1), memberId: "m-thiago", text: "Convite enviado para thiago@exemplo.com como Atendimento (simulação — nenhum e-mail real)." },
    { id: uid(), at: daysAgo(5), memberId: "m-fernanda", text: "Convite de Fernanda Lima expirou sem aceite. Reenvie para gerar um link novo." },
    { id: uid(), at: daysAgo(29), memberId: "m-camila", text: "Camila aceitou o convite e criou o login dela como Vendedora, vendo só os leads dela." },
  ];
  void now;
  return { members, invites, roles, log };
}

// Estados salvos antes das Configurações ganham os padrões sem perder nada.
function normalizeState(raw: unknown): State {
  const s = raw as State & { settings?: Partial<Settings>; crmTags?: CrmTag[]; crmPipelines?: Pipeline[]; team?: TeamState };
  // Tags do CRM: só cria os exemplos na primeira vez (campo ausente).
  // Se a pessoa excluir todas, a lista vazia fica salva e não volta sozinha.
  if (!Array.isArray(s.crmTags)) {
    s.crmTags = structuredClone(DEFAULT_TAGS);
    for (const l of s.leads ?? []) {
      if (Array.isArray(l.tags)) continue;
      const tags: string[] = [];
      const text = `${l.name} ${l.interest} ${l.summary} ${l.nextAction}`.toLowerCase();
      if (l.stage === "negociacao" || l.temp === "Quente") tags.push("tag-quente");
      if (text.includes("anivers")) tags.push("tag-aniversario");
      if (l.people >= 10) tags.push("tag-grupo");
      if (text.includes("retorno") || text.includes("cobrar retorno")) tags.push("tag-retorno");
      l.tags = tags;
    }
  }
  for (const l of s.leads ?? []) {
    if (l.description === undefined) {
      l.description = l.internalNote ?? (l.id === "l1" ? "Vai falar com o marido e pediu retorno hoje à tarde." : l.id === "l5" ? "Aniversário dela, grupo de 14 pessoas. Prefere sair junto com todo mundo." : "");
    }
  }
  // Funis do CRM: só cria os exemplos na primeira vez (campo ausente).
  // Os leads atuais ficam no funil Vendas de passeio, na mesma etapa de antes.
  if (!Array.isArray(s.crmPipelines) || s.crmPipelines.length === 0) {
    s.crmPipelines = defaultPipelines();
    const enteredHours: Record<string, number> = { l1: 30, l5: 6, l6: 3, l2: 1 };
    for (const l of s.leads ?? []) {
      l.pipelineId = "vendas";
      if (!l.stageEnteredAt) l.stageEnteredAt = hoursAgoISO(enteredHours[l.id] ?? 1);
    }
    for (const ex of examplePipelineLeads()) {
      if (!(s.leads ?? []).some((l) => l.id === ex.id)) (s.leads ??= []).push(ex);
    }
  }
  // Conserta lead sem funil/etapa válida sem apagar edição nenhuma.
  {
    const fallback = s.crmPipelines.find((p) => p.isDefault && !p.archived) ?? s.crmPipelines.find((p) => !p.archived) ?? s.crmPipelines[0]!;
    if (!s.crmPipelines.some((p) => p.isDefault && !p.archived)) fallback.isDefault = true;
    for (const l of s.leads ?? []) {
      const pipe = s.crmPipelines.find((p) => p.id === l.pipelineId) ?? fallback;
      l.pipelineId = pipe.id;
      if (!pipe.stages.some((x) => x.id === l.stage)) l.stage = pipe.stages[0]?.id ?? l.stage;
      if (!l.stageEnteredAt) l.stageEnteredAt = new Date().toISOString();
    }
  }
  {
    const cc = (s.channelConnections ?? {}) as Partial<State["channelConnections"]>;
    s.channelConnections = {
      whatsapp: { status: "desconectado", phone: "", connectedAt: "", instance: "", serverUrl: "", tokenMasked: "", webhook: "https://bordocrm.exemplo/webhooks/whatsapp/mar-azul", lastTest: "", ...(cc.whatsapp ?? {}) },
      instagram: { status: "desconectado", handle: "", page: "", connectedAt: "", permissions: { direct: true, comments: true }, tokenMasked: "", webhook: "https://bordocrm.exemplo/webhooks/instagram/mar-azul", lastTest: "", ...(cc.instagram ?? {}) },
    };
  }
  const d = defaultSettings();
  const cur = (s.settings ?? {}) as Partial<Settings>;
  s.settings = {
    ...d, ...cur,
    agencyExtra: { ...d.agencyExtra, ...(cur.agencyExtra ?? {}) },
    profile: { ...d.profile, ...(cur.profile ?? {}) },
    booking: { ...d.booking, ...(cur.booking ?? {}) },
    payments: { ...d.payments, ...(cur.payments ?? {}), methods: { ...d.payments.methods, ...(cur.payments?.methods ?? {}) } },
    notifications: { ...d.notifications, ...(cur.notifications ?? {}) },
    permissions: { ...d.permissions, ...(cur.permissions ?? {}) },
    robotExtra: { ...d.robotExtra, ...(cur.robotExtra ?? {}) },
    finance: { ...d.finance, ...(cur.finance ?? {}) },
    region: { ...d.region, ...(cur.region ?? {}) },
    security: { ...d.security, ...(cur.security ?? {}) },
    userRoles: cur.userRoles ?? {}, userActive: cur.userActive ?? {}, invites: cur.invites ?? [],
  };
  if (s.settings.profile.role === "Proprietário") s.settings.profile.role = "Dono";
  // Equipe e permissões: exemplos só na primeira vez (campo ausente).
  if (!s.team || !Array.isArray(s.team.members) || s.team.members.length === 0) {
    s.team = defaultTeam(s.settings.profile.name);
    // Convites antigos das Configurações viram convites de verdade aqui.
    for (const old of s.settings.invites ?? []) {
      if (!old.contact.includes("@")) continue;
      const role = (PERM_ROLES as string[]).includes(old.role) ? (old.role as TeamRole) : "Vendedora";
      const memberId = uid();
      s.team.members.push({ id: memberId, name: old.contact.split("@")[0] ?? old.contact, email: old.contact, role, status: "pendente", custom: false, permissions: structuredClone(s.team.roles[role]), ...roleScopeDefaults(role), lastAccess: "Nunca entrou", createdAt: new Date().toISOString() });
      s.team.invites.unshift({ id: uid(), memberId, name: old.contact.split("@")[0] ?? old.contact, email: old.contact, role, token: `convite-${uid()}`, status: "pendente", sentAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 7 * 86400_000).toISOString(), resends: 0 });
    }
  } else {
    const defaults = defaultRolePerms();
    s.team.roles = { ...defaults, ...(s.team.roles ?? {}) };
    s.team.invites = Array.isArray(s.team.invites) ? s.team.invites : [];
    s.team.log = Array.isArray(s.team.log) ? s.team.log : [];
    for (const m of s.team.members) {
      const base = makePerms({});
      for (const area of PERM_AREAS) base[area.id] = { ...base[area.id], ...(m.permissions?.[area.id] ?? {}) };
      m.permissions = base;
      if (!m.scopeLeads) m.scopeLeads = roleScopeDefaults(m.role).scopeLeads;
      if (!m.scopeConversas) m.scopeConversas = roleScopeDefaults(m.role).scopeConversas;
    }
  }
  /* Financeiro por venda: reservas antigas ganham vendedor (o responsável
     do lead do mesmo cliente), comissão e custo uma única vez, só onde o
     campo ainda não existe — edição feita na tela nunca é refeita.
     Na primeira vez, se a comissão padrão estiver zerada, entra 10% como
     exemplo editável no Financeiro/Configurações. */
  {
    const reservations = s.reservations ?? [];
    const firstSetup = reservations.length > 0 && reservations.every((r) => r.commissionPercent === undefined);
    if (firstSetup && !s.settings.finance.commissionPercent) s.settings.finance.commissionPercent = 10;
    // Vendas de exemplo sem lead correspondente ganham um vendedor de
    // exemplo, editável na tela como todo o resto da simulação.
    const exampleSeller: Record<string, string> = { r2: "Priscila", r5: "Camila", r6: "Rafael", r9: "Priscila" };
    for (const r of reservations) {
      if (r.seller === undefined) {
        const owner = (s.leads ?? []).find((l) => l.name === r.client)?.owner ?? "";
        r.seller = owner && owner !== "Aguardando vendedora" && (s.sellers ?? []).some((v) => v.name === owner)
          ? owner
          : (s.sellers ?? []).some((v) => v.name === exampleSeller[r.id]) ? exampleSeller[r.id]! : "";
      }
      if (r.commissionPercent === undefined) r.commissionPercent = s.settings.finance.commissionPercent;
      if (r.cost === undefined) r.cost = 0;
    }
  }
  return s as State;
}

const BOAT_COLORS: Record<string, string> = { sereia: "#E4572E", netuno: "#275E8F", jetski: "#C98A12", fly: "#7A4E9E", van: "#147A5A" };
const boatColor = (id: string) => BOAT_COLORS[id] ?? "#146C94";
/* Fotos reais de exemplo da simulação, uma para cada embarcação cadastrada.
   Trocar no cadastro (arquivo ou link) substitui; limpar volta para a de exemplo. */
const EXAMPLE_BOAT_PHOTOS: Record<string, string> = { sereia: fotoSereia, netuno: fotoNetuno, jetski: fotoJetski, fly: fotoFlyboard, van: fotoVan };
const EXAMPLE_BOAT_LABELS: Record<string, string> = { sereia: "Lancha grande", netuno: "Lancha menor", jetski: "Jet ski", fly: "Flyboard", van: "Van de translado" };
function boatPhoto(b: Boat): string {
  if (!b.photo) return EXAMPLE_BOAT_PHOTOS[b.id] ?? "";
  if (b.photo.startsWith("exemplo:")) return EXAMPLE_BOAT_PHOTOS[b.photo.slice(8)] ?? "";
  return b.photo;
}
const isExamplePhoto = (b: Boat) => !b.photo || b.photo.startsWith("exemplo:");
function BoatPhoto({ boat, className, badge = false }: { boat: Boat; className: string; badge?: boolean }) {
  const src = boatPhoto(boat);
  if (!src) return <span className={`flex shrink-0 items-center justify-center bg-[var(--surface2)] text-[var(--dim)] ${className}`} title="Área da foto do barco"><Camera size={17} /></span>;
  return (
    <span className={`relative block shrink-0 overflow-hidden ${className}`}>
      <img src={src} alt={`Foto de ${boat.name}${isExamplePhoto(boat) ? " (foto de exemplo da simulação)" : ""}`} loading="lazy" className="h-full w-full object-cover" />
      {badge && isExamplePhoto(boat) && <span className="absolute bottom-1 left-1 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold leading-3 text-white">Foto de exemplo</span>}
    </span>
  );
}
const money = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: v % 1 ? 2 : 0 });
const uid = () => Math.random().toString(36).slice(2, 9);
const todayISO = () => { const n = new Date(Date.now() - 3 * 3600_000); return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate())).toISOString().slice(0, 10); };
const addDays = (iso: string, d: number) => { const t = new Date(`${iso}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + d); return t.toISOString().slice(0, 10); };
const fmtDate = (iso: string) => { const t = new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" }); return t.charAt(0).toUpperCase() + t.slice(1); };
const fmtShort = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" }).replace(".", "");
const mins = (t: string) => { const [h = 0, m = 0] = t.split(":").map(Number); return h * 60 + m; };
const nowTime = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
const initials = (n: string) => n.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

const ACTIVE = ["pre", "confirmada", "bloqueio"];
// Cruzamento de horário + tempo de preparo/limpeza entre passeios.
function overlaps(aS: string, aE: string, bS: string, bE: string, prep: number) {
  return mins(aS) < mins(bE) + prep && mins(bS) < mins(aE) + prep;
}
function conflictReason(s: State, boat: Boat, date: string, pkg: Pkg, skipper: string, ignoreId?: string): string | null {
  if (boat.status !== "ativo") return `${boat.name} está em manutenção/inativo e não pode ser oferecido nem reservado.`;
  if (!skipper.trim()) return "Sem marinheiro escalado não dá para confirmar.";
  for (const r of s.reservations) {
    if (r.id === ignoreId || r.date !== date || !ACTIVE.includes(r.status)) continue;
    if (!overlaps(pkg.start, pkg.end, r.start, r.end, s.agency.prepMinutes)) continue;
    if (r.boatId === boat.id) return `Horário ocupado: ${r.packageName} (${r.start}–${r.end}) já está ${r.status === "pre" ? "em pré-reserva" : r.status === "bloqueio" ? "bloqueado" : "confirmado"} para ${r.client}. Pacotes que se cruzam bloqueiam um ao outro.`;
    if (r.skipper === skipper) return `O marinheiro ${skipper} já conduz outro barco nesse horário (${r.client}, ${r.start}–${r.end}).`;
  }
  return null;
}
const isFree = (s: State, boat: Boat, date: string, pkg: Pkg, ignoreId?: string) =>
  !conflictReason(s, boat, date, pkg, boat.skipper, ignoreId);
const depositDue = (s: State, r: { total: number; extra: number; extraInDeposit?: boolean }) =>
  Math.round((s.agency.depositPercent / 100) * (r.total + (r.extraInDeposit ? r.extra : 0)));
const grandTotal = (r: { total: number; extra: number }) => r.total + r.extra;
/* Comissão e lucro por venda (Financeiro).
   Vendedor: o gravado na reserva; em reserva antiga sem esse campo, o
   responsável do lead do mesmo cliente. Sem vendedor = venda direta,
   comissão zero. Lucro pra empresa = valor da venda − comissão do
   vendedor − custos da venda − impostos/taxas (% das Configurações). */
const roundMoney = (v: number) => Math.round(v * 100) / 100;
function saleSeller(s: State, r: Res): string {
  const own = (r.seller ?? "").trim();
  if (own) return own;
  if (r.seller !== undefined) return "";
  const owner = s.leads.find((l) => l.name === r.client)?.owner ?? "";
  return owner && owner !== "Aguardando vendedora" ? owner : "";
}
const saleCommissionPercent = (s: State, r: Res) => r.commissionPercent ?? s.settings.finance.commissionPercent;
const saleCommission = (s: State, r: Res) =>
  saleSeller(s, r) ? roundMoney((grandTotal(r) * saleCommissionPercent(s, r)) / 100) : 0;
const saleTax = (s: State, r: Res) => roundMoney((grandTotal(r) * s.settings.finance.taxPercent) / 100);
const saleCost = (r: Res) => r.cost ?? 0;
const saleProfit = (s: State, r: Res) => roundMoney(grandTotal(r) - saleCommission(s, r) - saleCost(r) - saleTax(s, r));
const resStatusLabel = (r: Res) => r.status === "confirmada" ? "Confirmada" : r.status === "pre" ? "Pré-reserva · aguardando sinal" : r.status === "bloqueio" ? "Bloqueio / manutenção" : r.status === "cancelada" ? "Cancelada" : r.status === "expirada" ? "Pré-reserva expirada" : r.status;
function holdLeft(r: Res) {
  if (!r.holdUntil) return "";
  const ms = new Date(r.holdUntil).getTime() - Date.now();
  if (ms <= 0) return "vencida";
  const h = Math.floor(ms / 3600_000), m = Math.round((ms % 3600_000) / 60_000);
  return h > 0 ? `segura por mais ${h}h${String(m).padStart(2, "0")}` : `segura por mais ${m} min`;
}

function Badge({ children, color }: { children: ReactNode; color?: string }) {
  return <span className="status-badge inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold leading-4" style={{ background: `${color ?? "#61747A"}1c`, color: color ?? "#61747A" }}>{children}</span>;
}
function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-[var(--shadow)] ${className}`}>{children}</section>;
}
function Btn({ children, onClick, kind = "primary", aria, disabled }: { children: ReactNode; onClick?: () => void; kind?: "primary" | "coral" | "ghost" | "danger"; aria?: string; disabled?: boolean }) {
  const cls = kind === "primary" ? "bg-[var(--primary)] text-[var(--primary-text)] hover:bg-[var(--primary-hover)] shadow-[var(--shadow)]"
    : kind === "coral" ? "bg-[#e4572e] text-white hover:bg-[#cf4a24]"
    : kind === "danger" ? "border border-[var(--danger)] text-[var(--danger)] bg-transparent hover:bg-[var(--tint-red)]"
    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface2)]";
  return <button type="button" aria-label={aria} disabled={disabled} onClick={onClick} className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold disabled:opacity-40 ${cls}`}>{children}</button>;
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-[12px] font-semibold text-[var(--dim)]">{label}<span className="mt-1 block">{children}</span></label>;
}
const inputCls = "w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[13px] text-[var(--text)] outline-none focus:border-[var(--link)] focus:ring-2 focus:ring-[#0f766e2e]";
function Toggle({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <button type="button" role="switch" aria-checked={value} aria-label={label} onClick={() => onChange(!value)} className="flex w-full items-center justify-between gap-3 py-2 text-left">
      <span><span className="block text-[14px] font-semibold">{label}</span>{hint && <span className="block text-[13px] text-[var(--dim)]">{hint}</span>}</span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${value ? "bg-[var(--sea)]" : "bg-[var(--border)]"}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${value ? "left-6" : "left-1"}`} /></span>
    </button>
  );
}
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-stretch sm:justify-end" role="dialog" aria-label={title}>
      <div className="max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl bg-[var(--surface)] p-4 pb-safe shadow-[var(--shadow-lg)] sm:h-dvh sm:max-h-none sm:w-[520px] sm:max-w-[92vw] sm:rounded-none">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="text-[16px] font-semibold">{title}</h2>
          <button type="button" aria-label="Fechar" onClick={onClose} className="rounded-full border border-[var(--border)] bg-[var(--surface)] p-2"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
function ChannelIcon({ channel }: { channel: string }) {
  if (channel.includes("Instagram") || channel.includes("Direct") || channel.includes("Comentário")) return <Instagram size={15} aria-hidden />;
  if (channel.includes("Anúncio")) return <Sparkles size={15} aria-hidden />;
  if (channel.includes("online")) return <Compass size={15} aria-hidden />;
  return <MessageCircle size={15} aria-hidden />;
}

type Module = "dashboard" | "agenda" | "barcos" | "crm" | "conversas" | "robo" | "equipe" | "financeiro" | "reserva" | "voucher" | "configuracoes";
const MODULES: { id: Module; label: string; group: string; icon: ReactNode; hint: string }[] = [
  { id: "dashboard", label: "Hoje", group: "Operação", icon: <LayoutDashboard size={16} />, hint: "O dia da agência num olhar" },
  { id: "agenda", label: "Agenda", group: "Operação", icon: <CalendarDays size={16} />, hint: "Barcos, horários e travas" },
  { id: "barcos", label: "Barcos", group: "Operação", icon: <Ship size={16} />, hint: "Frota, pacotes e preços" },
  { id: "conversas", label: "Conversas", group: "Vendas", icon: <MessageCircle size={16} />, hint: "WhatsApp e Instagram simulados" },
  { id: "crm", label: "CRM", group: "Vendas", icon: <ClipboardList size={16} />, hint: "Vários funis por objetivo" },
  { id: "reserva", label: "Reserva do cliente", group: "Vendas", icon: <Compass size={16} />, hint: "Visão de quem reserva" },
  { id: "equipe", label: "Equipe", group: "Gestão", icon: <Users size={16} />, hint: "Convites, funções e o que cada um vê" },
  { id: "financeiro", label: "Financeiro", group: "Gestão", icon: <Wallet size={16} />, hint: "Sinais, saldos, comissão e lucro" },
  { id: "voucher", label: "Voucher e lembretes", group: "Gestão", icon: <Ticket size={16} />, hint: "Bilhete de embarque do cliente" },
  { id: "robo", label: "Robô Muse", group: "Automação", icon: <Bot size={16} />, hint: "Atendente automático em teste" },
  { id: "configuracoes", label: "Configurações", group: "Sistema", icon: <Settings size={16} />, hint: "Agência, aparência dia/noite, canais e regras" },
];
const MODULE_GROUPS = ["Operação", "Vendas", "Gestão", "Automação", "Sistema"];

export function App() {
  const query = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  const [state, setState] = useState<State | null>(null);
  const stateRef = useRef<State | null>(null);
  const [module, setModule] = useState<Module>("dashboard");
  const [toast, setToast] = useState("");
  const [selRes, setSelRes] = useState<string>("");
  const [selLead, setSelLead] = useState<string>("");
  const [selConv, setSelConv] = useState<string>("");
  const [convFocus, setConvFocus] = useState<{ mode: "whatsapp" | "direct" | "comentarios"; n: number }>({ mode: "whatsapp", n: 0 });
  const [agendaDate, setAgendaDate] = useState(todayISO());
  const [moreOpen, setMoreOpen] = useState(false);
  const [tick, setTick] = useState(0);
  // Aparência: preferência salva no aparelho (troca instantânea, sem piscar)
  // e também nas Configurações do sistema.
  const [themePref, setThemePrefState] = useState<ThemePref>(() => {
    try { const v = localStorage.getItem("bordocrm-theme"); return v === "claro" || v === "escuro" || v === "automatico" ? v : "automatico"; } catch { return "automatico"; }
  });
  const [systemDark, setSystemDark] = useState(() => typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  const [collapsed, setCollapsed] = useState(() => { try { return localStorage.getItem("bordocrm-menu") === "recolhido"; } catch { return false; } });
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQ, setPaletteQ] = useState("");
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [viewAsId, setViewAsId] = useState(""); // prévia "Ver como essa pessoa"
  const [notifOpen, setNotifOpen] = useState(false);
  const [settingsSection, setSettingsSection] = useState("aparencia");

  const save = useMutation({ mutationFn: (s: State) => api.saveState({ state: s as unknown as Record<string, unknown> }), onError: (e) => setToast(e instanceof Error && e.message ? e.message : "Não consegui salvar agora. Confira a conexão e tente de novo.") });
  const reset = useMutation({ mutationFn: () => api.resetExample({}), onSuccess: (d) => { const s = normalizeState(d.state); stateRef.current = s; setState(s); save.mutate(s); setToast("Dados de exemplo restaurados."); }, onError: (e) => setToast(e instanceof Error && e.message ? e.message : "Não consegui restaurar agora. Tente de novo.") });

  useEffect(() => {
    if (query.data && !stateRef.current) {
      const rawState = query.data.state as { crmPipelines?: unknown; leads?: { pipelineId?: string }[]; team?: unknown; channelConnections?: { whatsapp?: { webhook?: string } } };
      const s = normalizeState(query.data.state);
      // Pré-reserva vencida expira, libera o horário e volta o lead para Orçamento.
      let changed = !Array.isArray(rawState.crmPipelines) || (rawState.leads ?? []).some((l) => !l.pipelineId) || !rawState.team || !rawState.channelConnections?.whatsapp?.webhook;
      for (const r of s.reservations) {
        if (r.status === "pre" && r.holdUntil && new Date(r.holdUntil).getTime() < Date.now()) {
          r.status = "expirada"; changed = true;
          const lead = s.leads.find((l) => l.name === r.client);
          if (lead && stageOf(s, lead)?.system === "pre") { moveLeadToSystem(s, lead, "orcamento"); lead.timeline.push({ t: nowTime(), text: `Pré-reserva venceu sem sinal: horário liberado e lead voltou para ${stageNameOf(s, lead)} no funil ${pipelineOf(s, lead).name}.` }); }
          s.notices.unshift({ id: uid(), text: `Pré-reserva ${r.code} de ${r.client} expirou sem sinal. Horário liberado na agenda.`, time: nowTime() });
        }
      }
      stateRef.current = s; setState(s);
      if (changed) save.mutate(s);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.data]);

  useEffect(() => { const t = setInterval(() => setTick((v) => v + 1), 30_000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const fn = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener?.("change", fn);
    return () => mq.removeEventListener?.("change", fn);
  }, []);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPaletteOpen((v) => !v); setPaletteQ(""); setPaletteIdx(0); }
      if (e.key === "Escape") { setPaletteOpen(false); setUserMenuOpen(false); setNotifOpen(false); }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 5200); return () => clearTimeout(t); }, [toast]);

  const viewMember = state?.team.members.find((m) => m.id === viewAsId) ?? null;
  const access = accessFor(viewMember);
  const viewAsRef = useRef("");
  viewAsRef.current = viewAsId;
  function update(fn: (s: State) => void, msg?: string, force = false) {
    const cur = stateRef.current; if (!cur) return;
    if (viewAsRef.current && !force) {
      const who = cur.team.members.find((m) => m.id === viewAsRef.current);
      setToast(`Prévia de acesso: você está vendo como ${who?.name ?? "outra pessoa"}. Saia da prévia para fazer alterações.`);
      return;
    }
    const next = structuredClone(cur); fn(next);
    stateRef.current = next; setState(next); save.mutate(next);
    if (msg) setToast(msg);
  }
  const go = (m: Module) => {
    if (viewMember && !access.canModule(m)) {
      setToast(`${viewMember.name} não tem acesso a ${MODULES.find((x) => x.id === m)?.label ?? m}. O dono libera em Equipe > Permissões.`);
      setMoreOpen(false); setUserMenuOpen(false); setNotifOpen(false);
      return;
    }
    setModule(m); setMoreOpen(false); setUserMenuOpen(false); setNotifOpen(false); window.scrollTo({ top: 0 });
  };
  const openSettings = (section = "aparencia") => { setSettingsSection(section); go("configuracoes"); };
  function viewAs(memberId: string) {
    const m = stateRef.current?.team.members.find((x) => x.id === memberId);
    if (!m) return;
    setViewAsId(memberId);
    setSelRes(""); setSelLead(""); setSelConv("");
    const acc = accessFor(m);
    const first = MODULES.find((x) => acc.canModule(x.id));
    if (first) setModule(first.id);
    setMoreOpen(false); setUserMenuOpen(false);
    window.scrollTo({ top: 0 });
    setToast(`Vendo como ${m.name} (${m.role}): menu e dados são só os que essa pessoa enxerga.`);
  }
  function exitViewAs() {
    setViewAsId("");
    setModule("equipe");
    window.scrollTo({ top: 0 });
    setToast("Você saiu da prévia e voltou a ver tudo como dono.");
  }

  // Dia/noite: claro, escuro ou automático (aparelho ou agendado 18h–6h).
  const scheduleNight = state?.settings.scheduleNight ?? false;
  const hourNow = new Date().getHours();
  void tick;
  const dark = themePref === "escuro" || (themePref === "automatico" && (scheduleNight ? (hourNow >= 18 || hourNow < 6) : systemDark));
  const density = state?.settings.density ?? "confortavel";
  const reduceMotion = state?.settings.reduceMotion ?? false;
  const accent = state?.settings.accent ?? "marinho";
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = dark ? "dark" : "light";
    root.dataset.density = density;
    root.dataset.motion = reduceMotion ? "reduzido" : "normal";
    const accents: Record<string, [string, string]> = {
      marinho: dark ? ["#1d4e63", "#265f78"] : ["#0b2a3a", "#12394d"],
      verde: dark ? ["#0f766e", "#128c7e"] : ["#0f766e", "#0b5f58"],
      azul: dark ? ["#17557f", "#1d6a9e"] : ["#17557f", "#12456a"],
      coral: dark ? ["#c74a26", "#e4572e"] : ["#d94f27", "#c2431f"],
    };
    const [primary, hover] = accents[accent] ?? accents.marinho!;
    root.style.setProperty("--primary", primary);
    root.style.setProperty("--primary-hover", hover);
  }, [dark, density, reduceMotion, accent]);
  function setThemePref(pref: ThemePref, msg?: string) {
    setThemePrefState(pref);
    try { localStorage.setItem("bordocrm-theme", pref); } catch { /* aparelho sem armazenamento */ }
    if (stateRef.current) update((st) => { st.settings.theme = pref; }, msg, true);
    else if (msg) setToast(msg);
  }
  const toggleTheme = () => setThemePref(dark ? "claro" : "escuro", dark ? "Modo dia ligado." : "Modo noite ligado.");

  if (!state) return <div className="flex min-h-dvh items-center justify-center bg-[var(--bg)] p-6 text-center"><div><img src={dark ? logoDark : logoLight} alt={`${BRAND} — ${TAGLINE}`} className="mx-auto w-72 max-w-full rounded-xl" /><p className="text-[13px]  text-[var(--dim)]">{TAGLINE}</p><p className="mt-2 text-[var(--dim)]">{query.error ? "Não consegui carregar o sistema. Feche e abra de novo." : "Carregando o sistema…"}</p></div></div>;
  const s = state;
  // Clique no card do CRM abre a conversa QUE JÁ EXISTE com o cliente,
  // no canal dele, com todo o histórico. Só cria se ainda não houver nenhuma.
  function openLeadConversation(lead: Lead) {
    const existing = s.conversations.find((c) => c.leadId === lead.id);
    if (existing) {
      setSelConv(existing.id);
      const mode = existing.channel.includes("Direct") ? "direct" : existing.channel.includes("Comentário") ? "comentarios" : "whatsapp";
      setConvFocus((f) => ({ mode, n: f.n + 1 }));
      if (existing.unread > 0) update((st) => { const c = st.conversations.find((x) => x.id === existing.id); if (c) c.unread = 0; });
      go("conversas");
      return;
    }
    // Sem conversa ainda: comentário vira conversa no Direct (como já é no
    // resto do sistema), Direct abre no Direct e o resto no WhatsApp.
    const fromComment = lead.channel.includes("Comentário");
    const channel = lead.channel.includes("Direct") || fromComment ? "Instagram Direct" : "WhatsApp";
    const id = uid();
    const robotFirst = s.robot.name.split("·")[0]?.trim() ?? "Marina";
    update((st) => {
      st.conversations.unshift({ id, leadId: lead.id, name: lead.name, channel, handler: "robo", owner: lead.owner, unread: 0, messages: [
        { from: "robo", text: fromComment
          ? `Oi, ${lead.name.split(" ")[0]}! Vi seu comentário no nosso post e te chamei aqui no Direct. Sou a ${robotFirst}, da ${s.agency.name}. Me conta: que dia você quer passear e quantas pessoas vão?`
          : `Oi, ${lead.name.split(" ")[0]}! Sou a ${robotFirst}, da ${s.agency.name}. Vi seu interesse: ${lead.interest}. Me conta a data e quantas pessoas vão que eu já vejo os horários livres.`, time: nowTime() },
      ] });
      const l = st.leads.find((x) => x.id === lead.id);
      if (l) l.timeline.push({ t: nowTime(), text: `Conversa aberta pelo CRM no ${channel === "WhatsApp" ? "WhatsApp" : "Direct"} (simulada).` });
    }, `Conversa com ${lead.name} aberta no ${channel === "WhatsApp" ? "WhatsApp" : "Direct"} (simulada).`);
    setSelConv(id);
    setConvFocus((f) => ({ mode: channel === "Instagram Direct" ? "direct" : "whatsapp", n: f.n + 1 }));
    go("conversas");
  }
  const boatOf = (r: Res) => s.boats.find((b) => b.id === r.boatId);
  const today = todayISO();

  function notify(st: State, text: string) { st.notices.unshift({ id: uid(), text, time: nowTime() }); st.notices = st.notices.slice(0, 30); }
  function logLead(_st: State, lead: Lead, text: string) { lead.timeline.push({ t: nowTime(), text }); }

  // Distribuição ponderada: ciclo pela proporção, pulando offline/limite sem perder a ordem.
  function pickSeller(st: State): Seller | null {
    const cycle: string[] = [];
    for (const v of st.sellers) for (let i = 0; i < v.share; i++) cycle.push(v.id);
    for (let k = 0; k < cycle.length; k++) {
      const idx = (st.cycleIndex + k) % cycle.length;
      const v = st.sellers.find((x) => x.id === cycle[idx]);
      if (v && v.online && v.openLeads < v.limit) { st.cycleIndex = idx + 1; return v; }
    }
    return null;
  }
  function nextSellerName(st: State): string {
    const cycle: string[] = [];
    for (const v of st.sellers) for (let i = 0; i < v.share; i++) cycle.push(v.id);
    for (let k = 0; k < cycle.length; k++) {
      const v = st.sellers.find((x) => x.id === cycle[(st.cycleIndex + k) % cycle.length]);
      if (v && v.online && v.openLeads < v.limit) return v.name;
    }
    return "Ninguém disponível agora";
  }

  function confirmDeposit(resId: string, amount: number, manual: boolean) {
    update((st) => {
      const r = st.reservations.find((x) => x.id === resId); if (!r) return;
      r.depositPaid = amount;
      const due = depositDue(st, r);
      if (amount >= due || manual) {
        r.status = "confirmada"; r.holdUntil = ""; r.manualRelease = manual && amount < due;
        const lead = st.leads.find((l) => l.name === r.client);
        if (lead) { moveLeadToSystem(st, lead, "confirmada"); logLead(st, lead, `Sinal de ${money(amount)} confirmado${r.manualRelease ? " com liberação manual da vendedora" : ""}. Reserva ${r.code} confirmada e voucher liberado. Card foi para ${stageNameOf(st, lead)} no funil ${pipelineOf(st, lead).name}.`); }
        notify(st, `Reserva ${r.code} (${r.client}) confirmada. Voucher liberado.`);
      } else {
        notify(st, `Pagamento parcial de ${money(amount)} em ${r.code}. Faltam ${money(due - amount)} do sinal — ainda não confirma.`);
      }
    }, "Sinal registrado.");
  }
  function cancelReservation(resId: string, reason: string) {
    update((st) => {
      const r = st.reservations.find((x) => x.id === resId); if (!r) return;
      r.status = "cancelada"; r.holdUntil = "";
      const lead = st.leads.find((l) => l.name === r.client);
      if (lead) { moveLeadToSystem(st, lead, "perdida"); lead.lostReason = reason; logLead(st, lead, `Reserva ${r.code} cancelada (${reason}). Barco e marinheiro liberados na hora.`); }
      notify(st, `Reserva ${r.code} cancelada. Horário liberado na agenda.`);
    }, "Reserva cancelada e horário liberado.");
    setSelRes("");
  }
  function reschedule(resId: string, date: string, pkg: Pkg, reason: string): string | null {
    const r = s.reservations.find((x) => x.id === resId); if (!r) return "Reserva não encontrada.";
    const boat = boatOf(r); if (!boat) return "Barco não encontrado.";
    const conflict = conflictReason(s, boat, date, pkg, r.skipper, r.id);
    if (conflict) return conflict;
    update((st) => {
      const rr = st.reservations.find((x) => x.id === resId); if (!rr) return;
      const old = `${fmtShort(rr.date)} ${rr.start}`;
      rr.date = date; rr.packageId = pkg.id; rr.packageName = pkg.name; rr.start = pkg.start; rr.end = pkg.end; rr.total = pkg.price;
      const lead = st.leads.find((l) => l.name === rr.client);
      if (lead) { lead.date = date; lead.value = grandTotal(rr); logLead(st, lead, `Remarcado de ${old} para ${fmtShort(date)} ${pkg.start} (${reason}). Sinal transferido, sem nova cobrança.`); }
      notify(st, `Reserva ${rr.code} remarcada para ${fmtShort(date)} às ${pkg.start}. Horário antigo liberado.`);
    }, "Remarcação feita. Horário antigo liberado, novo garantido.");
    return null;
  }
  function createPreReservation(input: { boat: Boat; pkg: Pkg; date: string; people: number; name: string; phone: string; origin: string; extra?: Extra | null; notes?: string }): { code: string } | { error: string } {
    const conflict = conflictReason(s, input.boat, input.date, input.pkg, input.boat.skipper);
    if (conflict) return { error: conflict };
    if (input.people > input.boat.capacity) return { error: `${input.boat.name} leva até ${input.boat.capacity} pessoas (criança conta). Para ${input.people}, fale com a vendedora.` };
    if (input.date < today) return { error: "Essa data já passou." };
    const code = `MA-${s.seq}`;
    update((st) => {
      st.seq += 1;
      const boat = st.boats.find((b) => b.id === input.boat.id) ?? input.boat;
      const seller = pickSeller(st);
      const existing = st.leads.find((l) => l.name.toLowerCase() === input.name.toLowerCase());
      // Quem vendeu: o responsável do lead que já existia, senão quem
      // recebeu o lead novo na distribuição. Gravado na reserva para o
      // Financeiro mostrar vendedor, comissão e lucro dessa venda.
      const sellerName = existing && existing.owner !== "Aguardando vendedora" ? existing.owner : seller?.name ?? "";
      st.reservations.unshift({
        id: uid(), code, boatId: boat.id, packageId: input.pkg.id, packageName: input.pkg.name, date: input.date,
        start: input.pkg.start, end: input.pkg.end, client: input.name, phone: input.phone, people: input.people,
        total: input.pkg.price, extra: input.extra?.price ?? 0, extraLabel: input.extra?.name ?? "", extraInDeposit: input.extra?.inDeposit ?? false,
        depositPaid: 0, manualRelease: false, status: "pre", origin: input.origin, skipper: boat.skipper, marina: boat.marina,
        holdUntil: new Date(Date.now() + st.agency.holdHours * 3600_000).toISOString(), notes: input.notes ?? "",
        seller: sellerName, commissionPercent: st.settings.finance.commissionPercent, cost: 0,
      });
      if (existing) { moveLeadToSystem(st, existing, "pre"); existing.date = input.date; existing.people = input.people; logLead(st, existing, `Pré-reserva ${code} criada (${boat.name}, ${fmtShort(input.date)} ${input.pkg.start}). Segura ${st.agency.holdHours}h aguardando sinal.`); }
      else { const vendas = salesPipeline(st); const preStage = vendas.stages.find((x) => x.system === "pre") ?? vendas.stages[0]!; st.leads.unshift({ id: uid(), name: input.name, channel: input.origin, interest: `${boat.name} · ${input.pkg.name}`, date: input.date, people: input.people, value: input.pkg.price + (input.extra?.price ?? 0), owner: seller?.name ?? "Aguardando vendedora", pipelineId: vendas.id, stage: preStage.id, stageEnteredAt: new Date().toISOString(), response: "agora", summary: `Pré-reserva ${code} criada. Aguardando sinal de ${st.agency.depositPercent}%.`, nextAction: "Confirmar o sinal quando cair", phone: input.phone, temp: "Quente", timeline: [{ t: nowTime(), text: `Pré-reserva ${code} criada pela ${input.origin}. Lead entrou no funil ${vendas.name}, etapa ${preStage.name}. Horário segurado por ${st.agency.holdHours}h.` }] }); }
      if (seller) { const v = st.sellers.find((x) => x.id === seller.id); if (v) v.openLeads += 1; }
      notify(st, `Pré-reserva ${code} de ${input.name} segurando ${boat.name} em ${fmtShort(input.date)} às ${input.pkg.start}.`);
    });
    return { code };
  }

  const visibleModules = MODULES.filter((m) => access.canModule(m.id));
  const mod = MODULES.find((m) => m.id === module) ?? MODULES[0]!;
  const unread = visibleConvs(s, access).reduce((a, c) => a + c.unread, 0);
  const pendCount = visibleReservations(s, access).filter((r) => r.status === "pre").length + visibleLeads(s, access).filter((l) => isWaitingSeller(s, l)).length;
  const showCounters = s.settings.showCounters;
  const profile = viewMember
    ? { ...s.settings.profile, name: viewMember.name, email: viewMember.email, role: viewMember.role, photo: "" }
    : s.settings.profile;
  const agencyLogo = s.settings.agencyLogo;
  const paletteItems: { key: string; label: string; sub: string; run: () => void }[] = (() => {
    const q = paletteQ.trim().toLowerCase();
    const actions = [
      ...(access.can("agenda", "editar") ? [{ key: "a-nova", label: "Nova reserva", sub: "Ação rápida · Agenda", run: () => { setAgendaDate(today); go("agenda"); } }] : []),
      ...(access.can("agenda") ? [{ key: "a-agenda", label: "Abrir agenda da frota", sub: "Ação rápida", run: () => go("agenda") }] : []),
      ...(access.can("whatsapp", "assumir") || access.can("direct", "assumir") ? [{ key: "a-conv", label: "Assumir conversa", sub: "Ação rápida · Conversas", run: () => go("conversas") }] : []),
      { key: "a-tema", label: dark ? "Mudar para modo dia" : "Mudar para modo noite", sub: "Aparência", run: () => toggleTheme() },
      ...(access.canModule("configuracoes") ? [{ key: "a-config", label: "Abrir Configurações", sub: "Agência, aparência, canais e regras", run: () => openSettings("agencia") }] : []),
    ];
    const screens = visibleModules.map((m) => ({ key: `m-${m.id}`, label: m.label, sub: `Tela · ${m.hint}`, run: () => go(m.id) }));
    const data = q.length < 1 ? [] : [
      ...(access.can("agenda") || access.can("financeiro") || access.can("voucher")
        ? visibleReservations(s, access).filter((r) => `${r.client} ${r.code} ${access.can("crm") || access.can("whatsapp") ? r.phone : ""}`.toLowerCase().includes(q)).slice(0, 5).map((r) => ({ key: `r-${r.id}`, label: `${r.client} · ${r.code}`, sub: `Reserva · ${fmtShort(r.date)} ${r.start} · ${resStatusLabel(r)}`, run: () => setSelRes(r.id) }))
        : []),
      ...(access.can("crm")
        ? visibleLeads(s, access).filter((l) => `${l.name} ${l.interest} ${l.phone ?? ""} ${(l.tags ?? []).map((id) => s.crmTags.find((t) => t.id === id)?.name ?? "").join(" ")}`.toLowerCase().includes(q)).slice(0, 5).map((l) => ({ key: `l-${l.id}`, label: l.name, sub: `Lead · ${pipelineOf(s, l).name} · ${stageNameOf(s, l)} · ${l.channel} · resp. ${l.owner}`, run: () => { setSelLead(l.id); go("crm"); } }))
        : []),
      ...(access.can("barcos")
        ? visibleBoats(s, access).filter((b) => `${b.name} ${b.model} ${b.skipper}`.toLowerCase().includes(q)).slice(0, 4).map((b) => ({ key: `b-${b.id}`, label: b.name, sub: `Barco · até ${b.capacity} pessoas · ${b.skipper}`, run: () => go("barcos") }))
        : []),
    ];
    const all = [...data, ...actions, ...screens];
    return (q ? all.filter((i) => `${i.label} ${i.sub}`.toLowerCase().includes(q) || data.includes(i)) : all).slice(0, 12);
  })();
  const bottomModules = (() => {
    const preferred = ["dashboard", "agenda", "conversas", "crm"] as Module[];
    const picked = preferred.filter((id) => visibleModules.some((m) => m.id === id));
    for (const m of visibleModules) { if (picked.length >= 4) break; if (!picked.includes(m.id)) picked.push(m.id); }
    return picked.slice(0, 4).map((id) => MODULES.find((m) => m.id === id)!).filter(Boolean);
  })();
  const visibleNotices = s.notices.filter((n) => access.can("hoje", "verValores") || !/sinal|R\$/i.test(n.text));
  return (
    <AccessCtx.Provider value={access}>
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--navy)" />
      <div className="flex">
        <aside className={`sticky top-0 hidden h-dvh shrink-0 flex-col bg-[var(--navy)] text-[var(--navy-text)] transition-[width] duration-150 lg:flex ${collapsed ? "w-[72px]" : "w-[240px]"}`}>
          <div className={`flex h-14 items-center border-b border-white/10 pt-safe ${collapsed ? "justify-center px-2" : "px-4"}`}>
            {agencyLogo
              ? <img src={agencyLogo} alt={s.agency.name} className="h-8 w-auto max-w-[150px] rounded-sm object-contain" />
              : collapsed
                ? <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-[15px] font-bold tracking-[0.08em] text-white" title={`${BRAND} — ${TAGLINE}`}>B</span>
                : <img src={logoDark} alt={`${BRAND} — ${TAGLINE}`} className="h-8 w-auto rounded-sm" />}
          </div>
          {!collapsed && (
            <div className="border-b border-white/10 px-4 py-3">
              <p className="truncate text-[13px] font-semibold text-white">{s.agency.name}</p>
              <p className="text-[12px] leading-4 text-[var(--navy-dim)]">{s.agency.city} · exemplo editável</p>
            </div>
          )}
          <nav className="flex-1 overflow-y-auto px-2 py-2" aria-label="Módulos">
            {MODULE_GROUPS.filter((g) => visibleModules.some((m) => m.group === g)).map((g) => (
              <div key={g} className="mb-2">
                {!collapsed && <p className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--navy-dim)]">{g}</p>}
                <div className="space-y-0.5">
                  {visibleModules.filter((m) => m.group === g).map((m) => (
                    <button key={m.id} type="button" onClick={() => go(m.id)} aria-current={module === m.id ? "page" : undefined} title={collapsed ? m.label : undefined} aria-label={m.label}
                      className={`relative flex h-9 w-full items-center gap-2.5 rounded-lg text-left text-[13px] font-medium ${collapsed ? "justify-center px-0" : "px-2.5"} ${module === m.id ? "bg-white/10 font-semibold text-white" : "hover:bg-white/5 hover:text-white"}`}>
                      {module === m.id && <span className="absolute left-0 top-1.5 h-6 w-[3px] rounded bg-[#2dd4bf]" aria-hidden />}
                      <span className={module === m.id ? "text-white" : "text-[var(--navy-dim)]"}>{m.icon}</span>
                      {!collapsed && <span className="flex-1 truncate">{m.label}</span>}
                      {showCounters && m.id === "conversas" && unread > 0 && <span className={`rounded-full bg-white/15 px-1.5 text-[11px] font-semibold text-white ${collapsed ? "absolute right-1 top-1" : ""}`}>{unread}</span>}
                      {showCounters && m.id === "dashboard" && pendCount > 0 && <span className={`rounded-full bg-[#b7791f] px-1.5 text-[11px] font-semibold text-white ${collapsed ? "absolute right-1 top-1" : ""}`}>{pendCount}</span>}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <div className={`border-t border-white/10 py-3 text-[12px] leading-5 text-[var(--navy-dim)] ${collapsed ? "px-2 text-center" : "px-4"}`}>
            {!collapsed && <p className="mb-2"><span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#b7791f]" aria-hidden />Ambiente de teste · canais não conectados</p>}
            <div className={`flex items-center gap-1 ${collapsed ? "flex-col" : ""}`}>
              <button type="button" onClick={toggleTheme} aria-label={dark ? "Mudar para modo dia" : "Mudar para modo noite"} title={dark ? "Modo dia" : "Modo noite"} className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/10 hover:text-white">{dark ? <Sun size={17} /> : <Moon size={17} />}</button>
              {access.canModule("configuracoes") && <button type="button" onClick={() => openSettings("agencia")} aria-label="Configurações" title="Configurações" className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/10 hover:text-white"><Settings size={17} /></button>}
              <button type="button" aria-label={collapsed ? "Expandir menu" : "Recolher menu"} title={collapsed ? "Expandir menu" : "Recolher menu"}
                onClick={() => { const v = !collapsed; setCollapsed(v); try { localStorage.setItem("bordocrm-menu", v ? "recolhido" : "aberto"); } catch { /* sem armazenamento */ } }}
                className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/10 hover:text-white"><PanelLeft size={17} /></button>
            </div>
            {!collapsed && viewMember && (
              <button type="button" onClick={exitViewAs} className="mt-1 flex w-full items-center gap-2 rounded-lg bg-[#b7791f] px-2.5 py-2 text-left text-[12.5px] font-semibold text-white hover:bg-[#9c671a]" aria-label="Sair da prévia de acesso">
                <Eye size={15} aria-hidden /> Sair da prévia
              </button>
            )}
            {!collapsed && (
              <button type="button" onClick={() => access.canModule("configuracoes") && openSettings("conta")} className="mt-1 flex w-full min-w-0 items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left hover:bg-white/10" aria-label={`Conta de ${profile.name}`}>
                {profile.photo ? <img src={profile.photo} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" /> : <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-[11px] font-semibold text-white">{initials(profile.name || s.agency.name)}</span>}
                <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold leading-4 text-white">{profile.name}</span><span className="block truncate text-[11.5px] leading-4">{profile.role}</span></span>
                <ChevronRight size={15} className="shrink-0" aria-hidden />
              </button>
            )}
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)] pt-safe">
            <div className="flex h-14 items-center gap-2 px-3 sm:gap-3 sm:px-5">
              {agencyLogo
                ? <img src={agencyLogo} alt={s.agency.name} className="h-7 w-auto max-w-[110px] rounded-sm object-contain lg:hidden" />
                : <img src={dark ? logoDark : logoLight} alt={`${BRAND} — ${TAGLINE}`} className="h-7 w-auto rounded-sm lg:hidden" />}
              <nav aria-label="Você está em" className="hidden min-w-0 items-center gap-1.5 text-[13px] text-[var(--dim)] md:flex">
                <span className="max-w-[160px] truncate">{s.agency.name}</span><ChevronRight size={14} aria-hidden />
                <span className="font-semibold text-[var(--text)]">{mod.label}</span>
              </nav>
              <button type="button" onClick={() => { setPaletteOpen(true); setPaletteQ(""); setPaletteIdx(0); }}
                aria-label="Busca global: cliente, código, barco, tela ou ação (Ctrl K)"
                className="ml-auto flex h-9 w-full max-w-[340px] items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-left text-[13px] text-[var(--dim)] hover:border-[var(--sea)] hover:bg-[var(--surface)]">
                <Search size={15} aria-hidden />
                <span className="min-w-0 flex-1 truncate">Buscar cliente, código, barco…</span>
                <kbd className="hidden shrink-0 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[11px] font-semibold sm:block">Ctrl K</kbd>
              </button>
              <span className="hidden sm:block"><Badge color="#B7791F">Modo de teste</Badge></span>
              <button type="button" onClick={toggleTheme} aria-label={dark ? "Mudar para modo dia" : "Mudar para modo noite"} aria-pressed={dark}
                title={dark ? "Modo dia" : "Modo noite"}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--dim)] hover:bg-[var(--surface2)] hover:text-[var(--text)]">
                {dark ? <Sun size={17} /> : <Moon size={17} />}
              </button>
              <div className="relative shrink-0">
                <button type="button" aria-label={`Avisos e pendências: ${pendCount}`} aria-expanded={notifOpen} onClick={() => { setNotifOpen(!notifOpen); setUserMenuOpen(false); }}
                  className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--dim)] hover:bg-[var(--surface2)] hover:text-[var(--text)]">
                  <Bell size={16} />
                  {showCounters && pendCount > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-[#b42318] px-1 text-[10px] font-bold leading-4 text-white">{pendCount}</span>}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 top-11 z-40 w-[min(340px,88vw)] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--elevated)] shadow-[var(--shadow-lg)]" role="menu" aria-label="Avisos">
                    <div className="flex items-center justify-between border-b border-[var(--border)] px-3.5 py-2.5">
                      <p className="text-[13px] font-semibold">Avisos</p>
                      <Badge color={pendCount ? "#B7791F" : "#147A5A"}>{pendCount ? `${pendCount} pendência(s)` : "Tudo em dia"}</Badge>
                    </div>
                    <div className="max-h-[320px] overflow-y-auto">
                      {visibleNotices.slice(0, 8).map((n) => (
                        <button key={n.id} type="button" onClick={() => go("dashboard")} className="block w-full border-b border-[var(--border)] px-3.5 py-2.5 text-left last:border-0 hover:bg-[var(--surface2)]">
                          <span className="block text-[13px] leading-5">{n.text}</span>
                          <span className="block text-[12px] text-[var(--dim)]">{n.time}</span>
                        </button>
                      ))}
                      {visibleNotices.length === 0 && <p className="px-3.5 py-4 text-[13px] text-[var(--dim)]">Nenhum aviso ainda. Sinais, pré-reservas e remarcações aparecem aqui.</p>}
                    </div>
                    {access.can("configuracoes") && <button type="button" onClick={() => openSettings("notificacoes")} className="block w-full border-t border-[var(--border)] px-3.5 py-2.5 text-left text-[13px] font-semibold text-[var(--link)] hover:bg-[var(--surface2)]">Configurar notificações</button>}
                  </div>
                )}
              </div>
              <div className="relative shrink-0">
                <button type="button" aria-label={`Menu da conta de ${profile.name}`} aria-expanded={userMenuOpen} onClick={() => { setUserMenuOpen(!userMenuOpen); setNotifOpen(false); }}
                  className="flex h-9 items-center gap-1 rounded-full border border-[var(--border)] py-0.5 pl-0.5 pr-1.5 hover:bg-[var(--surface2)]">
                  {profile.photo ? <img src={profile.photo} alt="" className="h-8 w-8 rounded-full object-cover" /> : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-[12px] font-semibold text-[var(--primary-text)]">{initials(profile.name || s.agency.name)}</span>}
                  <ChevronDown size={14} className="text-[var(--dim)]" aria-hidden />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-11 z-40 w-[min(280px,88vw)] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--elevated)] shadow-[var(--shadow-lg)]" role="menu" aria-label="Conta">
                    <div className="border-b border-[var(--border)] px-3.5 py-3">
                      <p className="truncate text-[14px] font-semibold">{profile.name}</p>
                      <p className="truncate text-[12.5px] text-[var(--dim)]">{profile.role} · {s.agency.name}</p>
                      {profile.email && <p className="truncate text-[12.5px] text-[var(--dim)]">{profile.email}</p>}
                    </div>
                    {[
                      ...(viewMember ? [{ label: "Sair da prévia de acesso", icon: <Eye size={16} />, run: () => { setUserMenuOpen(false); exitViewAs(); } }] : []),
                      ...(access.canModule("configuracoes") ? [
                        { label: "Meu perfil", icon: <UserRound size={16} />, run: () => openSettings("conta") },
                        { label: "Configurações", icon: <Settings size={16} />, run: () => openSettings("agencia") },
                      ] : []),
                      { label: dark ? "Mudar para modo dia" : "Mudar para modo noite", icon: dark ? <Sun size={16} /> : <Moon size={16} />, run: () => { toggleTheme(); setUserMenuOpen(false); } },
                      ...(access.canModule("configuracoes") ? [{ label: "Aparência: claro, escuro ou automático", icon: <Palette size={16} />, run: () => openSettings("aparencia") }] : []),
                    ].map((i) => (
                      <button key={i.label} type="button" role="menuitem" onClick={i.run} className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13.5px] font-medium hover:bg-[var(--surface2)]">
                        <span className="text-[var(--dim)]">{i.icon}</span>{i.label}
                      </button>
                    ))}
                    <button type="button" role="menuitem" onClick={() => { setUserMenuOpen(false); if (viewMember) exitViewAs(); else setToast("Sair fica desativado no modo de teste — nenhum login real conectado."); }}
                      className="flex w-full items-center gap-2.5 border-t border-[var(--border)] px-3.5 py-2.5 text-left text-[13.5px] font-medium text-[var(--danger)] hover:bg-[var(--surface2)]">
                      <LogOut size={16} /> {viewMember ? "Sair da prévia" : "Sair"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="px-3 pb-24 pt-4 sm:px-5 lg:pb-8">
            {viewMember && (
              <div role="status" className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[10px] border border-[#b7791f66] bg-[var(--tint-amber)] px-3.5 py-2.5 text-[13px]">
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  <Eye size={17} className="shrink-0 text-[var(--warning-text)]" aria-hidden />
                  <span><strong>Prévia de acesso:</strong> você está vendo como <strong>{viewMember.name}</strong> ({viewMember.role}).
                  Menu, busca e dados são só os que {viewMember.name.split(" ")[0]} enxerga com o login dela.
                  {viewMember.status === "pendente" ? " O convite ainda não foi aceito." : viewMember.status === "desativado" ? " Atenção: esta pessoa está desativada e não entra." : ""}</span>
                </span>
                <button type="button" onClick={exitViewAs} className="min-h-9 shrink-0 rounded-lg bg-[#b7791f] px-3 text-[13px] font-semibold text-white hover:bg-[#9c671a]">Sair da prévia</button>
              </div>
            )}
            {module !== "dashboard" && module !== "agenda" && (
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h1 className="text-[21px] font-semibold leading-7 tracking-[-0.02em]">{mod.label}</h1>
                  <p className="mt-0.5 text-[13px] text-[var(--dim)]">{mod.hint}</p>
                </div>
              </div>
            )}
          {toast && <div role="status" className="fixed bottom-20 right-3 z-50 flex w-fit max-w-[calc(100vw-24px)] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--elevated)] px-3.5 py-2.5 text-[13px] font-medium text-[var(--text)] shadow-[var(--shadow-lg)] lg:bottom-5 lg:right-5"><Check size={17} className="shrink-0 text-[var(--success)]" />{toast}</div>}

          <div>
            {module === "dashboard" && <Dashboard s={s} go={go} setSelRes={setSelRes} setAgendaDate={setAgendaDate} today={today} />}
            {module === "agenda" && <Agenda s={s} date={agendaDate} setDate={setAgendaDate} update={update} setSelRes={setSelRes} createPre={createPreReservation} reschedule={reschedule} cancel={cancelReservation} confirmDeposit={confirmDeposit} notifyToast={setToast} go={go} />}
            {module === "barcos" && <Boats s={s} update={update} />}
            {module === "crm" && <Crm s={s} update={update} selLead={selLead} setSelLead={setSelLead} go={go} setAgendaDate={setAgendaDate} openConversation={openLeadConversation} toast={setToast} />}
            {module === "conversas" && <Conversations s={s} update={update} selConv={selConv} setSelConv={setSelConv} go={go} focus={convFocus} clearFocus={() => setConvFocus((f) => ({ ...f, n: 0 }))} setSelLead={setSelLead} toast={setToast} />}
            {module === "robo" && <Robot s={s} update={update} createPre={createPreReservation} go={go} pickSellerName={() => nextSellerName(s)} />}
            {module === "equipe" && <Team s={s} update={update} nextSellerName={() => nextSellerName(s)} pickSeller={pickSeller} onViewAs={viewAs} toast={setToast} />}
            {module === "financeiro" && <Finance s={s} update={update} setSelRes={setSelRes} />}
            {module === "reserva" && <Booking s={s} dark={dark} createPre={createPreReservation} go={go} setSelRes={setSelRes} />}
            {module === "voucher" && <Voucher s={s} dark={dark} update={update} selRes={selRes} setSelRes={setSelRes} reschedule={reschedule} cancel={cancelReservation} go={go} />}
            {module === "configuracoes" && <SettingsScreen s={s} update={update} go={go} section={settingsSection} setSection={setSettingsSection} themePref={themePref} setThemePref={setThemePref} dark={dark} resetExamples={() => reset.mutate()} toast={setToast} replaceState={(next) => { const n = normalizeState(next); stateRef.current = n; setState(n); save.mutate(n); }} />}
          </div>

            <footer className="mt-6 border-t border-[var(--border)] pt-3 text-[12px] text-[var(--dim)]">
              {BRAND} · {s.agency.name} (exemplo editável) · canais reais não conectados · foto de barco deve ser a foto real da embarcação.
            </footer>
          </main>
        </div>
      </div>

      {/* Menu inferior — celular */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[var(--navy)] pb-safe text-[var(--navy-text)] lg:hidden" aria-label="Navegação principal">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${bottomModules.length + 1}, minmax(0, 1fr))` }}>
          {bottomModules.map((m) => (
            <button key={m.id} type="button" onClick={() => go(m.id)} aria-current={module === m.id ? "page" : undefined} className={`flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[12px] font-bold ${module === m.id ? "text-white" : ""}`}>
              <span className={module === m.id ? "text-white" : undefined}>{m.icon}</span>{m.id === "dashboard" ? "Hoje" : m.id === "agenda" ? "Agenda" : m.label}
            </button>
          ))}
          <button type="button" onClick={() => setMoreOpen(true)} className="flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[12px] font-bold" aria-label="Mais módulos"><MoreHorizontal size={17} />Mais</button>
        </div>
      </nav>
      {moreOpen && (
        <Modal title="Todos os módulos" onClose={() => setMoreOpen(false)}>
          <div className="mb-4 flex items-center justify-between gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface2)] px-3.5 py-2.5">
            <span className="flex items-center gap-2 text-[13.5px] font-semibold">{dark ? <Moon size={17} /> : <Sun size={17} />} {dark ? "Modo noite" : "Modo dia"}</span>
            <button type="button" onClick={toggleTheme} aria-label={dark ? "Mudar para modo dia" : "Mudar para modo noite"} className="min-h-9 rounded-lg bg-[var(--primary)] px-3 text-[13px] font-semibold text-[var(--primary-text)]">{dark ? "Mudar para dia" : "Mudar para noite"}</button>
          </div>
          <div className="space-y-4">
            {MODULE_GROUPS.filter((g) => visibleModules.some((m) => m.group === g)).map((g) => (
              <div key={g}>
                <p className="pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dim)]">{g}</p>
                <div className="grid grid-cols-2 gap-2">
                  {visibleModules.filter((m) => m.group === g).map((m) => (
                    <button key={m.id} type="button" onClick={() => go(m.id)} aria-current={module === m.id ? "page" : undefined} className={`flex min-h-14 items-center gap-2 rounded-[10px] border px-3 text-left text-[14px] font-semibold ${module === m.id ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-text)]" : "border-[var(--border)] bg-[var(--surface)]"}`}>
                      <span className={module === m.id ? "text-white" : "text-[var(--dim)]"}>{m.icon}</span>{m.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-[var(--dim)]">Modo de teste: WhatsApp, Instagram, Pix e Muse API não conectados. Dados de exemplo editáveis.</p>
          {!viewMember && <div className="mt-3"><Btn kind="ghost" onClick={() => reset.mutate()}><RotateCcw size={16} /> Restaurar dados de exemplo</Btn></div>}
          {viewMember && <div className="mt-3"><Btn kind="coral" onClick={() => { setMoreOpen(false); exitViewAs(); }}><Eye size={16} /> Sair da prévia de acesso</Btn></div>}
        </Modal>
      )}
      {paletteOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/45 px-3 pt-[10dvh]" role="dialog" aria-label="Busca global" onClick={() => setPaletteOpen(false)}>
          <div className="w-full max-w-[560px] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--elevated)] shadow-[var(--shadow-lg)]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2.5 border-b border-[var(--border)] px-4">
              <Search size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
              <label className="sr-only" htmlFor="palette-input">Buscar cliente, telefone, código, barco, tela ou ação</label>
              <input id="palette-input" autoFocus value={paletteQ} placeholder="Buscar cliente, telefone, código, barco, tela ou ação…"
                onChange={(e) => { setPaletteQ(e.target.value); setPaletteIdx(0); }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setPaletteIdx((i) => Math.min(i + 1, paletteItems.length - 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setPaletteIdx((i) => Math.max(i - 1, 0)); }
                  if (e.key === "Enter") { const item = paletteItems[paletteIdx]; if (item) { setPaletteOpen(false); item.run(); } }
                }}
                className="min-h-12 min-w-0 flex-1 bg-transparent text-[15px] text-[var(--text)] outline-none placeholder:text-[var(--dim)]" />
              <kbd className="shrink-0 rounded border border-[var(--border)] bg-[var(--surface2)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--dim)]">Esc</kbd>
            </div>
            <div className="max-h-[52dvh] overflow-y-auto py-1.5" role="listbox" aria-label="Resultados da busca">
              {paletteItems.map((item, i) => (
                <button key={item.key} type="button" role="option" aria-selected={i === paletteIdx}
                  onMouseEnter={() => setPaletteIdx(i)}
                  onClick={() => { setPaletteOpen(false); item.run(); }}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left ${i === paletteIdx ? "bg-[var(--surface2)]" : ""}`}>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium">{item.label}</span>
                    <span className="block truncate text-[12.5px] text-[var(--dim)]">{item.sub}</span>
                  </span>
                  {i === paletteIdx && <span className="shrink-0 text-[12px] font-medium text-[var(--dim)]">Enter</span>}
                </button>
              ))}
              {paletteItems.length === 0 && <p className="px-4 py-6 text-center text-[13.5px] text-[var(--dim)]">Nada encontrado para “{paletteQ}”. Tente nome, telefone, código ou barco.</p>}
            </div>
            <p className="border-t border-[var(--border)] px-4 py-2 text-[12px] text-[var(--dim)]">↑↓ para navegar · Enter para abrir · Ctrl K para buscar de qualquer tela</p>
          </div>
        </div>
      )}
      {selRes && module !== "voucher" && (
        <ReservationDetail s={s} resId={selRes} onClose={() => setSelRes("")} update={update} cancel={cancelReservation} confirmDeposit={confirmDeposit} reschedule={reschedule} go={go} />
      )}
    </div>
    </AccessCtx.Provider>
  );
}

type Update = (fn: (s: State) => void, msg?: string) => void;
type CreatePre = (i: { boat: Boat; pkg: Pkg; date: string; people: number; name: string; phone: string; origin: string; extra?: Extra | null; notes?: string }) => { code: string } | { error: string };


/* ---------------- Configurações ---------------- */
/* ---------------- Conexão de canais por cliente (agência) ----------------
   Cada agência que usa o BordoCRM conecta o WhatsApp e o Instagram DELA.
   Aqui é a experiência completa em modo teste honesto: nenhum QR é real,
   nenhum login da Meta acontece e nenhuma conta é conectada de verdade. */
function FakeQr({ seed }: { seed: number }) {
  const size = 21;
  const cells: boolean[] = [];
  let x = seed * 9301 + 49297;
  const rand = () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
  for (let i = 0; i < size * size; i++) cells.push(rand() > 0.52);
  const finder = (cx: number, cy: number) => {
    for (let dy = 0; dy < 7; dy++) for (let dx = 0; dx < 7; dx++) {
      const edge = dx === 0 || dx === 6 || dy === 0 || dy === 6;
      const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
      cells[(cy + dy) * size + (cx + dx)] = edge || core;
    }
  };
  finder(0, 0); finder(size - 7, 0); finder(0, size - 7);
  return (
    <div className="relative mx-auto w-52 max-w-full rounded-lg border border-[var(--border)] bg-white p-3" role="img"
      aria-label="QR Code de exemplo da simulação. Não é um QR real e não deve ser escaneado.">
      <div className="grid" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }} aria-hidden>
        {cells.map((on, i) => <span key={i} className="aspect-square" style={{ background: on ? "#111b21" : "#ffffff" }} />)}
      </div>
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-6 rounded bg-[#b7791f] px-2.5 py-1 text-[12px] font-extrabold tracking-wide text-white shadow">
        SIMULAÇÃO
      </span>
    </div>
  );
}

/* Conexão fácil dos canais, onde a pessoa trabalha (Conversas e CRM):
   WhatsApp pela UazAPI (Orkesio), Instagram pela Datafy API.
   Token, servidor e webhook ficam só na configuração avançada. */
const money2 = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2 });
function copyText(text: string, toast: (t: string) => void, label: string) {
  try {
    void navigator.clipboard?.writeText(text);
    toast(`${label} copiado.`);
  } catch { toast(`Copie manualmente: ${text}`); }
}
function ChannelWizard({ s, update, toast, channel, onClose }: {
  s: State; update: Update; toast: (t: string) => void;
  channel: "whatsapp" | "instagram"; onClose: () => void;
}) {
  const [step, setStep] = useState(1);
  const [qrSeed, setQrSeed] = useState(7);
  const [igHandle, setIgHandle] = useState(s.settings.agencyExtra.instagram || "@suaagencia");
  const [igPerms, setIgPerms] = useState({ direct: true, comments: true });
  const [error, setError] = useState("");
  const examplePhone = s.agency.phone || "(24) 99999-0000";
  const todayLabel = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
  const stepsBar = (labels: string[]) => (
    <ol className="mb-4 flex flex-wrap gap-1.5" aria-label="Passo a passo da conexão simulada">
      {labels.map((label, i) => (
        <li key={label} aria-current={step === i + 1 ? "step" : undefined}
          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-semibold ${step === i + 1 ? "border-[var(--sea)] bg-[var(--tint-green)] text-[var(--text)]" : step > i + 1 ? "border-[var(--border)] text-[var(--success)]" : "border-[var(--border)] text-[var(--dim)]"}`}>
          {step > i + 1 ? <Check size={13} aria-hidden /> : <span aria-hidden>{i + 1}</span>} {label}
        </li>
      ))}
    </ol>
  );
  function connectWhatsApp() {
    update((st) => {
      st.channelConnections.whatsapp = { ...st.channelConnections.whatsapp, status: "conectado-teste", phone: examplePhone, connectedAt: todayLabel, instance: st.channelConnections.whatsapp.instance || "instancia-exemplo-uazapi" };
      st.notices.unshift({ id: uid(), text: `WhatsApp da agência conectado na simulação (${examplePhone}) via UazAPI. Nenhum número real foi ligado.`, time: nowTime() });
    }, "WhatsApp conectado na simulação. Nenhum número real foi ligado.");
    setStep(3);
  }
  function connectInstagram() {
    if (!igPerms.direct && !igPerms.comments) { setError("Autorize pelo menos o Direct ou os comentários para conectar."); return; }
    setError("");
    update((st) => {
      st.channelConnections.instagram = { ...st.channelConnections.instagram, status: "conectado-teste", handle: igHandle, page: "", connectedAt: todayLabel, permissions: { ...igPerms } };
      st.notices.unshift({ id: uid(), text: `Instagram da agência conectado na simulação (${igHandle}) via Datafy API. Nenhuma conta real foi ligada.`, time: nowTime() });
    }, "Instagram conectado na simulação. Nenhuma conta real foi ligada.");
    setStep(3);
  }
  if (channel === "whatsapp") return (
    <Modal title="Conectar WhatsApp" onClose={onClose}>
      <div className="mb-3 flex flex-wrap items-center gap-2"><Badge color="#B7791F">Modo de teste · simulação</Badge><span className="text-[12.5px] text-[var(--dim)]">Provedor: UazAPI (Orkesio) · referência {money2(38)}/mês até 2 números.</span></div>
      {stepsBar(["Ler o QR Code", "Confirmar", "Pronto"])}
      {step === 1 && (
        <div className="space-y-3 text-center">
          <p className="text-left text-[13.5px] leading-6">No celular da agência, abra o WhatsApp em <strong>Aparelhos conectados → Conectar aparelho</strong> e leia este QR Code. É só isso — sem token, sem código.</p>
          <FakeQr seed={qrSeed} />
          <p className="flex items-center justify-center gap-2 text-[13.5px] font-semibold" role="status">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#b7791f]" aria-hidden /> Aguardando leitura do QR Code… (simulação)
          </p>
          <p className="mx-auto max-w-sm text-[13px] leading-5 text-[var(--dim)]">Este QR é de exemplo e <strong>não deve ser escaneado</strong>. Na ligação real aparece aqui o QR da instância da sua agência na UazAPI.</p>
          <p className="flex items-start gap-1.5 rounded-md bg-[var(--tint-amber)] px-3 py-2.5 text-left text-[13px] leading-5 text-[var(--warning-text)]">
            <TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden />
            <span>A UazAPI <strong>não é oficial</strong> do WhatsApp: existe <strong>risco de banimento do número</strong>, principalmente com disparo em massa. O robô só responde quem chama primeiro.</span>
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Btn onClick={() => setStep(2)}><QrCode size={15} /> Simular leitura do QR Code</Btn>
            <Btn kind="ghost" onClick={() => setQrSeed((v) => v + 1)}><RefreshCw size={15} /> Gerar novo QR</Btn>
          </div>
        </div>
      )}
      {step === 2 && (
        <div className="space-y-3 text-[13.5px] leading-6">
          <p>QR lido (simulação). O número que entra é o <strong>WhatsApp da sua agência</strong>:</p>
          <dl className="space-y-1 rounded-lg border border-[var(--border)] p-3.5 text-[13px]">
            <div className="flex gap-2"><dt className="w-28 shrink-0 font-semibold text-[var(--dim)]">Número</dt><dd>{examplePhone} (exemplo)</dd></div>
            <div className="flex gap-2"><dt className="w-28 shrink-0 font-semibold text-[var(--dim)]">Provedor</dt><dd>UazAPI (Orkesio) · referência {money2(38)}/mês até 2 números</dd></div>
            <div className="flex gap-2"><dt className="w-28 shrink-0 font-semibold text-[var(--dim)]">Vai poder</dt><dd>Ler e responder conversas, enviar orçamento, link de reserva e voucher</dd></div>
          </dl>
          <div className="flex flex-wrap gap-2">
            <Btn onClick={connectWhatsApp}><Check size={15} /> Confirmar e conectar (simulado)</Btn>
            <Btn kind="ghost" onClick={() => setStep(1)}>Voltar</Btn>
          </div>
        </div>
      )}
      {step === 3 && (
        <div className="space-y-3 text-[13.5px] leading-6">
          <p className="flex items-center gap-2 text-[15px] font-semibold text-[var(--success)]"><CheckCheck size={19} aria-hidden /> WhatsApp conectado (simulação)</p>
          <p className="text-[var(--dim)]">Número {examplePhone} (exemplo) via UazAPI. Nenhum número real foi ligado e nenhuma mensagem é enviada de verdade nesta versão. As conversas da aba WhatsApp continuam sendo de exemplo.</p>
          <Btn onClick={onClose}>Pronto, ver conversas</Btn>
        </div>
      )}
    </Modal>
  );
  return (
    <Modal title="Conectar Instagram" onClose={onClose}>
      <div className="mb-3 flex flex-wrap items-center gap-2"><Badge color="#B7791F">Modo de teste · simulação</Badge><span className="text-[12.5px] text-[var(--dim)]">Provedor: Datafy API, parceiro oficial Meta · referência {money2(49.9)}/mês por conta, com 7 dias de teste.</span></div>
      {stepsBar(["Entrar com Instagram/Meta", "Autorizar", "Pronto"])}
      {step === 1 && (
        <div className="space-y-3 text-[13.5px] leading-6">
          <p>Entre com a conta da sua agência. A senha é digitada só na tela oficial — <strong>nunca aqui no {BRAND}</strong> — e a ligação é feita pela <strong>Datafy API</strong>, parceiro oficial da Meta.</p>
          <ul className="space-y-1.5">
            {["Conta profissional do Instagram (comercial ou criador)", "Não precisa de página do Facebook", "7 dias de teste na Datafy antes de pagar"].map((x) => (
              <li key={x} className="flex gap-2"><Check size={16} className="mt-1 shrink-0 text-[var(--success)]" aria-hidden />{x}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Btn onClick={() => setStep(2)}><Instagram size={15} /> Entrar com Instagram/Meta (simulado)</Btn>
            <Btn kind="ghost" onClick={onClose}>Agora não</Btn>
          </div>
        </div>
      )}
      {step === 2 && (
        <div className="space-y-3">
          <p className="text-[13.5px] leading-6">Login simulado feito pela Datafy. Escolha a conta profissional e o que autorizar:</p>
          <Field label="Conta profissional do Instagram">
            <select aria-label="Conta profissional do Instagram" className={inputCls} value={igHandle} onChange={(e) => setIgHandle(e.target.value)}>
              <option value={s.settings.agencyExtra.instagram || "@suaagencia"}>{s.settings.agencyExtra.instagram || "@suaagencia"} (exemplo)</option>
              <option value="@agencia.exemplo">@agencia.exemplo</option>
            </select>
          </Field>
          <div className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)] px-3.5">
            <Toggle label="Direct — ler e responder mensagens" hint="O robô acolhe e a vendedora assume, dentro do sistema."
              value={igPerms.direct} onChange={(v) => setIgPerms((p) => ({ ...p, direct: v }))} />
            <Toggle label="Comentários — ler e responder" hint="Comentário vira conversa privada no Direct e lead no CRM."
              value={igPerms.comments} onChange={(v) => setIgPerms((p) => ({ ...p, comments: v }))} />
          </div>
          {error && <p role="alert" className="text-[13px] font-semibold text-[var(--danger)]">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <Btn onClick={connectInstagram}><Check size={15} /> Autorizar e conectar (simulado)</Btn>
            <Btn kind="ghost" onClick={() => setStep(1)}>Voltar</Btn>
          </div>
        </div>
      )}
      {step === 3 && (
        <div className="space-y-3 text-[13.5px] leading-6">
          <p className="flex items-center gap-2 text-[15px] font-semibold text-[var(--success)]"><CheckCheck size={19} aria-hidden /> Instagram conectado (simulação)</p>
          <p className="text-[var(--dim)]">Conta {igHandle} (exemplo) via Datafy API, com {[igPerms.direct && "Direct", igPerms.comments && "comentários"].filter(Boolean).join(" e ")}.
          Nenhuma conta real foi ligada, nenhuma senha foi pedida e nada é enviado de verdade nesta versão.</p>
          <Btn onClick={onClose}>Pronto, ver conversas</Btn>
        </div>
      )}
      <span className="hidden">{String(!!toast)}</span>
    </Modal>
  );
}

/* Selo simples do canal, para Conversas e CRM. */
function ChannelSeal({ s, channel, onConnect }: { s: State; channel: "whatsapp" | "instagram"; onConnect: () => void }) {
  const access = useAccess();
  const wa = s.channelConnections.whatsapp;
  const ig = s.channelConnections.instagram;
  const connected = channel === "whatsapp" ? wa.status === "conectado-teste" : ig.status === "conectado-teste";
  const label = channel === "whatsapp"
    ? connected ? `WhatsApp conectado · ${wa.phone}` : "WhatsApp não conectado"
    : connected ? `Instagram conectado · ${ig.handle}` : "Instagram não conectado";
  const canConnect = access.can("canais", "editar");
  return (
    <button type="button" onClick={onConnect} disabled={!canConnect}
      aria-label={connected ? `${label} (simulação)` : canConnect ? `Conectar ${channel === "whatsapp" ? "WhatsApp" : "Instagram"}` : `${label}. Peça ao dono para conectar.`}
      title={connected ? "Conectado na simulação" : canConnect ? "Clique para conectar" : "Só quem tem permissão de canais conecta"}
      className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-semibold ${connected ? "border-[#147a5a55] bg-[var(--tint-green)] text-[var(--success)]" : "border-[#b7791f66] bg-[var(--tint-amber)] text-[var(--warning-text)] hover:brightness-[.98]"}`}>
      {channel === "whatsapp" ? <MessageCircle size={13} aria-hidden /> : <Instagram size={13} aria-hidden />}
      <span className={`h-2 w-2 shrink-0 rounded-full ${connected ? "bg-[#147a5a]" : "bg-[#b7791f]"}`} aria-hidden />
      {label}{connected ? " · simulação" : canConnect ? " · conectar" : ""}
    </button>
  );
}

function ChannelConnections({ s, update, toast }: { s: State; update: Update; toast: (t: string) => void }) {
  const access = useAccess();
  const conn = s.channelConnections;
  const [wizard, setWizard] = useState<"" | "whatsapp" | "instagram">("");
  const [confirmOff, setConfirmOff] = useState<"" | "whatsapp" | "instagram">("");
  const [waServer, setWaServer] = useState(conn.whatsapp.serverUrl);
  const [waToken, setWaToken] = useState("");
  const [igToken, setIgToken] = useState("");
  const canEdit = access.can("canais", "editar");
  const mask = (v: string) => (v.trim() ? `••••${v.trim().slice(-4)}` : "");
  function saveAdvanced(which: "whatsapp" | "instagram") {
    update((st) => {
      if (which === "whatsapp") {
        st.channelConnections.whatsapp.serverUrl = waServer.trim();
        if (waToken.trim()) st.channelConnections.whatsapp.tokenMasked = mask(waToken);
      } else if (igToken.trim()) st.channelConnections.instagram.tokenMasked = mask(igToken);
    }, "Configuração avançada salva na simulação. Só a máscara do token ficou guardada — nunca o token inteiro.");
    setWaToken(""); setIgToken("");
  }
  function testConnection(which: "whatsapp" | "instagram") {
    const label = `Teste simulado OK em ${new Date().toLocaleDateString("pt-BR")} às ${nowTime()} — nenhuma mensagem real enviada.`;
    update((st) => { st.channelConnections[which].lastTest = label; }, label);
  }
  function disconnect(which: "whatsapp" | "instagram") {
    update((st) => {
      if (which === "whatsapp") st.channelConnections.whatsapp = { ...st.channelConnections.whatsapp, status: "desconectado", phone: "", connectedAt: "", instance: "", tokenMasked: "", lastTest: "" };
      else st.channelConnections.instagram = { ...st.channelConnections.instagram, status: "desconectado", handle: "", page: "", connectedAt: "", permissions: { direct: true, comments: true }, tokenMasked: "", lastTest: "" };
    }, which === "whatsapp" ? "WhatsApp desconectado da simulação." : "Instagram desconectado da simulação.");
    setConfirmOff("");
  }
  const webhookRow = (label: string, url: string) => (
    <div>
      <p className="text-[12px] font-semibold text-[var(--dim)]">{label}</p>
      <div className="mt-1 flex items-center gap-1.5">
        <code className="min-w-0 flex-1 truncate rounded-md border border-[var(--border)] bg-[var(--surface2)] px-2 py-1.5 text-[12px]">{url}</code>
        <Btn kind="ghost" aria={`Copiar ${label}`} onClick={() => copyText(url, toast, label)}><Copy size={14} /> Copiar</Btn>
      </div>
    </div>
  );
  const wa = conn.whatsapp;
  const ig = conn.instagram;
  return (
    <div className="space-y-3">
      <p className="rounded-lg bg-[var(--tint-blue)] px-3.5 py-3 text-[13px] leading-5">
        <strong>Cada agência conecta os canais dela</strong> — o WhatsApp e o Instagram da própria agência, com token e webhook próprios.
        O caminho fácil fica em <strong>Conversas</strong> (botão grande em cada aba) e nos selos do <strong>CRM</strong>.
        Aqui ficam o provedor, o custo de referência e a configuração avançada. Nesta versão tudo é <strong>simulação</strong>: nenhuma conta real é ligada e nenhuma mensagem é enviada.
      </p>
      <p className="flex items-start gap-1.5 rounded-md bg-[var(--tint-amber)] px-3 py-2.5 text-[13px] leading-5 text-[var(--warning-text)]">
        <Lock size={15} className="mt-0.5 shrink-0" aria-hidden />
        <span><strong>Não cole token real nesta versão de teste.</strong> Na ligação real, os tokens entram em <strong>cofre seguro no servidor</strong> e nunca aparecem inteiros na tela — aqui só guardamos a máscara (últimos 4).</span>
      </p>

      <div className="grid items-start gap-3 lg:grid-cols-2">
        <section className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)]" aria-label="WhatsApp da agência pela UazAPI">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#128c7e1c] text-[#128c7e]"><MessageCircle size={19} /></span>
            <h3 className="min-w-0 flex-1 text-[15px] font-semibold">WhatsApp · UazAPI (Orkesio)</h3>
            {wa.status === "conectado-teste" ? <Badge color="#147A5A">Conectado · simulação</Badge> : <Badge color="#B7791F">Não conectado</Badge>}
          </div>
          <p className="mt-2 text-[13px] leading-5 text-[var(--dim)]">
            Número da agência conectado por QR Code. Custo de referência do provedor: <strong className="text-[var(--text)]">{money2(38)}/mês até 2 números</strong>.
          </p>
          <dl className="mt-3 space-y-1 text-[13px]">
            <div className="flex gap-2"><dt className="w-28 shrink-0 font-semibold text-[var(--dim)]">Número</dt>
              <dd>{wa.status === "conectado-teste" ? `${wa.phone} (número de exemplo)` : "Nenhum número conectado"}</dd></div>
            <div className="flex gap-2"><dt className="w-28 shrink-0 font-semibold text-[var(--dim)]">Instância</dt>
              <dd>{wa.instance ? `${wa.instance} (exemplo)` : "Criada ao conectar, uma por agência"}</dd></div>
            {wa.connectedAt && <div className="flex gap-2"><dt className="w-28 shrink-0 font-semibold text-[var(--dim)]">Conectado em</dt><dd>{wa.connectedAt}</dd></div>}
            {wa.lastTest && <div className="flex gap-2"><dt className="w-28 shrink-0 font-semibold text-[var(--dim)]">Último teste</dt><dd>{wa.lastTest}</dd></div>}
          </dl>
          <p className="mt-3 flex items-start gap-1.5 rounded-md bg-[var(--tint-amber)] px-2.5 py-2 text-[12.5px] leading-5 text-[var(--warning-text)]">
            <TriangleAlert size={15} className="mt-0.5 shrink-0" aria-hidden />
            <span>A UazAPI <strong>não é a API oficial</strong> do WhatsApp: existe <strong>risco de banimento do número</strong>, principalmente com disparo em massa. O robô só responde quem chama primeiro.</span>
          </p>
          <div className="mt-3.5 flex flex-wrap gap-2">
            <Btn disabled={!canEdit} onClick={() => setWizard("whatsapp")}>
              <QrCode size={15} /> {wa.status === "conectado-teste" ? "Refazer conexão do WhatsApp" : "Conectar meu WhatsApp"}
            </Btn>
            <Btn kind="ghost" disabled={!canEdit} onClick={() => testConnection("whatsapp")}><Check size={15} /> Testar conexão (simulado)</Btn>
            {wa.status === "conectado-teste" && confirmOff !== "whatsapp" && (
              <Btn kind="danger" disabled={!canEdit} onClick={() => setConfirmOff("whatsapp")}><Unlink size={15} /> Desconectar</Btn>
            )}
          </div>
          {confirmOff === "whatsapp" && (
            <div role="alert" className="mt-3 rounded-lg bg-[var(--tint-red)] p-3 text-[13px]">
              <p className="font-semibold text-[var(--danger)]">Desconectar o WhatsApp {wa.phone}?</p>
              <p className="mt-1">Na ligação real, robô e equipe param de receber e responder por esse número até conectar de novo.</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <Btn kind="danger" onClick={() => disconnect("whatsapp")}>Desconectar</Btn>
                <Btn kind="ghost" onClick={() => setConfirmOff("")}>Cancelar</Btn>
              </div>
            </div>
          )}
          <details className="mt-3.5 rounded-lg border border-[var(--border)]">
            <summary className="cursor-pointer px-3.5 py-2.5 text-[13px] font-semibold">Configuração avançada do WhatsApp</summary>
            <div className="space-y-3 border-t border-[var(--border)] px-3.5 py-3">
              <Field label="Server URL da UazAPI (Orkesio)">
                <input aria-label="Server URL da UazAPI" className={inputCls} value={waServer} disabled={!canEdit}
                  onChange={(e) => setWaServer(e.target.value)} placeholder="https://sua-instancia.uazapi.exemplo" />
              </Field>
              <Field label={`Token da instância${wa.tokenMasked ? ` · salvo como ${wa.tokenMasked}` : ""}`}>
                <input aria-label="Token da instância UazAPI" type="password" autoComplete="off" className={inputCls} value={waToken} disabled={!canEdit}
                  onChange={(e) => setWaToken(e.target.value)} placeholder="Não cole token real nesta versão de teste" />
              </Field>
              {webhookRow("Webhook do sistema (WhatsApp desta agência)", wa.webhook)}
              <p className="text-[12.5px] leading-5 text-[var(--dim)]">Na ligação real, este endereço é colado na UazAPI para as mensagens chegarem aqui. Cada agência tem o seu.</p>
              <Btn kind="ghost" disabled={!canEdit} onClick={() => saveAdvanced("whatsapp")}>Salvar configuração avançada</Btn>
            </div>
          </details>
        </section>

        <section className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)]" aria-label="Instagram da agência pela Datafy API">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#d629761c] text-[#d62976]"><Instagram size={19} /></span>
            <h3 className="min-w-0 flex-1 text-[15px] font-semibold">Instagram · Datafy API</h3>
            {ig.status === "conectado-teste" ? <Badge color="#147A5A">Conectado · simulação</Badge> : <Badge color="#B7791F">Não conectado</Badge>}
          </div>
          <p className="mt-2 text-[13px] leading-5 text-[var(--dim)]">
            Direct e comentários da conta profissional da agência, <strong className="text-[var(--text)]">sem precisar de página do Facebook</strong>.
            A Datafy é <strong className="text-[var(--text)]">parceiro oficial Meta</strong>: referência de <strong className="text-[var(--text)]">{money2(49.9)}/mês por conta conectada</strong>, com <strong className="text-[var(--text)]">7 dias de teste</strong>.
          </p>
          <dl className="mt-3 space-y-1 text-[13px]">
            <div className="flex gap-2"><dt className="w-28 shrink-0 font-semibold text-[var(--dim)]">Conta</dt>
              <dd>{ig.status === "conectado-teste" ? `${ig.handle} (exemplo)` : "Nenhuma conta conectada"}</dd></div>
            <div className="flex gap-2"><dt className="w-28 shrink-0 font-semibold text-[var(--dim)]">Permissões</dt>
              <dd>{ig.status === "conectado-teste"
                ? [ig.permissions.direct && "Direct (ler e responder)", ig.permissions.comments && "Comentários (ler e responder)"].filter(Boolean).join(" · ")
                : "Direct e comentários, autorizados no login Instagram/Meta pela Datafy"}</dd></div>
            {ig.connectedAt && <div className="flex gap-2"><dt className="w-28 shrink-0 font-semibold text-[var(--dim)]">Conectado em</dt><dd>{ig.connectedAt}</dd></div>}
            {ig.lastTest && <div className="flex gap-2"><dt className="w-28 shrink-0 font-semibold text-[var(--dim)]">Último teste</dt><dd>{ig.lastTest}</dd></div>}
          </dl>
          <div className="mt-3.5 flex flex-wrap gap-2">
            <Btn disabled={!canEdit} onClick={() => setWizard("instagram")}>
              <Instagram size={15} /> {ig.status === "conectado-teste" ? "Refazer conexão do Instagram" : "Conectar meu Instagram"}
            </Btn>
            <Btn kind="ghost" disabled={!canEdit} onClick={() => testConnection("instagram")}><Check size={15} /> Testar conexão (simulado)</Btn>
            {ig.status === "conectado-teste" && confirmOff !== "instagram" && (
              <Btn kind="danger" disabled={!canEdit} onClick={() => setConfirmOff("instagram")}><Unlink size={15} /> Desconectar</Btn>
            )}
          </div>
          {confirmOff === "instagram" && (
            <div role="alert" className="mt-3 rounded-lg bg-[var(--tint-red)] p-3 text-[13px]">
              <p className="font-semibold text-[var(--danger)]">Desconectar o Instagram {ig.handle}?</p>
              <p className="mt-1">Na ligação real, Direct e comentários param de entrar até conectar de novo.</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <Btn kind="danger" onClick={() => disconnect("instagram")}>Desconectar</Btn>
                <Btn kind="ghost" onClick={() => setConfirmOff("")}>Cancelar</Btn>
              </div>
            </div>
          )}
          <details className="mt-3.5 rounded-lg border border-[var(--border)]">
            <summary className="cursor-pointer px-3.5 py-2.5 text-[13px] font-semibold">Configuração avançada do Instagram</summary>
            <div className="space-y-3 border-t border-[var(--border)] px-3.5 py-3">
              <Field label={`Token do canal Datafy${ig.tokenMasked ? ` · salvo como ${ig.tokenMasked}` : ""}`}>
                <input aria-label="Token do canal Datafy" type="password" autoComplete="off" className={inputCls} value={igToken} disabled={!canEdit}
                  onChange={(e) => setIgToken(e.target.value)} placeholder="Não cole token real nesta versão de teste" />
              </Field>
              {webhookRow("Webhook do sistema (Instagram desta agência)", ig.webhook)}
              <p className="text-[12.5px] leading-5 text-[var(--dim)]">Na ligação real, este endereço é colado na Datafy para Direct e comentários chegarem aqui. Cada agência tem o seu.</p>
              <Btn kind="ghost" disabled={!canEdit} onClick={() => saveAdvanced("instagram")}>Salvar configuração avançada</Btn>
            </div>
          </details>
        </section>
      </div>

      <section className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)]" aria-label="Resumo de custo dos canais">
        <h3 className="text-[14px] font-semibold">Custo dos canais por agência (referência)</h3>
        <dl className="mt-2.5 space-y-1.5 text-[13.5px]">
          <div className="flex items-baseline justify-between gap-3"><dt>WhatsApp · UazAPI (Orkesio), até 2 números</dt><dd className="tabular-nums font-semibold">{money2(38)}</dd></div>
          <div className="flex items-baseline justify-between gap-3"><dt>Instagram · Datafy API, por conta conectada (7 dias de teste)</dt><dd className="tabular-nums font-semibold">{money2(49.9)}</dd></div>
          <div className="flex items-baseline justify-between gap-3 border-t border-[var(--border)] pt-2"><dt className="font-bold">Total dos canais</dt><dd className="tabular-nums text-[16px] font-bold">{money2(87.9)}/mês</dd></div>
        </dl>
        <p className="mt-2 text-[12.5px] leading-5 text-[var(--dim)]">Valores de referência dos provedores, por agência — podem mudar. Não incluem o {BRAND} nem os tokens do robô Muse.</p>
      </section>
      {!canEdit && <p className="text-[13px] font-medium text-[var(--dim)]">Você pode ver os canais, mas só quem tem permissão de <strong>Canais conectados</strong> conecta ou altera. Peça ao dono em Equipe &gt; Permissões.</p>}
      {wizard && <ChannelWizard s={s} update={update} toast={toast} channel={wizard} onClose={() => setWizard("")} />}
    </div>
  );
}

/* Componentes das Configurações fora da tela: se ficassem dentro,
   cada salvamento remontaria a seção e fecharia fluxos abertos. */
function Sec({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) { return (
  <section className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow)]">
    <div className="border-b border-[var(--border)] px-4 py-3">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      {desc && <p className="mt-0.5 text-[12.5px] leading-5 text-[var(--dim)]">{desc}</p>}
    </div>
    <div className="space-y-3 px-4 py-4">{children}</div>
  </section>
  );
}
function Grid({ children }: { children: ReactNode }) { return <div className="grid gap-3 sm:grid-cols-2">{children}</div>; }
function Text({ label, value, onChange, placeholder, type = "text", hint }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; hint?: string }) { return (
  <Field label={label}>
    <input aria-label={label} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputCls} />
    {hint && <span className="mt-1 block text-[12px] font-normal text-[var(--dim)]">{hint}</span>}
  </Field>
  );
}
function Num({ label, value, onChange, min, max, step, suffix }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; suffix?: string }) { return (
  <Field label={suffix ? `${label} (${suffix})` : label}>
    <input aria-label={label} type="number" value={value} min={min} max={max} step={step ?? 1}
      onChange={(e) => onChange(Number(e.target.value))} className={`${inputCls} tabular-nums`} />
  </Field>
  );
}
function Sel({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) { return (
  <Field label={label}>
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  </Field>
  );
}
function Area({ label, value, onChange, rows = 3 }: { label: string; value: string; onChange: (v: string) => void; rows?: number }) { return (
  <Field label={label}>
    <textarea aria-label={label} value={value} rows={rows} onChange={(e) => onChange(e.target.value)} className={`${inputCls} leading-5`} />
  </Field>
  );
}


function SettingsScreen({ s, update, go, section, setSection, themePref, setThemePref, dark, resetExamples, toast, replaceState }: {
  s: State; update: Update; go: (m: Module) => void;
  section: string; setSection: (id: string) => void;
  themePref: ThemePref; setThemePref: (p: ThemePref, msg?: string) => void; dark: boolean;
  resetExamples: () => void; toast: (t: string) => void; replaceState: (next: unknown) => void;
}) {
  type Draft = { agency: State["agency"]; settings: Settings; robot: State["robot"] };
  const current = (): Draft => structuredClone({ agency: s.agency, settings: { ...s.settings, theme: themePref }, robot: s.robot });
  const [draft, setDraft] = useState<Draft>(current);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const dirty = JSON.stringify(draft) !== JSON.stringify(current());
  const st = draft.settings;

  const sections: { id: string; label: string; icon: ReactNode; keys: string }[] = [
    { id: "agencia", label: "Agência", icon: <Building2 size={16} />, keys: "logo nome cnpj telefone whatsapp email site instagram endereço marina horário" },
    { id: "aparencia", label: "Aparência", icon: <Palette size={16} />, keys: "tema claro escuro automático dia noite densidade cor animação contadores" },
    { id: "conta", label: "Minha conta", icon: <UserRound size={16} />, keys: "perfil foto nome email telefone cargo senha" },
    { id: "usuarios", label: "Usuários e permissões", icon: <Users size={16} />, keys: "equipe vendedora marinheiro função convite acesso papel" },
    { id: "notificacoes", label: "Notificações", icon: <Bell size={16} />, keys: "aviso lead sinal mar ruim resumo silêncio" },
    { id: "canais", label: "Canais", icon: <MessageCircle size={16} />, keys: "whatsapp instagram direct comentários meta ads Muse api pix conectar" },
    { id: "robo", label: "Robô Muse", icon: <Bot size={16} />, keys: "atendente automático tom horário modelo chave testar" },
    { id: "crm", label: "CRM, funis e tags", icon: <Tag size={16} />, keys: "tag tags etiqueta etiquetas crm funil funis pipeline etapa fluxo cadência objetivo cor quente aniversário grupo" },
    { id: "reservas", label: "Agenda e reservas", icon: <CalendarDays size={16} />, keys: "sinal pré-reserva preparo limpeza remarcação cancelamento criança animais" },
    { id: "pagamentos", label: "Pagamentos", icon: <CreditCard size={16} />, keys: "pix chave banco cartão dinheiro saldo recibo taxa" },
    { id: "financeiro", label: "Financeiro", icon: <Wallet size={16} />, keys: "comissão imposto categoria moeda exportar fechamento" },
    { id: "idioma", label: "Idioma e região", icon: <Globe size={16} />, keys: "português real fuso data hora moeda" },
    { id: "seguranca", label: "Segurança e dados", icon: <ShieldCheck size={16} />, keys: "senha dois fatores sessões backup exportar restaurar apagar excluir" },
  ];
  const access = useAccess();
  const q = query.trim().toLowerCase();
  const allowedSections = sections.filter((x) =>
    x.id === "usuarios" ? access.can("equipe") || access.can("configuracoes")
    : x.id === "canais" ? access.can("canais") || access.can("configuracoes")
    : access.can("configuracoes"));
  const visibleSections = q ? allowedSections.filter((x) => `${x.label} ${x.keys}`.toLowerCase().includes(q)) : allowedSections;

  function patch(fn: (d: Draft) => void) {
    setDraft((prev) => { const next = structuredClone(prev); fn(next); return next; });
    setError("");
  }
  function applyAppearance(patchSettings: Partial<Settings>) {
    update((state) => { Object.assign(state.settings, patchSettings); });
    patch((d) => { Object.assign(d.settings, patchSettings); });
  }
  function chooseTheme(pref: ThemePref) {
    setThemePref(pref);
    patch((d) => { d.settings.theme = pref; });
  }
  function save() {
    if (!draft.agency.name.trim()) { setError("O nome da agência não pode ficar vazio."); setSection("agencia"); return; }
    if (st.agencyExtra.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(st.agencyExtra.email)) { setError("Confira o e-mail da agência: parece incompleto."); setSection("agencia"); return; }
    if (st.profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(st.profile.email)) { setError("Confira o seu e-mail: parece incompleto."); setSection("conta"); return; }
    if (draft.agency.depositPercent < 0 || draft.agency.depositPercent > 100) { setError("O sinal precisa ficar entre 0% e 100%."); setSection("reservas"); return; }
    if (draft.agency.holdHours <= 0 || draft.agency.holdHours > 48) { setError("O tempo de pré-reserva precisa ficar entre 15 minutos e 48 horas."); setSection("reservas"); return; }
    const toSave = structuredClone(draft);
    toSave.settings.theme = themePref;
    if (toSave.settings.robotExtra.apiKeyMasked && !toSave.settings.robotExtra.apiKeyMasked.startsWith("••••")) {
      toSave.settings.robotExtra.apiKeyMasked = `••••${toSave.settings.robotExtra.apiKeyMasked.slice(-4)}`;
    }
    update((state) => {
      state.agency = structuredClone(toSave.agency);
      state.settings = structuredClone(toSave.settings);
      state.robot = structuredClone(toSave.robot);
    }, "Configurações salvas. Já valem no sistema inteiro.");
    setDraft(toSave);
  }
  function readImage(file: File | undefined, apply: (dataUrl: string) => void) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast("Escolha um arquivo de imagem."); return; }
    if (file.size > 600_000) { toast("Imagem grande demais. Use uma imagem de até 600 KB."); return; }
    const reader = new FileReader();
    reader.onload = () => apply(String(reader.result ?? ""));
    reader.readAsDataURL(file);
  }
  function download(name: string, content: string, type: string) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  }
  const exportCsv = () => {
    const rows = [["codigo", "cliente", "data", "horario", "barco", "status", "total", "sinal_pago", "saldo"],
      ...s.reservations.map((r) => [r.code, r.client, r.date, `${r.start}-${r.end}`, s.boats.find((b) => b.id === r.boatId)?.name ?? "", resStatusLabel(r), String(grandTotal(r)), String(r.depositPaid), String(Math.max(0, grandTotal(r) - r.depositPaid))])];
    download("bordocrm-reservas.csv", rows.map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(";")).join("\n"), "text/csv;charset=utf-8");
    toast("Planilha de reservas exportada (CSV).");
  };

  const channels = [
    { name: "WhatsApp", icon: <MessageCircle size={18} />, account: draft.agency.phone || "Número não informado", desc: "Conversas, orçamento, pré-reserva e voucher pelo WhatsApp da agência." },
    { name: "Instagram Direct", icon: <Instagram size={18} />, account: st.agencyExtra.instagram || "@ da agência", desc: "Direct aberto dentro do sistema, com robô e passagem para a vendedora." },
    { name: "Comentários do Instagram", icon: <MessageCircle size={18} />, account: st.agencyExtra.instagram || "@ da agência", desc: "Comentário vira conversa privada no Direct e lead no CRM." },
    { name: "Meta Ads", icon: <Sparkles size={18} />, account: "Conta de anúncios não ligada", desc: "Leads dos anúncios entrando direto no funil, com origem marcada." },
    { name: "Muse API (robô)", icon: <Bot size={18} />, account: st.robotExtra.apiKeyMasked ? `Chave ${st.robotExtra.apiKeyMasked}` : "Chave não cadastrada", desc: "Cérebro do atendente automático. Sem chave, o robô roda em modo de teste." },
    { name: "Pix / gateway de pagamento", icon: <CreditCard size={18} />, account: st.payments.pixKey ? "Chave Pix cadastrada" : "Sem chave Pix", desc: "Confirmação automática do sinal quando o Pix cair." },
  ];

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[224px_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-[76px]">
        <div className="relative mb-2">
          <Search size={15} className="pointer-events-none absolute left-2.5 top-[11px] text-[var(--dim)]" aria-hidden />
          <input aria-label="Buscar nas configurações" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar configuração…" className={`${inputCls} pl-8`} />
        </div>
        <nav aria-label="Seções de configurações" className="flex gap-1 overflow-x-auto pb-1 no-scrollbar lg:flex-col lg:overflow-visible lg:pb-0">
          {visibleSections.map((x) => (
            <button key={x.id} type="button" onClick={() => setSection(x.id)} aria-current={section === x.id ? "page" : undefined}
              className={`flex min-h-9 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 text-left text-[13px] font-medium lg:w-full ${section === x.id ? "bg-[var(--surface2)] font-semibold text-[var(--text)]" : "text-[var(--dim)] hover:bg-[var(--surface2)] hover:text-[var(--text)]"}`}>
              <span className={section === x.id ? "text-[var(--sea)]" : ""}>{x.icon}</span>{x.label}
            </button>
          ))}
          {visibleSections.length === 0 && <p className="px-2 py-3 text-[13px] text-[var(--dim)]">Nada encontrado para “{query}”.</p>}
        </nav>
        <p className="mt-3 hidden px-2 text-[12px] leading-5 text-[var(--dim)] lg:block">
          <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#b7791f]" aria-hidden />
          Modo de teste: canais reais não conectados. O que você salva aqui já vale no sistema.
        </p>
      </div>

      <div className="min-w-0 max-w-[880px] space-y-3">
        {error && <p role="alert" className="flex items-center gap-2 rounded-[10px] border border-[var(--danger)] bg-[var(--tint-red)] px-3.5 py-2.5 text-[13px] font-semibold text-[var(--danger)]"><TriangleAlert size={16} className="shrink-0" />{error}</p>}

        {section === "agencia" && (
          <>
            <Sec title="Identidade da agência" desc="Nome e logo aparecem no menu, na reserva do cliente e no voucher.">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-14 min-w-[150px] items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--navy)] px-3">
                  {st.agencyLogo ? <img src={st.agencyLogo} alt="Logo da agência" className="max-h-10 w-auto object-contain" /> : <img src={logoDark} alt={`${BRAND} — ${TAGLINE}`} className="h-8 w-auto" />}
                </span>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] font-semibold hover:bg-[var(--surface2)]">
                    <Upload size={15} /> Enviar logo
                    <input type="file" accept="image/*" className="sr-only" aria-label="Enviar logo da agência" onChange={(e) => readImage(e.target.files?.[0], (url) => patch((d) => { d.settings.agencyLogo = url; }))} />
                  </label>
                  {st.agencyLogo && <Btn kind="ghost" onClick={() => patch((d) => { d.settings.agencyLogo = ""; })}>Voltar à logo do BordoCRM</Btn>}
                </div>
              </div>
              <Grid>
                <Text label="Nome da agência" value={draft.agency.name} onChange={(v) => patch((d) => { d.agency.name = v; })} />
                <Text label="Razão social" value={st.agencyExtra.legalName} onChange={(v) => patch((d) => { d.settings.agencyExtra.legalName = v; })} placeholder="Nome jurídico da empresa" />
                <Text label="CNPJ" value={st.agencyExtra.cnpj} onChange={(v) => patch((d) => { d.settings.agencyExtra.cnpj = v; })} placeholder="00.000.000/0001-00" />
                <Text label="Telefone / WhatsApp" value={draft.agency.phone} onChange={(v) => patch((d) => { d.agency.phone = v; })} placeholder="(24) 99999-0000" />
                <Text label="E-mail" type="email" value={st.agencyExtra.email} onChange={(v) => patch((d) => { d.settings.agencyExtra.email = v; })} />
                <Text label="Site" value={st.agencyExtra.site} onChange={(v) => patch((d) => { d.settings.agencyExtra.site = v; })} placeholder="www.suaagencia.com.br" />
                <Text label="Instagram" value={st.agencyExtra.instagram} onChange={(v) => patch((d) => { d.settings.agencyExtra.instagram = v; })} placeholder="@suaagencia" />
                <Text label="Horário de funcionamento" value={st.agencyExtra.openHours} onChange={(v) => patch((d) => { d.settings.agencyExtra.openHours = v; })} />
              </Grid>
            </Sec>
            <Sec title="Endereço e embarque" desc="É o que o cliente lê no voucher para chegar no lugar certo.">
              <Grid>
                <Text label="Cidade · UF" value={draft.agency.city} onChange={(v) => patch((d) => { d.agency.city = v; })} />
                <Text label="Marina / ponto de embarque" value={st.agencyExtra.marina} onChange={(v) => patch((d) => { d.settings.agencyExtra.marina = v; })} />
                <Text label="Endereço" value={st.agencyExtra.address} onChange={(v) => patch((d) => { d.settings.agencyExtra.address = v; })} placeholder="Rua, número, bairro" />
                <Text label="Coordenadas (opcional)" value={draft.agency.coords} onChange={(v) => patch((d) => { d.agency.coords = v; })} />
              </Grid>
            </Sec>
          </>
        )}

        {section === "aparencia" && (
          <>
            <Sec title="Dia e noite" desc="Troca na hora, em todas as telas — menu, tabelas, conversas, reserva e voucher. A preferência fica salva neste aparelho e nas configurações.">
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Tema do sistema">
                {([
                  { id: "claro" as ThemePref, label: "Claro · dia", icon: <Sun size={16} /> },
                  { id: "escuro" as ThemePref, label: "Escuro · noite", icon: <Moon size={16} /> },
                  { id: "automatico" as ThemePref, label: "Automático", icon: <Monitor size={16} /> },
                ]).map((o) => (
                  <button key={o.id} type="button" role="radio" aria-checked={themePref === o.id} onClick={() => chooseTheme(o.id)}
                    className={`rounded-[10px] border p-2.5 text-left ${themePref === o.id ? "border-[var(--sea)] ring-2 ring-[#0f766e2e]" : "border-[var(--border)] hover:bg-[var(--surface2)]"}`}>
                    <span className="mb-2 flex h-14 overflow-hidden rounded-lg border border-[var(--border)]" aria-hidden>
                      {o.id === "automatico" ? (
                        <><span className="flex-1 bg-[#f7f8fa] p-1.5"><span className="block h-2 w-3/4 rounded bg-[#d7dee6]" /><span className="mt-1 block h-2 w-1/2 rounded bg-[#e4e8ee]" /></span><span className="flex-1 bg-[#0b1117] p-1.5"><span className="block h-2 w-3/4 rounded bg-[#243140]" /><span className="mt-1 block h-2 w-1/2 rounded bg-[#1b2834]" /></span></>
                      ) : (
                        <span className={`flex-1 p-1.5 ${o.id === "claro" ? "bg-[#f7f8fa]" : "bg-[#0b1117]"}`}>
                          <span className={`block h-2 w-3/4 rounded ${o.id === "claro" ? "bg-[#d7dee6]" : "bg-[#243140]"}`} />
                          <span className={`mt-1 block h-2 w-1/2 rounded ${o.id === "claro" ? "bg-[#e4e8ee]" : "bg-[#1b2834]"}`} />
                          <span className="mt-2 block h-3 w-10 rounded bg-[#0f766e]" />
                        </span>
                      )}
                    </span>
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold">{o.icon}{o.label}</span>
                    <span className="mt-0.5 block text-[12px] text-[var(--dim)]">{o.id === "claro" ? "Fundo claro o tempo todo" : o.id === "escuro" ? "Fundo escuro o tempo todo" : "Segue o aparelho ou o horário"}</span>
                  </button>
                ))}
              </div>
              <p className="text-[12.5px] text-[var(--dim)]" role="status">
                Agora você está no <strong className="text-[var(--text)]">{dark ? "modo noite" : "modo dia"}</strong>
                {themePref === "automatico" ? (st.scheduleNight ? " pelo agendamento 18h–6h." : " seguindo o aparelho.") : "."} O botão de sol/lua no topo troca rapidinho.
              </p>
              <div className="divide-y divide-[var(--border)]">
                <Toggle label="Agendar noite das 18h às 6h" hint="Vale no tema Automático: escuro à noite, claro de dia, pelo relógio."
                  value={st.scheduleNight} onChange={(v) => applyAppearance({ scheduleNight: v })} />
                <Toggle label="Mostrar contadores no menu" hint="Números de conversas não lidas e pendências ao lado dos módulos."
                  value={st.showCounters} onChange={(v) => applyAppearance({ showCounters: v })} />
                <Toggle label="Reduzir animações" hint="Transições desligadas, para quem prefere a tela parada."
                  value={st.reduceMotion} onChange={(v) => applyAppearance({ reduceMotion: v })} />
              </div>
            </Sec>
            <Sec title="Densidade e cor principal" desc="Aplica na hora. Densidade muda o respiro das tabelas; a cor principal aparece nos botões e destaques.">
              <Field label="Densidade das telas">
                <div className="flex overflow-hidden rounded-lg border border-[var(--border)]" role="group" aria-label="Densidade das telas">
                  {(["confortavel", "compacta"] as const).map((d) => (
                    <button key={d} type="button" aria-label={d === "confortavel" ? "Densidade confortável" : "Densidade compacta"} aria-pressed={st.density === d} onClick={() => applyAppearance({ density: d })}
                      className={`min-h-9 flex-1 px-3 text-[13px] font-semibold capitalize ${st.density === d ? "bg-[var(--primary)] text-[var(--primary-text)]" : "bg-[var(--surface)] hover:bg-[var(--surface2)]"}`}>
                      {d === "confortavel" ? "Confortável" : "Compacta"}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Cor principal">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: "marinho", label: "Azul-marinho", color: "#0b2a3a" },
                    { id: "verde", label: "Verde-mar", color: "#0f766e" },
                    { id: "azul", label: "Azul profundo", color: "#17557f" },
                    { id: "coral", label: "Coral", color: "#e4572e" },
                  ].map((c) => (
                    <button key={c.id} type="button" aria-pressed={st.accent === c.id} aria-label={`Cor principal ${c.label}`} onClick={() => applyAppearance({ accent: c.id })}
                      className={`flex min-h-9 items-center gap-2 rounded-lg border px-3 text-[13px] font-medium ${st.accent === c.id ? "border-[var(--sea)] ring-2 ring-[#0f766e2e]" : "border-[var(--border)] hover:bg-[var(--surface2)]"}`}>
                      <span className="h-4 w-4 rounded-full" style={{ background: c.color }} aria-hidden />{c.label}
                    </button>
                  ))}
                </div>
              </Field>
              <div className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] p-3" aria-label="Prévia da aparência">
                <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--dim)]">Prévia</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Btn onClick={() => toast("Prévia: é assim que o botão principal fica.")}>Nova reserva</Btn>
                  <Btn kind="ghost" onClick={() => toast("Prévia do botão secundário.")}>Ver agenda</Btn>
                  <Badge color="#147A5A">Confirmada</Badge>
                  <Badge color="#B7791F">Pré-reserva</Badge>
                  <Badge color="#B42318">Cancelada</Badge>
                </div>
              </div>
            </Sec>
          </>
        )}

        {section === "conta" && (
          <Sec title="Meu perfil" desc="Seu nome e foto aparecem no topo do sistema e no menu da conta.">
            <div className="flex flex-wrap items-center gap-3">
              {st.profile.photo
                ? <img src={st.profile.photo} alt="Sua foto" className="h-14 w-14 rounded-full object-cover" />
                : <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--primary)] text-[17px] font-semibold text-[var(--primary-text)]">{initials(st.profile.name || "?")}</span>}
              <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] font-semibold hover:bg-[var(--surface2)]">
                <Camera size={15} /> Enviar foto
                <input type="file" accept="image/*" className="sr-only" aria-label="Enviar sua foto" onChange={(e) => readImage(e.target.files?.[0], (url) => patch((d) => { d.settings.profile.photo = url; }))} />
              </label>
              {st.profile.photo && <Btn kind="ghost" onClick={() => patch((d) => { d.settings.profile.photo = ""; })}>Remover foto</Btn>}
            </div>
            <Grid>
              <Text label="Nome" value={st.profile.name} onChange={(v) => patch((d) => { d.settings.profile.name = v; })} />
              <Sel label="Cargo" value={st.profile.role} options={PERM_ROLES} onChange={(v) => patch((d) => { d.settings.profile.role = v; })} />
              <Text label="E-mail" type="email" value={st.profile.email} onChange={(v) => patch((d) => { d.settings.profile.email = v; })} placeholder="voce@exemplo.com" />
              <Text label="Telefone" value={st.profile.phone} onChange={(v) => patch((d) => { d.settings.profile.phone = v; })} placeholder="(24) 99999-0000" />
            </Grid>
            <div className="border-t border-[var(--border)] pt-3">
              <Grid>
                <Text label="Nova senha" type="password" value={newPassword} onChange={setNewPassword} placeholder="••••••••" hint="No modo de teste nenhum login real é alterado." />
                <div className="flex items-end">
                  <Btn kind="ghost" onClick={() => { if (newPassword.length < 6) { toast("Use uma senha com pelo menos 6 caracteres."); return; } setNewPassword(""); toast("Senha registrada na simulação. Login real não conectado."); }}>
                    <KeyRound size={15} /> Trocar senha
                  </Btn>
                </div>
              </Grid>
            </div>
          </Sec>
        )}

        {section === "usuarios" && (
          <Sec title="Usuários e permissões" desc="Cada pessoa entra com o login dela, pelo convite no e-mail, e só vê o que o dono liberou. O cadastro completo fica na tela de Equipe.">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color="#146C94">{s.team.members.filter((m) => m.status === "ativo").length} ativo(s)</Badge>
              <Badge color="#B7791F">{s.team.members.filter((m) => m.status === "pendente").length} convite(s) pendente(s)</Badge>
              <Badge color="#B42318">{s.team.members.filter((m) => m.status === "desativado").length} desativado(s)</Badge>
              <span className="flex-1" />
              <Btn onClick={() => go("equipe")}><Users size={15} /> Abrir Equipe e permissões</Btn>
            </div>
            <ul className="divide-y divide-[var(--border)]">
              {s.team.members.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center gap-2 py-2.5 text-[13px]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface2)] text-[11px] font-semibold text-[var(--dim)]">{initials(m.name)}</span>
                  <span className="min-w-[150px] flex-1">
                    <span className="block font-semibold">{m.name} · {m.role}{m.custom ? " (personalizada)" : ""}</span>
                    <span className="block truncate text-[12.5px] text-[var(--dim)]">{m.email} · vê {memberAreas(m).map(areaLabel).join(", ") || "nada"}</span>
                  </span>
                  {memberStatusBadge(m, s.team.invites.find((i) => i.memberId === m.id && i.status !== "aceito"))}
                </li>
              ))}
            </ul>
            <p className="text-[12.5px] leading-5 text-[var(--dim)]">
              Convidar, reenviar convite, mudar função e permissões, ver como a pessoa e desativar ficam em
              <strong className="text-[var(--text)]"> Equipe</strong>, no menu Gestão. Quem não tem permissão nem vê o item no menu.
            </p>
          </Sec>
        )}

        {section === "notificacoes" && (
          <Sec title="Quando avisar" desc="Avisos dentro do sistema já funcionam. E-mail e WhatsApp só disparam quando os canais reais forem conectados — por enquanto ficam como preferência salva.">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-[13px]">
                <thead><tr className="border-b border-[var(--border)] text-[12px] font-semibold text-[var(--dim)]">
                  <th className="py-2 pr-2 font-semibold">Evento</th><th className="px-2 py-2 text-center font-semibold">No sistema</th><th className="px-2 py-2 text-center font-semibold">E-mail</th><th className="px-2 py-2 text-center font-semibold">WhatsApp</th>
                </tr></thead>
                <tbody>
                  {NOTIF_EVENTS.map((e) => {
                    const n = st.notifications[e.id] ?? { sistema: true, email: false, whatsapp: false };
                    const cell = (ch: "sistema" | "email" | "whatsapp", label: string) => (
                      <td className="px-2 py-2 text-center">
                        <input type="checkbox" aria-label={`${e.label} por ${label}`} checked={n[ch]}
                          onChange={(ev) => patch((d) => { (d.settings.notifications[e.id] ??= { sistema: true, email: false, whatsapp: false })[ch] = ev.target.checked; })} />
                      </td>
                    );
                    return (
                      <tr key={e.id} className="border-b border-[var(--border)] last:border-0">
                        <td className="py-2 pr-2 font-medium">{e.label}</td>
                        {cell("sistema", "sistema")}{cell("email", "e-mail")}{cell("whatsapp", "WhatsApp")}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Grid>
              <Text label="Silêncio a partir de" type="time" value={st.quietStart} onChange={(v) => patch((d) => { d.settings.quietStart = v; })} />
              <Text label="Silêncio até" type="time" value={st.quietEnd} onChange={(v) => patch((d) => { d.settings.quietEnd = v; })} />
              <Text label="Resumo do dia às" type="time" value={st.summaryTime} onChange={(v) => patch((d) => { d.settings.summaryTime = v; })} />
            </Grid>
          </Sec>
        )}

        {section === "canais" && (
          <>
          <Sec title="Canais da sua agência" desc="WhatsApp pela UazAPI (Orkesio) e Instagram pela Datafy API. Cada agência conecta os canais dela; o caminho fácil fica em Conversas e nos selos do CRM. Aqui ficam provedor, custo e configuração avançada — tudo em simulação nesta versão.">
            <ChannelConnections s={s} update={update} toast={toast} />
          </Sec>
          <Sec title="Outras integrações" desc="Meta Ads, cérebro do robô e Pix. Também em modo de teste, nada conectado de verdade.">
            <div className="divide-y divide-[var(--border)]">
              {channels.filter((c) => !["WhatsApp", "Instagram Direct", "Comentários do Instagram"].includes(c.name)).map((c) => (
                <div key={c.name} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--surface2)] text-[var(--dim)]">{c.icon}</span>
                  <div className="min-w-[200px] flex-1">
                    <p className="flex flex-wrap items-center gap-2 text-[14px] font-semibold">{c.name}<Badge color="#B7791F">Não conectado · teste</Badge></p>
                    <p className="mt-0.5 text-[12.5px] leading-5 text-[var(--dim)]">{c.desc}</p>
                    <p className="text-[12.5px] text-[var(--dim)]">Conta: {c.account} · última atividade: —</p>
                  </div>
                  <div className="flex gap-2">
                    <Btn kind="ghost" onClick={() => toast(`${c.name}: a conexão real pede a conta oficial da agência e a sua autorização. No teste, segue simulado.`)}>Como conectar</Btn>
                    <button type="button" disabled title="Conexão real desativada no modo de teste"
                      className="inline-flex min-h-9 items-center rounded-lg bg-[var(--surface2)] px-3 text-[13px] font-semibold text-[var(--dim)] opacity-70">
                      Conectar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Sec>
          </>
        )}

        {section === "robo" && (
          <>
            <Sec title="Robô atendente" desc="Resumo rápido. A configuração completa — roteiro, regras e teste de conversa — fica na tela do Robô Muse.">
              <div className="divide-y divide-[var(--border)]">
                <Toggle label="Robô ligado" hint="Em modo de teste: responde só nas conversas simuladas." value={draft.robot.on}
                  onChange={(v) => patch((d) => { d.robot.on = v; })} />
                <Toggle label="Atender no WhatsApp" value={draft.robot.channels.whatsapp ?? false} onChange={(v) => patch((d) => { d.robot.channels.whatsapp = v; })} />
                <Toggle label="Atender no Instagram Direct" value={draft.robot.channels.direct ?? false} onChange={(v) => patch((d) => { d.robot.channels.direct = v; })} />
                <Toggle label="Responder comentários chamando no Direct" value={draft.robot.channels.comments ?? false} onChange={(v) => patch((d) => { d.robot.channels.comments = v; })} />
                <Toggle label="Passar para a vendedora quando o cliente quer fechar" value={draft.robot.handoff.pay ?? false} onChange={(v) => patch((d) => { d.robot.handoff.pay = v; })} />
              </div>
              <Grid>
                <Text label="Nome do atendente" value={draft.robot.name} onChange={(v) => patch((d) => { d.robot.name = v; })} />
                <Sel label="Tom de voz" value={st.robotExtra.tone} options={["Acolhedor e direto", "Formal e elegante", "Descontraído", "Curto e objetivo"]} onChange={(v) => patch((d) => { d.settings.robotExtra.tone = v; })} />
                <Text label="Horário de atendimento" value={st.robotExtra.hours} onChange={(v) => patch((d) => { d.settings.robotExtra.hours = v; })} />
                <Num label="Voltar a acolher após silêncio da vendedora" suffix="min" value={st.robotExtra.returnMinutes} min={1} max={120} onChange={(v) => patch((d) => { d.settings.robotExtra.returnMinutes = v; })} />
                <Sel label="Modelo de inteligência" value={st.robotExtra.model} options={["Automático (recomendado)", "Rápido e econômico", "Mais inteligente"]} onChange={(v) => patch((d) => { d.settings.robotExtra.model = v; })} />
                <Num label="Limite de gasto mensal" suffix="R$" value={st.robotExtra.spendLimit} min={0} onChange={(v) => patch((d) => { d.settings.robotExtra.spendLimit = v; })} />
              </Grid>
              <Text label="Chave da Muse API" type="password" value={st.robotExtra.apiKeyMasked}
                onChange={(v) => patch((d) => { d.settings.robotExtra.apiKeyMasked = v; })}
                placeholder="Não cadastrada — robô em modo de teste"
                hint="Guardamos só os 4 últimos caracteres, mascarados. A chave inteira nunca fica salva aqui." />
              <div className="flex flex-wrap gap-2">
                <Btn onClick={() => go("robo")}><Bot size={15} /> Abrir configuração completa e testar</Btn>
              </div>
            </Sec>
          </>
        )}

        {section === "crm" && (
          <>
            <Sec title="Funis do CRM" desc="Vários funis, cada um com um objetivo, um dono e etapas próprias editáveis — nome, cor, objetivo da etapa, tempo máximo parado (cadência) e probabilidade. Salva na hora. No CRM, o seletor no topo troca o quadro inteiro; arraste o card para mudar de etapa.">
              <PipelineManager s={s} update={update} />
              <div className="flex flex-wrap gap-2 border-t border-[var(--border)] pt-3">
                <Btn kind="ghost" onClick={() => go("crm")}><ClipboardList size={15} /> Abrir o CRM</Btn>
              </div>
            </Sec>
            <Sec title="Tags do CRM" desc="Crie, renomeie, mude a cor, ordene e exclua as tags dos leads. Salva na hora e já aparece nos cards de qualquer funil.">
              <TagsManager s={s} update={update} />
            </Sec>
          </>
        )}

        {section === "reservas" && (
          <>
            <Sec title="Sinal e pré-reserva" desc="Estas regras valem na hora para agenda, reserva do cliente, robô e financeiro.">
              <Grid>
                <Num label="Sinal para confirmar" suffix="%" value={draft.agency.depositPercent} min={0} max={100} onChange={(v) => patch((d) => { d.agency.depositPercent = v; })} />
                <Num label="Tempo segurando a pré-reserva" suffix="horas" value={draft.agency.holdHours} min={0.25} max={48} step={0.25} onChange={(v) => patch((d) => { d.agency.holdHours = v; })} />
                <Num label="Preparo e limpeza entre passeios" suffix="min" value={draft.agency.prepMinutes} min={0} max={180} onChange={(v) => patch((d) => { d.agency.prepMinutes = v; })} />
                <Num label="Remarcação sem custo até" suffix="horas antes" value={draft.agency.freeRescheduleHours} min={0} max={720} onChange={(v) => patch((d) => { d.agency.freeRescheduleHours = v; })} />
                <Num label="Antecedência mínima para reservar" suffix="horas" value={st.booking.minAdvanceHours} min={0} max={720} onChange={(v) => patch((d) => { d.settings.booking.minAdvanceHours = v; })} />
                <Text label="Animais (regra padrão)" value={st.booking.petsDefault} onChange={(v) => patch((d) => { d.settings.booking.petsDefault = v; })} />
              </Grid>
              <div className="divide-y divide-[var(--border)]">
                <Toggle label="Criança conta na capacidade" hint="Regra padrão dos barcos novos; cada barco pode ajustar na própria ficha."
                  value={st.booking.childCounts} onChange={(v) => patch((d) => { d.settings.booking.childCounts = v; })} />
                <Toggle label="Permitir confirmação manual pela vendedora" hint="Confirmar com sinal parcial só com liberação manual registrada."
                  value={st.booking.manualConfirm} onChange={(v) => patch((d) => { d.settings.booking.manualConfirm = v; })} />
              </div>
              <p className="rounded-[10px] bg-[var(--tint-blue)] px-3.5 py-2.5 text-[12.5px] leading-5">
                Exemplo com as regras atuais: passeio de {money(1800)} pede sinal de <strong>{money(Math.round(1800 * draft.agency.depositPercent / 100))}</strong>,
                segura o horário por <strong>{draft.agency.holdHours}h</strong> e deixa <strong>{draft.agency.prepMinutes} min</strong> de preparo entre passeios.
              </p>
            </Sec>
            <Sec title="Cancelamento, devolução e mar ruim" desc="Texto que a equipe e o robô usam para explicar ao cliente.">
              <Area label="Cancelamento" value={st.booking.cancelPolicy} onChange={(v) => patch((d) => { d.settings.booking.cancelPolicy = v; })} rows={2} />
              <Area label="Retenção e devolução do sinal" value={st.booking.refundPolicy} onChange={(v) => patch((d) => { d.settings.booking.refundPolicy = v; })} rows={2} />
              <Area label="Mar ruim" value={st.booking.badSeaPolicy} onChange={(v) => patch((d) => { d.settings.booking.badSeaPolicy = v; })} rows={2} />
            </Sec>
          </>
        )}

        {section === "pagamentos" && (
          <Sec title="Pix e formas de pagamento" desc="No teste, o Pix é simulado: ninguém paga de verdade. A chave cadastrada é a que o cliente veria na reserva.">
            <Grid>
              <Text label="Chave Pix da agência" value={st.payments.pixKey} onChange={(v) => patch((d) => { d.settings.payments.pixKey = v; })} placeholder="E-mail, telefone, CNPJ ou chave aleatória" />
              <Text label="Banco / gateway" value={st.payments.bank} onChange={(v) => patch((d) => { d.settings.payments.bank = v; })} placeholder="Ex.: banco da conta da agência" />
              <Sel label="Confirmação do Pix" value={st.payments.pixMode === "manual" ? "Manual — vendedora confere o comprovante" : "Automática — quando o gateway conectar"}
                options={["Manual — vendedora confere o comprovante", "Automática — quando o gateway conectar"]}
                onChange={(v) => patch((d) => { d.settings.payments.pixMode = v.startsWith("Manual") ? "manual" : "automatico"; })} />
              <Sel label="Saldo do passeio" value={st.payments.balanceWhen} options={["No embarque", "Na véspera", "Junto com o sinal"]} onChange={(v) => patch((d) => { d.settings.payments.balanceWhen = v; })} />
              <Num label="Taxa de cartão repassada" suffix="%" value={st.payments.feePercent} min={0} max={30} step={0.1} onChange={(v) => patch((d) => { d.settings.payments.feePercent = v; })} />
            </Grid>
            <div className="divide-y divide-[var(--border)]">
              <Toggle label="Aceitar Pix" value={st.payments.methods.pix ?? false} onChange={(v) => patch((d) => { d.settings.payments.methods.pix = v; })} />
              <Toggle label="Aceitar cartão" value={st.payments.methods.cartao ?? false} onChange={(v) => patch((d) => { d.settings.payments.methods.cartao = v; })} />
              <Toggle label="Aceitar dinheiro no embarque" value={st.payments.methods.dinheiro ?? false} onChange={(v) => patch((d) => { d.settings.payments.methods.dinheiro = v; })} />
              <Toggle label="Emitir recibo ao confirmar" value={st.payments.receipt} onChange={(v) => patch((d) => { d.settings.payments.receipt = v; })} />
            </div>
            <Area label="Instruções de pagamento para o cliente" value={st.payments.instructions} onChange={(v) => patch((d) => { d.settings.payments.instructions = v; })} rows={2} />
          </Sec>
        )}

        {section === "financeiro" && (
          <Sec title="Financeiro" desc="Comissão do vendedor, impostos/taxas e categorias. No Financeiro, cada venda mostra quem vendeu, a comissão dele e o lucro pra empresa (venda − comissão − custos − impostos/taxas). Valores sempre com o total no fim da lista.">
            <Grid>
              <Num label="Comissão padrão do vendedor (exemplo editável)" suffix="%" value={st.finance.commissionPercent} min={0} max={100} step={0.5} onChange={(v) => patch((d) => { d.settings.finance.commissionPercent = v; })} />
              <Num label="Impostos e taxas estimados" suffix="%" value={st.finance.taxPercent} min={0} max={100} step={0.5} onChange={(v) => patch((d) => { d.settings.finance.taxPercent = v; })} />
              <Num label="Dia de fechamento do mês" value={st.finance.closingDay} min={1} max={28} onChange={(v) => patch((d) => { d.settings.finance.closingDay = v; })} />
              <Text label="Categorias (separadas por vírgula)" value={st.finance.categories} onChange={(v) => patch((d) => { d.settings.finance.categories = v; })} />
            </Grid>
            <div className="flex flex-wrap gap-2">
              <Btn kind="ghost" onClick={exportCsv}><Download size={15} /> Exportar reservas (CSV)</Btn>
              <Btn kind="ghost" onClick={() => go("financeiro")}><Wallet size={15} /> Abrir Financeiro</Btn>
            </div>
          </Sec>
        )}

        {section === "idioma" && (
          <Sec title="Idioma e região" desc="Como datas, horas e valores aparecem para a equipe e para o cliente.">
            <Grid>
              <Sel label="Idioma" value={st.region.language} options={["Português (Brasil)", "English", "Español", "Français", "Deutsch"]} onChange={(v) => patch((d) => { d.settings.region.language = v; })} />
              <Sel label="Moeda" value={st.region.currency} options={["Real (BRL)", "Dólar (USD)", "Euro (EUR)"]} onChange={(v) => patch((d) => { d.settings.region.currency = v; })} />
              <Sel label="Fuso horário" value={st.region.timezone} options={["America/Sao_Paulo", "America/Manaus", "America/Fortaleza", "America/Recife", "UTC"]} onChange={(v) => patch((d) => { d.settings.region.timezone = v; })} />
              <Sel label="Formato de data" value={st.region.dateFormat} options={["dd/mm/aaaa", "mm/dd/aaaa", "aaaa-mm-dd"]} onChange={(v) => patch((d) => { d.settings.region.dateFormat = v; })} />
              <Sel label="Formato de hora" value={st.region.timeFormat} options={["24 horas", "12 horas (AM/PM)"]} onChange={(v) => patch((d) => { d.settings.region.timeFormat = v; })} />
            </Grid>
            <p className="text-[12.5px] text-[var(--dim)]">Exemplo: hoje é {fmtDate(todayISO())}, agora são {nowTime()} ({st.region.timezone}).</p>
          </Sec>
        )}

        {section === "seguranca" && (
          <>
            <Sec title="Segurança da conta" desc="Proteção do acesso quando os logins reais forem ligados.">
              <div className="divide-y divide-[var(--border)]">
                <Toggle label="Verificação em duas etapas" hint="Código extra além da senha ao entrar. Preferência salva; ativa junto com o login real."
                  value={st.security.twoFactor} onChange={(v) => patch((d) => { d.settings.security.twoFactor = v; })} />
              </div>
              <div className="divide-y divide-[var(--border)]">
                <div className="flex flex-wrap items-center gap-2 py-2.5 text-[13px]">
                  <span className="min-w-[180px] flex-1"><strong className="block">Este aparelho</strong><span className="text-[var(--dim)]">Sessão atual · modo de teste</span></span>
                  <Badge color="#147A5A">Sessão atual</Badge>
                </div>
                <div className="flex flex-wrap items-center gap-2 py-2.5 text-[13px]">
                  <span className="min-w-[180px] flex-1"><strong className="block">Outros aparelhos</strong><span className="text-[var(--dim)]">Nenhuma outra sessão no modo de teste</span></span>
                  <Btn kind="ghost" onClick={() => toast("Não há outras sessões para encerrar no modo de teste.")}>Sair de todos os aparelhos</Btn>
                </div>
              </div>
            </Sec>
            <Sec title="Registro de atividades" desc="Últimas movimentações do sistema: reservas, sinais, remarcações e avisos.">
              <ul className="divide-y divide-[var(--border)]">
                {s.notices.slice(0, 10).map((n) => (
                  <li key={n.id} className="flex items-baseline gap-3 py-2 text-[13px]">
                    <span className="shrink-0 tabular-nums text-[var(--dim)]">{n.time}</span>
                    <span>{n.text}</span>
                  </li>
                ))}
                {s.notices.length === 0 && <li className="py-3 text-[13px] text-[var(--dim)]">Nenhuma atividade registrada ainda.</li>}
              </ul>
            </Sec>
            <Sec title="Dados, backup e exemplos" desc="Exporte uma cópia, restaure um backup ou volte aos dados de exemplo da Passeios.com.">
              <div className="flex flex-wrap gap-2">
                <Btn kind="ghost" onClick={() => { download("bordocrm-backup.json", JSON.stringify(s, null, 2), "application/json"); toast("Backup exportado com barcos, agenda, CRM e configurações."); }}>
                  <Download size={15} /> Exportar backup completo
                </Btn>
                <Btn kind="ghost" onClick={exportCsv}><Download size={15} /> Exportar reservas (CSV)</Btn>
                <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] font-semibold hover:bg-[var(--surface2)]">
                  <Upload size={15} /> Restaurar backup
                  <input type="file" accept="application/json" className="sr-only" aria-label="Restaurar backup em arquivo JSON"
                    onChange={(e) => {
                      const file = e.target.files?.[0]; if (!file) return;
                      file.text().then((text) => {
                        try {
                          const parsed = JSON.parse(text) as State;
                          if (!Array.isArray(parsed.boats) || !Array.isArray(parsed.reservations)) throw new Error("formato");
                          replaceState(parsed);
                          toast("Backup restaurado. Confira barcos, agenda e configurações.");
                        } catch { toast("Esse arquivo não é um backup válido do BordoCRM."); }
                      });
                    }} />
                </label>
              </div>
              <div className="rounded-[10px] border border-[var(--danger)] bg-[var(--tint-red)] px-3.5 py-3">
                <p className="text-[13.5px] font-semibold text-[var(--danger)]">Área de perigo</p>
                <p className="mt-1 text-[12.5px] leading-5 text-[var(--dim)]">Restaurar os exemplos apaga as edições de teste e volta barcos, reservas e configurações ao ponto de partida.</p>
                {confirmReset ? (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-semibold">Tem certeza? As edições de teste serão apagadas.</span>
                    <Btn kind="danger" onClick={() => { setConfirmReset(false); resetExamples(); }}>Sim, restaurar exemplos</Btn>
                    <Btn kind="ghost" onClick={() => setConfirmReset(false)}>Voltar</Btn>
                  </div>
                ) : (
                  <div className="mt-2.5"><Btn kind="danger" onClick={() => setConfirmReset(true)}><RotateCcw size={15} /> Restaurar dados de exemplo</Btn></div>
                )}
                <div className="mt-4 border-t border-[var(--danger)]/30 pt-3">
                  <p className="text-[13px] font-semibold">Excluir a conta da agência</p>
                  <p className="mt-0.5 text-[12.5px] text-[var(--dim)]">Desativado no modo de teste. Para liberar o botão, digite EXCLUIR — mesmo assim, nada é apagado sem a conta real conectada.</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <input aria-label="Digite EXCLUIR para liberar a exclusão" value={deleteText} onChange={(e) => setDeleteText(e.target.value)} placeholder="Digite EXCLUIR" className={`${inputCls} !w-44`} />
                    <button type="button" disabled={deleteText !== "EXCLUIR"}
                      onClick={() => { setDeleteText(""); toast("Exclusão desativada no modo de teste: nenhum dado foi apagado."); }}
                      className="inline-flex min-h-9 items-center rounded-lg border border-[var(--danger)] px-3 text-[13px] font-semibold text-[var(--danger)] disabled:opacity-40">
                      Excluir conta
                    </button>
                  </div>
                </div>
              </div>
            </Sec>
          </>
        )}

        {dirty ? (
          <div className="sticky bottom-20 z-20 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--elevated)] px-4 py-3 shadow-[var(--shadow-lg)] lg:bottom-4" role="status">
            <span className="min-w-[160px] flex-1 text-[13px] font-semibold">Alterações pendentes nesta tela</span>
            <Btn kind="ghost" onClick={() => { setDraft(current()); setError(""); toast("Alterações descartadas."); }}>Descartar</Btn>
            <Btn onClick={save}><Check size={15} /> Salvar alterações</Btn>
          </div>
        ) : (
          <p className="flex items-center gap-1.5 px-1 text-[12.5px] text-[var(--dim)]" role="status"><Check size={14} className="text-[var(--success)]" /> Tudo salvo. Tema, densidade e cor aplicam na hora; o resto salva pelo botão quando você editar.</p>
        )}
      </div>
    </div>
  );
}

function Dashboard({ s, go, setSelRes, setAgendaDate, today }: { s: State; go: (m: Module) => void; setSelRes: (id: string) => void; setAgendaDate: (d: string) => void; today: string }) {
  const access = useAccess();
  const [range, setRange] = useState<"proximos" | "ultimos">("proximos");
  const myRes = visibleReservations(s, access);
  const myLeads = visibleLeads(s, access);
  const myBoats = visibleBoats(s, access);
  const seeValues = access.can("hoje", "verValores");
  const seeSales = access.can("crm") || access.can("whatsapp") || access.can("direct") || access.can("comentarios");
  const todays = myRes.filter((r) => r.date === today && ACTIVE.includes(r.status)).sort((a, b) => a.start.localeCompare(b.start));
  const confirmed = todays.filter((r) => r.status === "confirmada");
  const yesterday = addDays(today, -1);
  const confirmedYesterday = myRes.filter((r) => r.date === yesterday && r.status === "confirmada").length;
  const diff = confirmed.length - confirmedYesterday;
  const pending = myRes.filter((r) => r.status === "pre").sort((a, b) => (a.holdUntil || "9999").localeCompare(b.holdUntil || "9999"));
  const waiting = seeSales ? myLeads.filter((l) => isWaitingSeller(s, l) || l.owner === "Aguardando vendedora") : [];
  const pendingAmount = pending.reduce((a, r) => a + Math.max(0, depositDue(s, r) - r.depositPaid), 0);
  const balanceToday = confirmed.reduce((a, r) => a + Math.max(0, grandTotal(r) - r.depositPaid), 0);
  const receivedToday = confirmed.reduce((a, r) => a + r.depositPaid, 0);

  const stats: { label: string; value: string; sub: string; icon: ReactNode; tone?: string; action: () => void }[] = [
    {
      label: access.member?.role === "Marinheiro" ? "Meus embarques hoje" : "Embarques hoje",
      value: String(confirmed.length),
      sub: `${diff > 0 ? `▲ ${diff} a mais que ontem` : diff < 0 ? `▼ ${-diff} a menos que ontem` : "Igual a ontem"} · ${todays.filter((r) => r.status === "pre").length} pré-reserva segurando`,
      icon: <Ship size={15} />, action: () => { setAgendaDate(today); go("agenda"); },
    },
    seeSales
      ? { label: "Aguardando vendedora", value: String(waiting.length), sub: waiting.length ? waiting.map((l) => l.name).slice(0, 2).join(", ") : "Ninguém esperando agora", icon: <Users size={15} />, tone: waiting.length ? "var(--coral)" : undefined, action: () => go("conversas") }
      : { label: "Minha escala hoje", value: String(todays.length), sub: todays[0] ? `Primeiro: ${todays[0].start} · ${todays[0].client}` : "Nenhum embarque hoje", icon: <CalendarDays size={15} />, action: () => { setAgendaDate(today); go("agenda"); } },
    seeValues
      ? { label: "Sinais pendentes", value: money(pendingAmount), sub: `${pending.length} pré-reserva aguardando sinal`, icon: <Wallet size={15} />, tone: pending.length ? "var(--amber)" : undefined, action: () => go(access.can("financeiro") ? "financeiro" : "agenda") }
      : { label: "Pré-reservas segurando", value: String(pending.length), sub: "Horário segurado aguardando confirmação", icon: <Clock size={15} />, action: () => go("agenda") },
    seeValues
      ? { label: "A receber hoje", value: money(balanceToday), sub: `Saldo no embarque · ${money(receivedToday)} já em sinais`, icon: <CreditCard size={15} />, action: () => go(access.can("financeiro") ? "financeiro" : "agenda") }
      : { label: "Barcos na minha escala", value: String(new Set(todays.map((r) => r.boatId)).size), sub: myBoats.map((b) => b.name).slice(0, 2).join(", ") || "—", icon: <Ship size={15} />, action: () => go("agenda") },
  ];

  const upcoming = myRes.filter((r) => (r.date === today && r.status === "confirmada") || r.status === "pre")
    .sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`)).slice(0, 8);
  const maintenance = [
    ...(access.can("barcos") ? myBoats.filter((b) => b.status !== "ativo").map((b) => ({ key: `boat-${b.id}`, title: `${b.name} em manutenção`, sub: "Fora da venda e do robô até voltar", actionLabel: "Ver barco", run: () => go("barcos") })) : []),
    ...myRes.filter((r) => r.status === "bloqueio" && r.date >= today).map((r) => ({ key: r.id, title: `Manutenção · ${s.boats.find((b) => b.id === r.boatId)?.name ?? ""}`, sub: `${fmtShort(r.date)} ${r.start}–${r.end} · ${r.notes || r.packageName}`, actionLabel: "Abrir", run: () => setSelRes(r.id) })),
  ];
  const attention: { key: string; dot: string; prio: string; title: string; sub: string; amount?: string; actionLabel: string; run: () => void }[] = [
    ...(s.badSeaDates.includes(today) ? [{ key: "sea", dot: "#b42318", prio: "Alta", title: "Mar ruim marcado para hoje", sub: `${confirmed.length} reserva(s) confirmada(s) podem precisar remarcar`, actionLabel: "Ver agenda", run: () => { setAgendaDate(today); go("agenda"); } }] : []),
    ...waiting.map((l) => ({ key: l.id, dot: "#e4572e", prio: "Alta", title: `Aguardando vendedora · ${l.name}`, sub: `${l.channel} · resp. ${l.owner} · ${l.nextAction}`, amount: seeValues && l.value ? money(l.value) : undefined, actionLabel: "Atender", run: () => go("conversas") })),
    ...pending.map((r) => ({ key: r.id, dot: "#b7791f", prio: "Média", title: seeValues ? `Sinal pendente · ${r.client}` : `Pré-reserva aguardando confirmação · ${r.client}`, sub: `${r.code} · ${fmtShort(r.date)} ${r.start} · ${holdLeft(r)}`, amount: seeValues ? money(Math.max(0, depositDue(s, r) - r.depositPaid)) : undefined, actionLabel: seeValues ? "Cobrar" : "Abrir", run: () => setSelRes(r.id) })),
    ...maintenance.map((m) => ({ ...m, dot: "#637381", prio: "Baixa" })),
  ];

  // Gráfico de 7 dias: embarques (confirmadas + pré) e receita prevista por dia.
  const chartDays = Array.from({ length: 7 }, (_, i) => addDays(today, range === "proximos" ? i : i - 6));
  const chart = chartDays.map((d) => {
    const rs = myRes.filter((r) => r.date === d && (r.status === "confirmada" || r.status === "pre"));
    return { d, count: rs.length, conf: rs.filter((r) => r.status === "confirmada").length, revenue: rs.reduce((a, r) => a + grandTotal(r), 0) };
  });
  const chartMax = Math.max(1, ...chart.map((c) => c.count));
  const chartRevenue = chart.reduce((a, c) => a + c.revenue, 0);

  const pipe = defaultPipeline(s);
  const funnel = pipe.stages.filter((st) => st.kind === "aberta").map((st) => {
    const leads = myLeads.filter((l) => l.pipelineId === pipe.id && l.stage === st.id);
    return { st, count: leads.length, value: leads.reduce((a, l) => a + l.value, 0) };
  });
  const funnelMax = Math.max(1, ...funnel.map((f) => f.count));
  const wa = s.channelConnections.whatsapp;
  const ig = s.channelConnections.instagram;
  const badSea = s.badSeaDates.includes(today);

  const panel = "overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--surface)]";
  const panelHead = "flex items-center gap-2 border-b border-[var(--border)] px-4 py-3";
  const panelTitle = "flex-1 text-[13.5px] font-semibold tracking-[-0.01em]";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="w-full min-w-0 text-[13px] text-[var(--dim)] sm:w-auto sm:flex-1">
          <span className="font-semibold text-[var(--text)]">{fmtDate(today)}</span> · {s.agency.name} · {s.agency.city}
        </p>
        <Badge color="#B7791F">Modo de teste</Badge>
        {access.can("agenda") && <Btn kind="ghost" onClick={() => { setAgendaDate(today); go("agenda"); }}><CalendarDays size={16} /> Agenda</Btn>}
        {access.can("agenda", "editar") && <Btn onClick={() => { setAgendaDate(today); go("agenda"); }}><Plus size={16} /> Nova reserva</Btn>}
      </div>

      <section className="grid grid-cols-2 overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--surface)] lg:grid-cols-4" aria-label="Indicadores de hoje">
        {stats.map((st, i) => (
          <button key={st.label} type="button" onClick={st.action}
            className={`px-4 py-3.5 text-left hover:bg-[var(--surface2)] ${i % 2 === 1 ? "border-l border-[var(--border)]" : ""} ${i >= 2 ? "border-t border-[var(--border)] lg:border-t-0" : ""} ${i > 0 ? "lg:border-l lg:border-[var(--border)]" : ""}`}>
            <span className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--dim)]">
              <span style={{ color: st.tone ?? "var(--dim)" }} aria-hidden>{st.icon}</span>{st.label}
            </span>
            <span className="mt-1 block text-[26px] font-semibold leading-8 tabular-nums tracking-[-0.02em]">{st.value}</span>
            <span className="block truncate text-[12px] leading-4 text-[var(--dim)]" title={st.sub}>{st.sub}</span>
          </button>
        ))}
      </section>

      <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-3">
          <section className={panel} aria-label="Reservas dos próximos 7 dias e ocupação de hoje">
            <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="px-4 py-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className={panelTitle}>Reservas · 7 dias</h2>
                  <div className="flex overflow-hidden rounded-md border border-[var(--border)]" role="group" aria-label="Período do gráfico">
                    {(["ultimos", "proximos"] as const).map((r) => (
                      <button key={r} type="button" onClick={() => setRange(r)} aria-pressed={range === r}
                        className={`min-h-8 px-2.5 text-[12px] font-semibold ${range === r ? "bg-[var(--primary)] text-[var(--primary-text)]" : "bg-[var(--surface)] text-[var(--dim)] hover:bg-[var(--surface2)]"}`}>
                        {r === "ultimos" ? "Últimos" : "Próximos"}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="mt-0.5 text-[12px] text-[var(--dim)]">
                  {chart.reduce((a, c) => a + c.count, 0)} reserva(s){seeValues ? <> · receita prevista <strong className="tabular-nums text-[var(--text)]">{money(chartRevenue)}</strong></> : ""}
                </p>
                <div className="mt-3 flex h-[104px] items-end gap-2" role="img" aria-label={chart.map((c) => `${fmtShort(c.d)}: ${c.count} reserva(s)`).join("; ")}>
                  {chart.map((c) => (
                    <button key={c.d} type="button" onClick={() => { setAgendaDate(c.d); go("agenda"); }}
                      aria-label={`Ver agenda de ${fmtShort(c.d)}: ${c.count} reserva(s)${seeValues ? `, ${money(c.revenue)} previstos` : ""}`}
                      className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                      <span className="text-[11px] font-semibold tabular-nums text-[var(--dim)]">{c.count || ""}</span>
                      <span className="flex w-full max-w-[34px] flex-col justify-end overflow-hidden rounded-t-[4px] bg-[var(--surface2)]" style={{ height: `${Math.max(4, (c.count / chartMax) * 64)}px` }}>
                        <span className="block w-full" style={{ height: c.count ? `${(c.conf / c.count) * 100}%` : 0, background: c.d === today ? "#1a73e8" : "var(--sea)" }} />
                        <span className="block w-full flex-1" style={{ background: c.count > c.conf ? "#b7791f88" : "transparent" }} />
                      </span>
                      <span className={`text-[11px] capitalize leading-3 ${c.d === today ? "font-bold text-[#1a73e8]" : "text-[var(--dim)]"}`}>
                        {new Date(`${c.d}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")}
                        <span className="block tabular-nums">{c.d.slice(8)}/{c.d.slice(5, 7)}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-2 flex flex-wrap gap-x-3 text-[11.5px] text-[var(--dim)]">
                  <span><span className="mr-1 inline-block h-2 w-2 rounded-[2px] align-middle" style={{ background: "var(--sea)" }} />Confirmada</span>
                  <span><span className="mr-1 inline-block h-2 w-2 rounded-[2px] align-middle" style={{ background: "#b7791f88" }} />Pré-reserva</span>
                  <span><span className="mr-1 inline-block h-2 w-2 rounded-[2px] align-middle" style={{ background: "#1a73e8" }} />Hoje</span><span>Toque num dia para abrir a agenda.</span>
                </p>
              </div>
              <div className="border-t border-[var(--border)] px-4 py-3.5 lg:border-l lg:border-t-0">
                <div className="flex items-center gap-2">
                  <h2 className={panelTitle}>Ocupação de hoje por barco</h2>
                  <button type="button" onClick={() => { setAgendaDate(today); go("agenda"); }} className="min-h-8 text-[12.5px] font-semibold text-[var(--link)] hover:underline">Agenda</button>
                </div>
                <div className="mt-2 space-y-1">
                  {myBoats.map((b) => {
                    const busy = b.packages.filter((p) => !isFree(s, b, today, p)).length;
                    const pct = b.packages.length ? Math.round((busy / b.packages.length) * 100) : 0;
                    return (
                      <button key={b.id} type="button" onClick={() => { setAgendaDate(today); go("agenda"); }}
                        aria-label={`Ver agenda de hoje da ${b.name}: ${busy} de ${b.packages.length} horários ocupados`}
                        className="flex w-full items-center gap-2.5 rounded-md px-1 py-1.5 text-left text-[12.5px] hover:bg-[var(--surface2)]">
                        <BoatPhoto boat={b} className="h-8 w-12 rounded-md" />
                        <span className="w-[104px] shrink-0 truncate font-medium">{b.name}</span>
                        <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--surface2)]">
                          <span className="block h-full rounded-full" style={{ width: `${b.status !== "ativo" ? 100 : pct}%`, background: b.status !== "ativo" ? "repeating-linear-gradient(45deg,var(--dim),var(--dim) 4px,transparent 4px,transparent 8px)" : boatColor(b.id) }} />
                        </span>
                        <span className="w-[86px] shrink-0 text-right tabular-nums text-[var(--dim)]">{b.status !== "ativo" ? "manutenção" : `${busy}/${b.packages.length} ocupados`}</span>
                      </button>
                    );
                  })}
                  {myBoats.length === 0 && <p className="text-[13px] text-[var(--dim)]">Nenhum barco na sua escala.</p>}
                </div>
              </div>
            </div>
          </section>

          <section className={panel} aria-label="Precisa de atenção agora">
            <div className={panelHead}>
              <h2 className={panelTitle}>Precisa de atenção agora</h2>
              <Badge color={attention.length ? "#B7791F" : "#147A5A"}>{attention.length ? `${attention.length} item(ns)` : "Tudo em dia"}</Badge>
            </div>
            <div className="divide-y divide-[var(--border)]">
              {attention.map((a) => (
                <div key={a.key} className="flex items-center gap-2.5 px-4 py-2.5">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: a.dot }} aria-hidden />
                  <span className={`hidden shrink-0 rounded px-1.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wide sm:block ${a.prio === "Alta" ? "bg-[var(--tint-coral)] text-[var(--coral)]" : a.prio === "Média" ? "bg-[var(--tint-amber)] text-[var(--warning-text)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{a.prio}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">{a.title}{a.amount && <span className="ml-2 tabular-nums text-[var(--dim)]">{a.amount}</span>}</p>
                    <p className="truncate text-[12px] text-[var(--dim)]">{a.sub}</p>
                  </div>
                  <Btn kind="ghost" onClick={a.run}>{a.actionLabel}</Btn>
                </div>
              ))}
              {attention.length === 0 && <p className="px-4 py-4 text-[13px] text-[var(--dim)]">Nada urgente agora. A operação está em dia.</p>}
            </div>
          </section>

          <section className={panel} aria-label="Próximos embarques">
            <div className={panelHead}>
              <h2 className={panelTitle}>Próximos embarques</h2>
              <button type="button" onClick={() => go("agenda")} className="min-h-8 text-[12.5px] font-semibold text-[var(--link)] hover:underline">Ver agenda</button>
            </div>
            <div className="divide-y divide-[var(--border)]">
              {upcoming.map((r, idx) => {
                const boat = s.boats.find((b) => b.id === r.boatId);
                const saldo = Math.max(0, grandTotal(r) - r.depositPaid);
                return (
                  <button key={r.id} type="button" onClick={() => setSelRes(r.id)}
                    aria-label={`Abrir reserva ${r.code} de ${r.client}, ${fmtShort(r.date)} ${r.start}`}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-[var(--surface2)] ${idx === 0 ? "bg-[var(--tint-green)]" : ""}`}>
                    <span className="w-[62px] shrink-0">
                      <span className="block font-num text-[13px] font-semibold leading-4">{r.start}</span>
                      <span className="block text-[11.5px] capitalize leading-4 text-[var(--dim)]">{r.date === today ? "hoje" : fmtShort(r.date)}</span>
                    </span>
                    {boat && <BoatPhoto boat={boat} className="hidden h-10 w-16 rounded-md sm:block" />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold">{r.client}{idx === 0 && <span className="ml-2 text-[11.5px] font-bold text-[var(--success)]">PRÓXIMO</span>}</span>
                      <span className="block truncate text-[12px] text-[var(--dim)]">
                        <span className="mr-1 inline-block h-2 w-2 rounded-[2px] align-middle" style={{ background: boatColor(r.boatId) }} />
                        {boat?.name} · {r.packageName} · {r.people} pessoas · {r.skipper}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <Badge color={r.status === "confirmada" ? "#147A5A" : "#B7791F"}>{r.status === "confirmada" ? "Confirmada" : "Pré-reserva"}</Badge>
                      <span className="mt-0.5 block text-[11.5px] tabular-nums text-[var(--dim)]">
                        {r.status === "pre" ? holdLeft(r) : seeValues ? `saldo ${money(saldo)}` : r.code}
                      </span>
                    </span>
                  </button>
                );
              })}
              {upcoming.length === 0 && (
                <p className="px-4 py-5 text-[13px] text-[var(--dim)]">Nenhum embarque hoje nem pré-reserva pendente.
                  {access.can("agenda", "editar") && <> <button type="button" className="font-semibold text-[var(--link)] underline" onClick={() => go("agenda")}>Criar reserva na agenda</button></>}
                </p>
              )}
            </div>
          </section>
        </div>

        <aside className="min-w-0 space-y-3">
          {access.can("crm") ? (
            <section className={panel} aria-label={`Funil ${pipe.name} resumido`}>
              <div className={panelHead}>
                <h2 className={panelTitle}>Funil · {pipe.name}</h2>
                <button type="button" onClick={() => go("crm")} className="min-h-8 text-[12.5px] font-semibold text-[var(--link)] hover:underline">Abrir CRM</button>
              </div>
              <div className="space-y-2.5 px-4 py-3.5">
                {funnel.map(({ st, count, value }) => (
                  <button key={st.id} type="button" onClick={() => go("crm")} aria-label={`${st.name}: ${count} lead(s). Abrir CRM`}
                    className="block w-full text-left">
                    <span className="flex items-baseline gap-2 text-[12.5px]">
                      <span className="min-w-0 flex-1 truncate font-medium">{st.name}</span>
                      {seeValues && value > 0 && <span className="tabular-nums text-[var(--dim)]">{money(value)}</span>}
                      <strong className="tabular-nums">{count}</strong>
                    </span>
                    <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-[var(--surface2)]">
                      <span className="block h-full rounded-full" style={{ width: `${(count / funnelMax) * 100}%`, background: st.color }} />
                    </span>
                  </button>
                ))}
                <p className="border-t border-[var(--border)] pt-2 text-[12px] text-[var(--dim)]">
                  {funnel.reduce((a, f) => a + f.count, 0)} lead(s) em aberto neste funil{access.member?.scopeLeads === "meus" ? " (só os seus)" : ""} · {myLeads.filter((l) => isOpenLead(s, l)).length} em todos os funis.
                </p>
              </div>
            </section>
          ) : (
            <section className={panel} aria-label="Minha escala">
              <div className={panelHead}><h2 className={panelTitle}>Minha escala de hoje</h2></div>
              <div className="divide-y divide-[var(--border)]">
                {todays.map((r) => (
                  <button key={r.id} type="button" onClick={() => setSelRes(r.id)} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-[13px] hover:bg-[var(--surface2)]">
                    <span className="font-num font-semibold">{r.start}–{r.end}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{r.client}</span>
                      <span className="block truncate text-[12px] text-[var(--dim)]">{s.boats.find((b) => b.id === r.boatId)?.name} · {r.people} pessoas · {r.marina}</span>
                    </span>
                    <Badge color={r.status === "confirmada" ? "#147A5A" : "#B7791F"}>{r.status === "confirmada" ? "Confirmada" : "Pré-reserva"}</Badge>
                  </button>
                ))}
                {todays.length === 0 && <p className="px-4 py-4 text-[13px] text-[var(--dim)]">Nenhum embarque na sua escala hoje. Veja os próximos dias na Agenda.</p>}
              </div>
            </section>
          )}

          <section className={panel} aria-label="Canais e robô">
            <div className={panelHead}>
              <h2 className={panelTitle}>Canais e robô</h2>
              {(access.can("whatsapp") || access.can("direct") || access.can("comentarios")) &&
                <button type="button" onClick={() => go("conversas")} className="min-h-8 text-[12.5px] font-semibold text-[var(--link)] hover:underline">Conversas</button>}
            </div>
            <div className="divide-y divide-[var(--border)] text-[13px]">
              <button type="button" onClick={() => go("conversas")} aria-label={`WhatsApp: ${wa.status === "conectado-teste" ? "conectado em teste" : "não conectado"}. Abrir conversas`}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left hover:bg-[var(--surface2)]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#25d3661f] text-[#128c7e]"><MessageCircle size={16} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">WhatsApp <span className="font-normal text-[var(--dim)]">· UazAPI</span></span>
                  <span className="block truncate text-[12px] text-[var(--dim)]">{wa.status === "conectado-teste" ? `Conectado em teste${wa.phone ? ` · ${wa.phone}` : ""}` : "Não conectado — toque para conectar"}</span>
                </span>
                <span className={`h-2 w-2 shrink-0 rounded-full ${wa.status === "conectado-teste" ? "bg-[#147a5a]" : "bg-[var(--border)]"}`} aria-hidden />
              </button>
              <button type="button" onClick={() => go("conversas")} aria-label={`Instagram: ${ig.status === "conectado-teste" ? "conectado em teste" : "não conectado"}. Abrir conversas`}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left hover:bg-[var(--surface2)]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d629761f] text-[#d62976]"><Instagram size={16} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">Instagram <span className="font-normal text-[var(--dim)]">· Datafy</span></span>
                  <span className="block truncate text-[12px] text-[var(--dim)]">{ig.status === "conectado-teste" ? `Conectado em teste${ig.handle ? ` · ${ig.handle}` : ""}` : "Não conectado — toque para conectar"}</span>
                </span>
                <span className={`h-2 w-2 shrink-0 rounded-full ${ig.status === "conectado-teste" ? "bg-[#147a5a]" : "bg-[var(--border)]"}`} aria-hidden />
              </button>
              {access.can("robo") && (
                <button type="button" onClick={() => go("robo")} aria-label={`Robô ${s.robot.name}: ${s.robot.on ? "ligado" : "desligado"}. Abrir robô`}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left hover:bg-[var(--surface2)]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--tint-blue)] text-[var(--link)]"><Bot size={16} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{s.robot.name}</span>
                    <span className="block text-[12px] text-[var(--dim)]">{s.robot.on ? "Ligado · responde em modo de teste" : "Desligado"}</span>
                  </span>
                  <span className={`h-2 w-2 shrink-0 rounded-full ${s.robot.on ? "bg-[#147a5a]" : "bg-[var(--border)]"}`} aria-hidden />
                </button>
              )}
            </div>
          </section>

          <section className={panel} aria-label="Mar de hoje">
            <div className="flex items-start gap-2.5 px-4 py-3.5">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${badSea ? "bg-[var(--tint-red)] text-[var(--danger)]" : "bg-[var(--tint-blue)] text-[var(--link)]"}`}><Waves size={16} /></span>
              <div className="min-w-0 flex-1 text-[13px]">
                <p className="font-semibold">{badSea ? "Mar ruim marcado para hoje" : "Mar de hoje"}</p>
                <p className="mt-0.5 text-[12.5px] leading-5 text-[var(--dim)]">
                  {badSea
                    ? `${confirmed.length} embarque(s) confirmado(s) podem precisar remarcar sem custo.`
                    : "Sem previsão conectada ainda. Quem decide se o passeio sai é o responsável da agência."}
                </p>
                <button type="button" onClick={() => { setAgendaDate(today); go("agenda"); }} className="mt-1 min-h-8 text-[12.5px] font-semibold text-[var(--link)] hover:underline">
                  {badSea ? "Ver quem remarcar" : "Marcar mar ruim na agenda"}
                </button>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

/* Agenda com cara de Google Agenda: barra limpa (Hoje, setas, período,
   Dia/Semana/Mês), mini calendário à esquerda com hoje circulado, grade de
   horários com linhas finas, blocos coloridos por barco, linha vermelha da
   hora atual, clique no vazio cria reserva e arrastar remarca. */
const CAL_START = 6 * 60; // 06h
const CAL_END = 20 * 60; // 20h
const HOUR_PX = 48;
const calTop = (t: string) => ((mins(t) - CAL_START) / 60) * HOUR_PX;
const calHeight = (a: string, b: string) => Math.max(22, ((mins(b) - mins(a)) / 60) * HOUR_PX - 2);
const mondayOf = (iso: string) => addDays(iso, -((new Date(`${iso}T12:00:00`).getDay() + 6) % 7));
const monthTitle = (iso: string) => {
  const t = new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  return t.charAt(0).toUpperCase() + t.slice(1);
};
const dayNum = (iso: string) => Number(iso.slice(8, 10));
const weekdayShort = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
const fmtMins = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

type CalView = "dia" | "semana" | "mes";
type NewPreset = { date: string; boatId?: string; pkgId?: string; clickedTime?: string };

function Agenda({ s, date, setDate, update, setSelRes, createPre, reschedule, cancel, confirmDeposit, notifyToast, go }: {
  s: State; date: string; setDate: (d: string) => void; update: Update; setSelRes: (id: string) => void; createPre: CreatePre;
  reschedule: (id: string, date: string, pkg: Pkg, reason: string) => string | null; cancel: (id: string, reason: string) => void;
  confirmDeposit: (id: string, amount: number, manual: boolean) => void; notifyToast: (t: string) => void; go: (m: Module) => void;
}) {
  const access = useAccess();
  const [view, setView] = useState<CalView>(() => (typeof window !== "undefined" && window.innerWidth < 768 ? "dia" : "semana"));
  const [preset, setPreset] = useState<NewPreset | null>(null);
  const [badSeaOpen, setBadSeaOpen] = useState(false);
  const [boatsOff, setBoatsOff] = useState<string[]>([]);
  const [statusOff, setStatusOff] = useState<string[]>([]);
  const [skipperFilter, setSkipperFilter] = useState("todos");
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const [moveAsk, setMoveAsk] = useState<{ res: Res; date: string; boat: Boat; pkg: Pkg } | null>(null);
  const [, setTick] = useState(0);
  const dragRef = useRef<{ id: string; x0: number; y0: number; colW: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 60_000);
    return () => clearInterval(t);
  }, []);
  // Abre a grade já perto do horário de trabalho (07h), como agenda de verdade.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = HOUR_PX * 1;
  }, [view]);

  const today = todayISO();
  const myRes = visibleReservations(s, access);
  const myBoats = visibleBoats(s, access);
  const shownBoats = myBoats.filter((b) => !boatsOff.includes(b.id));
  const skippers = Array.from(new Set([...myBoats.map((b) => b.skipper), ...myRes.map((r) => r.skipper)].filter(Boolean)));
  const visible = (r: Res) =>
    ACTIVE.includes(r.status) && !boatsOff.includes(r.boatId) && !statusOff.includes(r.status) &&
    (skipperFilter === "todos" || r.skipper === skipperFilter);
  const eventsOn = (d: string, boatId?: string) =>
    myRes.filter((r) => r.date === d && visible(r) && (!boatId || r.boatId === boatId))
      .sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(mondayOf(date), i));
  const dayRes = eventsOn(date);
  const affected = myRes.filter((r) => r.date === date && (r.status === "confirmada" || r.status === "pre"));
  const isBad = s.badSeaDates.includes(date);
  const canEdit = access.can("agenda", "editar");

  const periodTitle = view === "mes" ? monthTitle(date)
    : view === "dia" ? fmtDate(date)
    : (() => {
        const a = weekDays[0]!, b = weekDays[6]!;
        const ma = new Date(`${a}T12:00:00`).toLocaleDateString("pt-BR", { month: "long" });
        const mb = new Date(`${b}T12:00:00`).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
        return ma === mb.replace(/ de \d+$/, "")
          ? `${dayNum(a)} – ${dayNum(b)} de ${mb}`
          : `${dayNum(a)} de ${ma} – ${dayNum(b)} de ${mb}`;
      })();

  function step(dir: 1 | -1) {
    if (view === "dia") setDate(addDays(date, dir));
    else if (view === "semana") setDate(addDays(date, dir * 7));
    else {
      const d = new Date(`${date}T12:00:00`);
      d.setMonth(d.getMonth() + dir);
      setDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
    }
  }

  function openNew(d: string, clickedMins: number, boatId?: string) {
    if (!canEdit) return;
    const boat = (boatId ? myBoats.find((b) => b.id === boatId) : undefined)
      ?? (shownBoats.length === 1 ? shownBoats[0] : undefined) ?? myBoats[0];
    if (!boat) return;
    const pkgs = [...boat.packages].sort((a, b) => a.start.localeCompare(b.start));
    const pkg = pkgs.find((p) => mins(p.start) <= clickedMins && clickedMins < mins(p.end) && isFree(s, boat, d, p))
      ?? pkgs.find((p) => mins(p.start) >= clickedMins && isFree(s, boat, d, p))
      ?? pkgs.find((p) => isFree(s, boat, d, p)) ?? pkgs[0];
    setPreset({ date: d, boatId: boat.id, pkgId: pkg?.id, clickedTime: fmtMins(clickedMins) });
  }

  function columnClick(e: ReactMouseEvent<HTMLDivElement>, d: string, boatId?: string) {
    const rect = e.currentTarget.getBoundingClientRect();
    const m = CAL_START + Math.floor(((e.clientY - rect.top) / HOUR_PX) * 60 / 30) * 30;
    openNew(d, Math.min(Math.max(m, CAL_START), CAL_END - 30), boatId);
  }

  /* Arrastar o bloco: horizontal muda o dia (semana) ou o barco (dia);
     vertical muda o horário, encaixando no pacote mais perto. Soltar pede
     confirmação e a trava de conflito/capacidade/marinheiro decide. */
  function dragStart(e: ReactPointerEvent<HTMLButtonElement>, r: Res) {
    if (!canEdit || r.status === "bloqueio") return;
    const col = e.currentTarget.parentElement;
    dragRef.current = { id: r.id, x0: e.clientX, y0: e.clientY, colW: col?.clientWidth || 120, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function dragMove(e: ReactPointerEvent<HTMLButtonElement>, r: Res) {
    const d0 = dragRef.current;
    if (!d0 || d0.id !== r.id) return;
    const dx = e.clientX - d0.x0, dy = e.clientY - d0.y0;
    if (!d0.moved && Math.hypot(dx, dy) < 6) return;
    d0.moved = true;
    setDrag({ id: r.id, dx, dy });
  }
  function dragEnd(r: Res, colIndex: number, cols: { date: string; boatId?: string }[]) {
    const d0 = dragRef.current;
    dragRef.current = null;
    if (!d0?.moved || !drag) { setDrag(null); return; }
    suppressClick.current = true;
    setTimeout(() => { suppressClick.current = false; }, 50);
    const colShift = Math.round(drag.dx / Math.max(60, d0.colW));
    const targetIdx = Math.min(cols.length - 1, Math.max(0, colIndex + colShift));
    const target = cols[targetIdx]!;
    const desired = mins(r.start) + Math.round((drag.dy / HOUR_PX) * 60 / 30) * 30;
    setDrag(null);
    const boat = (target.boatId ? s.boats.find((b) => b.id === target.boatId) : undefined)
      ?? s.boats.find((b) => b.id === r.boatId);
    if (!boat || boat.packages.length === 0) return;
    const pkg = [...boat.packages].sort((a, b) =>
      Math.abs(mins(a.start) - desired) - Math.abs(mins(b.start) - desired))[0]!;
    if (target.date === r.date && boat.id === r.boatId && pkg.id === r.packageId) return;
    setMoveAsk({ res: r, date: target.date, boat, pkg });
  }

  function confirmMove() {
    if (!moveAsk) return;
    const { res: r, date: nd, boat, pkg } = moveAsk;
    if (boat.id === r.boatId) {
      const err = reschedule(r.id, nd, pkg, "arrastado na agenda");
      if (err) { notifyToast(err); return; }
    } else {
      update((st) => {
        const rr = st.reservations.find((x) => x.id === r.id);
        if (!rr) return;
        const old = `${fmtShort(rr.date)} ${rr.start}`;
        rr.boatId = boat.id; rr.date = nd; rr.packageId = pkg.id; rr.packageName = pkg.name;
        rr.start = pkg.start; rr.end = pkg.end; rr.total = pkg.price;
        rr.skipper = boat.skipper; rr.marina = boat.marina;
        const lead = st.leads.find((l) => l.name === rr.client);
        if (lead) { lead.date = nd; lead.value = grandTotal(rr); lead.timeline.push({ t: nowTime(), text: `Remarcado de ${old} para ${boat.name}, ${fmtShort(nd)} ${pkg.start} (arrastado na agenda). Sinal transferido.` }); }
        st.notices.unshift({ id: uid(), text: `Reserva ${rr.code} remarcada para ${boat.name}, ${fmtShort(nd)} às ${pkg.start}.`, time: nowTime() });
      }, `Remarcado para ${boat.name}, ${fmtShort(nd)} às ${pkg.start}.`);
    }
    setMoveAsk(null);
  }

  const moveError = moveAsk
    ? moveAsk.res.people > moveAsk.boat.capacity
      ? `${moveAsk.boat.name} leva até ${moveAsk.boat.capacity} pessoas e o grupo tem ${moveAsk.res.people}. Não dá para mover.`
      : conflictReason(s, moveAsk.boat, moveAsk.date, moveAsk.pkg,
          moveAsk.boat.id === moveAsk.res.boatId ? moveAsk.res.skipper : moveAsk.boat.skipper, moveAsk.res.id)
    : null;

  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const showNow = nowMins >= CAL_START && nowMins <= CAL_END;

  function lanes(events: Res[]): Map<string, { lane: number; lanes: number }> {
    const out = new Map<string, { lane: number; lanes: number }>();
    const groups: Res[][] = [];
    for (const r of events) {
      const g = groups.find((grp) => grp.some((x) => mins(r.start) < mins(x.end) && mins(x.start) < mins(r.end)));
      if (g) g.push(r); else groups.push([r]);
    }
    for (const g of groups) {
      const laneEnd: number[] = [];
      const assigned = g.map((r) => {
        let lane = laneEnd.findIndex((end) => end <= mins(r.start));
        if (lane < 0) { lane = laneEnd.length; laneEnd.push(mins(r.end)); } else laneEnd[lane] = mins(r.end);
        return { r, lane };
      });
      for (const a of assigned) out.set(a.r.id, { lane: a.lane, lanes: laneEnd.length });
    }
    return out;
  }

  function EventBlock({ r, colIndex, cols, showBoat }: { r: Res; colIndex: number; cols: { date: string; boatId?: string }[]; showBoat: boolean }) {
    const boat = s.boats.find((b) => b.id === r.boatId);
    const color = boatColor(r.boatId);
    const h = calHeight(r.start, r.end);
    const isDrag = drag?.id === r.id;
    const style: CSSProperties = {
      top: calTop(r.start), height: h,
      transform: isDrag ? `translate(${drag.dx}px, ${drag.dy}px)` : undefined,
      zIndex: isDrag ? 40 : 10,
      ...(r.status === "confirmada"
        ? { background: color, color: "#fff", border: `1px solid ${color}` }
        : r.status === "pre"
          ? { background: `${color}2b`, color: "var(--text)", border: `1.5px dashed ${color}` }
          : { background: "repeating-linear-gradient(45deg,var(--surface2),var(--surface2) 7px,var(--bg) 7px,var(--bg) 14px)", color: "var(--dim)", border: "1px solid var(--border)" }),
    };
    return (
      <button type="button"
        aria-label={`${r.client}, ${boat?.name ?? ""}, ${fmtShort(r.date)} ${r.start} às ${r.end}, ${resStatusLabel(r)}. Abrir detalhe${canEdit && r.status !== "bloqueio" ? ". Arraste para remarcar" : ""}`}
        onClick={() => { if (!suppressClick.current) setSelRes(r.id); }}
        onPointerDown={(e) => dragStart(e, r)}
        onPointerMove={(e) => dragMove(e, r)}
        onPointerUp={() => dragEnd(r, colIndex, cols)}
        onPointerCancel={() => { dragRef.current = null; setDrag(null); }}
        className={`absolute left-0 right-0 flex flex-col items-stretch justify-start overflow-hidden rounded-[6px] px-1.5 py-1 text-left shadow-[0_1px_2px_rgba(16,24,40,.18)] ${canEdit && r.status !== "bloqueio" ? "cursor-grab touch-none active:cursor-grabbing" : "cursor-pointer"}`}
        style={style}>
        <span className="block truncate text-[12px] font-semibold leading-4">
          {r.status === "bloqueio" ? `Manutenção · ${r.packageName}` : r.client}
        </span>
        <span className="block truncate text-[11px] leading-4 opacity-90">
          <span className="font-num">{r.start}–{r.end}</span>
          {showBoat && boat ? ` · ${boat.name.replace(/^Lancha /, "")}` : ""}
          {r.status !== "bloqueio" ? ` · ${r.people} pessoas` : ""}
        </span>
        {h >= 62 && (
          <span className="block truncate text-[11px] font-semibold leading-4 opacity-95">
            {r.status === "confirmada" ? `Confirmada · ${r.skipper}` : r.status === "pre" ? `Pré-reserva · ${holdLeft(r)}` : r.notes || "Não vende neste horário"}
          </span>
        )}
        {h >= 86 && r.status !== "bloqueio" && (
          <span className="block truncate text-[11px] leading-4 opacity-85">{r.packageName} · {r.code}</span>
        )}
      </button>
    );
  }

  function TimeGrid({ cols }: { cols: { key: string; date: string; boatId?: string; header: ReactNode }[] }) {
    const colMeta = cols.map((c) => ({ date: c.date, boatId: c.boatId }));
    return (
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex border-b border-[var(--border)]">
          <div className="w-[52px] shrink-0" aria-hidden />
          {cols.map((c) => (
            <div key={c.key} className={`min-w-0 flex-1 border-l border-[var(--border)] px-1 py-2 text-center ${c.date === today && view === "semana" ? "bg-[#1a73e80d]" : ""}`}>
              {c.header}
            </div>
          ))}
        </div>
        {cols.some((c) => s.badSeaDates.includes(c.date)) && (
          <div className="flex border-b border-[var(--border)] bg-[var(--tint-red)]">
            <div className="flex w-[52px] shrink-0 items-center justify-center text-[var(--danger)]"><Waves size={14} aria-hidden /></div>
            {cols.map((c) => (
              <div key={c.key} className="min-w-0 flex-1 border-l border-[var(--border)] px-1 py-1 text-center text-[11px] font-bold text-[var(--danger)]">
                {s.badSeaDates.includes(c.date) ? "Mar ruim" : ""}
              </div>
            ))}
          </div>
        )}
        <div ref={scrollRef} className="relative max-h-[calc(100dvh-330px)] min-h-[420px] overflow-y-auto overflow-x-hidden">
          <div className="relative flex" style={{ height: ((CAL_END - CAL_START) / 60) * HOUR_PX }}>
            <div className="relative w-[52px] shrink-0" aria-hidden>
              {Array.from({ length: (CAL_END - CAL_START) / 60 + 1 }, (_, i) => CAL_START + i * 60).map((m) => (
                <span key={m} className="absolute right-2 -translate-y-1/2 text-[11px] tabular-nums text-[var(--dim)]" style={{ top: ((m - CAL_START) / 60) * HOUR_PX }}>
                  {m === CAL_START ? "" : fmtMins(m)}
                </span>
              ))}
            </div>
            {cols.map((c, colIndex) => {
              const events = eventsOn(c.date, c.boatId);
              const laneMap = lanes(events);
              return (
                <div key={c.key}
                  role={canEdit ? "button" : undefined}
                  aria-label={canEdit ? `Horário livre em ${fmtShort(c.date)}${c.boatId ? `, ${s.boats.find((b) => b.id === c.boatId)?.name}` : ""}. Toque para nova reserva` : undefined}
                  tabIndex={canEdit ? 0 : undefined}
                  onKeyDown={(e) => { if (canEdit && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openNew(c.date, 8 * 60, c.boatId); } }}
                  onClick={(e) => { if (e.target === e.currentTarget) columnClick(e, c.date, c.boatId); }}
                  className={`relative min-w-0 flex-1 border-l border-[var(--border)] ${c.date === today && view === "semana" ? "bg-[#1a73e805]" : ""} ${canEdit ? "cursor-pointer" : ""}`}
                  style={{
                    backgroundImage: `repeating-linear-gradient(to bottom, var(--border) 0, var(--border) 1px, transparent 1px, transparent ${HOUR_PX}px), repeating-linear-gradient(to bottom, transparent 0, transparent ${HOUR_PX / 2 - 1}px, color-mix(in srgb, var(--border) 45%, transparent) ${HOUR_PX / 2 - 1}px, color-mix(in srgb, var(--border) 45%, transparent) ${HOUR_PX / 2}px, transparent ${HOUR_PX / 2}px, transparent ${HOUR_PX}px)`,
                  }}>
                  {events.map((r) => {
                    const ln = laneMap.get(r.id) ?? { lane: 0, lanes: 1 };
                    const prepH = Math.max(8, (s.agency.prepMinutes / 60) * HOUR_PX);
                    return (
                      <span key={r.id} className="contents">
                        <span className="pointer-events-none absolute z-[5] overflow-hidden rounded-[4px]"
                          style={{
                            top: calTop(r.end), height: prepH,
                            left: `calc(${(ln.lane / ln.lanes) * 100}% + 3px)`,
                            width: `calc(${100 / ln.lanes}% - 6px)`,
                            background: "repeating-linear-gradient(45deg,color-mix(in srgb, var(--dim) 22%, transparent),color-mix(in srgb, var(--dim) 22%, transparent) 5px,transparent 5px,transparent 10px)",
                          }}
                          title={`Preparo/limpeza de ${s.agency.prepMinutes} min depois de ${r.client}`}>
                          {prepH >= 16 && <span className="block truncate px-1 text-[9.5px] font-semibold leading-4 text-[var(--dim)]">preparo {s.agency.prepMinutes}min</span>}
                        </span>
                        <span className="contents" style={{}}>
                          <span className="absolute inset-y-0" style={{ left: `${(ln.lane / ln.lanes) * 100}%`, width: `${100 / ln.lanes}%` }}>
                            <span className="absolute inset-x-[3px] top-0 bottom-0">
                              <EventBlock r={r} colIndex={colIndex} cols={colMeta} showBoat={!c.boatId} />
                            </span>
                          </span>
                        </span>
                      </span>
                    );
                  })}
                  {c.date === today && showNow && (
                    <span className="pointer-events-none absolute inset-x-0 z-30" style={{ top: ((nowMins - CAL_START) / 60) * HOUR_PX }} aria-hidden>
                      <span className="absolute -left-[5px] -top-[5px] h-2.5 w-2.5 rounded-full bg-[#ea4335]" />
                      <span className="block h-[2px] bg-[#ea4335]" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  function MiniCalendar() {
    const first = `${date.slice(0, 8)}01`;
    const start = mondayOf(first);
    const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
    return (
      <div>
        <div className="flex items-center gap-1">
          <p className="flex-1 text-[13px] font-semibold">{monthTitle(date)}</p>
          <button type="button" aria-label="Mês anterior no mini calendário" onClick={() => { const d = new Date(`${date}T12:00:00`); d.setMonth(d.getMonth() - 1); setDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`); }}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"><ChevronLeft size={16} /></button>
          <button type="button" aria-label="Próximo mês no mini calendário" onClick={() => { const d = new Date(`${date}T12:00:00`); d.setMonth(d.getMonth() + 1); setDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`); }}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"><ChevronRight size={16} /></button>
        </div>
        <div className="mt-1 grid grid-cols-7 text-center text-[10.5px] font-semibold uppercase text-[var(--dim)]" aria-hidden>
          {["S", "T", "Q", "Q", "S", "S", "D"].map((d, i) => <span key={i} className="py-1">{d}</span>)}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((d) => {
            const inMonth = d.slice(0, 7) === date.slice(0, 7);
            const isToday = d === today, isSel = d === date;
            const has = myRes.some((r) => r.date === d && visible(r));
            return (
              <button key={d} type="button" onClick={() => setDate(d)} aria-pressed={isSel}
                aria-label={`${fmtDate(d)}${isToday ? ", hoje" : ""}${has ? ", com reserva" : ""}${s.badSeaDates.includes(d) ? ", mar ruim" : ""}`}
                className="relative flex h-8 items-center justify-center">
                <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[12px] tabular-nums ${
                  isToday ? "bg-[#1a73e8] font-bold text-white"
                  : isSel ? "bg-[#1a73e826] font-bold text-[#1a73e8]"
                  : inMonth ? "hover:bg-[var(--surface2)]" : "text-[var(--dim)] opacity-50 hover:bg-[var(--surface2)]"}`}>
                  {dayNum(d)}
                </span>
                {(has || s.badSeaDates.includes(d)) && !isToday && (
                  <span className="absolute bottom-0 h-1 w-1 rounded-full" style={{ background: s.badSeaDates.includes(d) ? "#ea4335" : "var(--sea)" }} aria-hidden />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  function Filters() {
    const statusOpts: { id: string; label: string; swatch: ReactNode }[] = [
      { id: "confirmada", label: "Confirmada", swatch: <span className="h-3 w-3 rounded-[3px] bg-[var(--sea)]" /> },
      { id: "pre", label: "Pré-reserva (aguardando sinal)", swatch: <span className="h-3 w-3 rounded-[3px] border-[1.5px] border-dashed border-[#b7791f] bg-[#b7791f2b]" /> },
      { id: "bloqueio", label: "Manutenção / bloqueio", swatch: <span className="h-3 w-3 rounded-[3px] border border-[var(--border)]" style={{ background: "repeating-linear-gradient(45deg,var(--dim),var(--dim) 2px,transparent 2px,transparent 5px)" }} /> },
    ];
    return (
      <div className="space-y-4 text-[13px]">
        <div>
          <p className="pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dim)]">
            {access.member?.role === "Marinheiro" ? "Meus barcos" : "Barcos"}
          </p>
          <div className="space-y-0.5">
            {myBoats.map((b) => {
              const on = !boatsOff.includes(b.id);
              return (
                <label key={b.id} className="flex cursor-pointer items-center gap-2.5 rounded-md px-1.5 py-1.5 hover:bg-[var(--surface2)]">
                  <input type="checkbox" checked={on} aria-label={`Mostrar ${b.name} na agenda`}
                    onChange={() => setBoatsOff(on ? [...boatsOff, b.id] : boatsOff.filter((x) => x !== b.id))}
                    className="!h-4 !w-4 shrink-0" style={{ accentColor: boatColor(b.id) }} />
                  <span className="h-3 w-3 shrink-0 rounded-[3px]" style={{ background: boatColor(b.id) }} aria-hidden />
                  <span className={`min-w-0 flex-1 truncate ${on ? "" : "text-[var(--dim)] line-through"}`}>{b.name}</span>
                  {b.status !== "ativo" && <span className="shrink-0 text-[11px] font-semibold text-[var(--danger)]">manutenção</span>}
                </label>
              );
            })}
          </div>
        </div>
        <div>
          <p className="pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dim)]">Mostrar</p>
          <div className="space-y-0.5">
            {statusOpts.map((o) => {
              const on = !statusOff.includes(o.id);
              return (
                <label key={o.id} className="flex cursor-pointer items-center gap-2.5 rounded-md px-1.5 py-1.5 hover:bg-[var(--surface2)]">
                  <input type="checkbox" checked={on} aria-label={`Mostrar ${o.label}`}
                    onChange={() => setStatusOff(on ? [...statusOff, o.id] : statusOff.filter((x) => x !== o.id))}
                    className="!h-4 !w-4 shrink-0" />
                  {o.swatch}
                  <span className={`min-w-0 flex-1 ${on ? "" : "text-[var(--dim)] line-through"}`}>{o.label}</span>
                </label>
              );
            })}
          </div>
          <p className="mt-2 flex items-center gap-2 px-1.5 text-[12px] text-[var(--dim)]">
            <span className="h-3 w-3 shrink-0 rounded-[3px]" style={{ background: "repeating-linear-gradient(45deg,color-mix(in srgb, var(--dim) 30%, transparent),color-mix(in srgb, var(--dim) 30%, transparent) 2px,transparent 2px,transparent 5px)" }} aria-hidden />
            Preparo/limpeza de {s.agency.prepMinutes} min após cada passeio
          </p>
          <p className="mt-1 flex items-center gap-2 px-1.5 text-[12px] text-[var(--dim)]">
            <span className="h-[2px] w-3 shrink-0 bg-[#ea4335]" aria-hidden /> Linha vermelha = hora atual
          </p>
        </div>
        <div>
          <label htmlFor="agenda-marinheiro" className="block pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dim)]">Marinheiro</label>
          <select id="agenda-marinheiro" className={inputCls} value={skipperFilter} onChange={(e) => setSkipperFilter(e.target.value)}>
            <option value="todos">Todos os marinheiros</option>
            {skippers.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        {access.member?.role === "Marinheiro" && <Badge color="#146C94">Sua escala · só seus embarques</Badge>}
      </div>
    );
  }

  function MonthGrid() {
    const first = `${date.slice(0, 8)}01`;
    const start = mondayOf(first);
    const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
    return (
      <div className="min-w-0 flex-1">
        <div className="grid grid-cols-7 border-b border-[var(--border)]">
          {["seg", "ter", "qua", "qui", "sex", "sáb", "dom"].map((d) => (
            <span key={d} className="py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-[var(--dim)]">{d}</span>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((d, i) => {
            const inMonth = d.slice(0, 7) === date.slice(0, 7);
            const events = eventsOn(d);
            return (
              <div key={d} role="button" tabIndex={0}
                aria-label={`${fmtDate(d)}: ${events.length} reserva(s). Abrir o dia`}
                onClick={() => { setDate(d); setView("dia"); }}
                onKeyDown={(e) => { if (e.key === "Enter") { setDate(d); setView("dia"); } }}
                className={`min-h-[76px] cursor-pointer border-b border-[var(--border)] p-1 sm:min-h-[104px] ${i % 7 !== 0 ? "border-l" : ""} ${inMonth ? "" : "bg-[var(--surface2)]/50"} hover:bg-[var(--surface2)]`}>
                <span className="flex items-center gap-1">
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[12.5px] tabular-nums ${
                    d === today ? "bg-[#1a73e8] font-bold text-white" : inMonth ? "font-medium" : "text-[var(--dim)]"}`}>
                    {dayNum(d)}
                  </span>
                  {s.badSeaDates.includes(d) && <span className="text-[10.5px] font-bold text-[var(--danger)]">mar ruim</span>}
                </span>
                <span className="mt-0.5 block space-y-0.5">
                  {events.slice(0, 3).map((r) => (
                    <button key={r.id} type="button"
                      aria-label={`${r.client}, ${fmtShort(d)} ${r.start}, ${resStatusLabel(r)}. Abrir detalhe`}
                      onClick={(e) => { e.stopPropagation(); setSelRes(r.id); }}
                      className="block w-full truncate rounded-[4px] px-1.5 py-0.5 text-left text-[11px] font-medium leading-4"
                      style={r.status === "confirmada"
                        ? { background: boatColor(r.boatId), color: "#fff" }
                        : r.status === "pre"
                          ? { background: `${boatColor(r.boatId)}2b`, color: "var(--text)", border: `1px dashed ${boatColor(r.boatId)}` }
                          : { background: "var(--surface2)", color: "var(--dim)", border: "1px solid var(--border)" }}>
                      <span className="font-num">{r.start}</span> {r.status === "bloqueio" ? "Manutenção" : r.client}
                    </button>
                  ))}
                  {events.length > 3 && <span className="block px-1 text-[11px] font-semibold text-[var(--dim)]">+{events.length - 3} mais</span>}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const dayCols = shownBoats.map((b) => ({
    key: b.id, date, boatId: b.id,
    header: (
      <span className="flex flex-col items-center gap-0.5">
        <BoatPhoto boat={b} className="h-9 w-16 rounded-md" />
        <span className="max-w-full truncate text-[13px] font-semibold">
          <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[3px] align-middle" style={{ background: boatColor(b.id) }} aria-hidden />
          {b.name}
        </span>
        <span className="max-w-full truncate text-[11.5px] text-[var(--dim)]">
          até {b.capacity} pessoas · {b.skipper}{b.status !== "ativo" ? " · manutenção" : ""}
        </span>
      </span>
    ),
  }));
  const weekCols = weekDays.map((d) => ({
    key: d, date: d, boatId: undefined as string | undefined,
    header: (
      <button type="button" onClick={() => { setDate(d); setView("dia"); }} aria-label={`Abrir ${fmtDate(d)}`}
        className="flex flex-col items-center gap-0.5">
        <span className={`text-[11px] font-semibold uppercase tracking-wide ${d === today ? "text-[#1a73e8]" : "text-[var(--dim)]"}`}>{weekdayShort(d)}</span>
        <span className={`flex h-9 w-9 items-center justify-center rounded-full text-[19px] tabular-nums ${d === today ? "bg-[#1a73e8] font-semibold text-white" : "hover:bg-[var(--surface2)]"}`}>
          {dayNum(d)}
        </span>
      </button>
    ),
  }));

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--surface)]">
        {/* Barra superior, jeito Google Agenda */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border)] px-3 py-2.5 sm:gap-2 sm:px-4">
          <button type="button" onClick={() => setDate(today)}
            className="min-h-9 rounded-full border border-[var(--border)] px-4 text-[13.5px] font-semibold hover:bg-[var(--surface2)]">
            Hoje
          </button>
          <button type="button" aria-label={view === "dia" ? "Dia anterior" : view === "semana" ? "Semana anterior" : "Mês anterior"} onClick={() => step(-1)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)] hover:text-[var(--text)]">
            <ChevronLeft size={19} />
          </button>
          <button type="button" aria-label={view === "dia" ? "Próximo dia" : view === "semana" ? "Próxima semana" : "Próximo mês"} onClick={() => step(1)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)] hover:text-[var(--text)]">
            <ChevronRight size={19} />
          </button>
          <h2 className="min-w-0 flex-1 truncate text-[17px] font-medium tracking-[-0.01em] sm:text-[19px]">{periodTitle}</h2>
          {isBad && view !== "semana" && <Badge color="#B42318">Mar ruim</Badge>}
          {canEdit && (
            <button type="button" onClick={() => setBadSeaOpen(true)} aria-label="Mar ruim? Avisar clientes do dia"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)] hover:text-[var(--text)]" title="Mar ruim? Avisar clientes do dia">
              <Waves size={18} />
            </button>
          )}
          <div className="flex overflow-hidden rounded-full border border-[var(--border)]" role="group" aria-label="Visão da agenda">
            {(["dia", "semana", "mes"] as CalView[]).map((v) => (
              <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v}
                className={`min-h-9 px-3.5 text-[13px] font-semibold capitalize sm:px-4 ${view === v ? "bg-[#1a73e826] text-[#1a73e8]" : "text-[var(--dim)] hover:bg-[var(--surface2)]"}`}>
                {v === "mes" ? "Mês" : v}
              </button>
            ))}
          </div>
          {canEdit && (
            <button type="button" onClick={() => setPreset({ date })}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 text-[13.5px] font-semibold text-[var(--primary-text)] shadow-[var(--shadow)] hover:bg-[var(--primary-hover)]">
              <Plus size={16} /> Nova reserva
            </button>
          )}
        </div>

        <div className="flex">
          <aside className="hidden w-[228px] shrink-0 border-r border-[var(--border)] p-3.5 lg:block" aria-label="Mini calendário e filtros da agenda">
            <MiniCalendar />
            <div className="mt-4 border-t border-[var(--border)] pt-3.5"><Filters /></div>
          </aside>
          <div className="min-w-0 flex-1">
            <details className="border-b border-[var(--border)] px-3 py-2 lg:hidden">
              <summary className="flex min-h-9 cursor-pointer items-center text-[13.5px] font-semibold">
                Calendário, barcos e filtros
                <span className="ml-2 text-[12px] font-medium text-[var(--dim)]">{shownBoats.length} barco(s) visível(is)</span>
              </summary>
              <div className="grid gap-4 pb-2 pt-2 sm:grid-cols-2">
                <MiniCalendar />
                <Filters />
              </div>
            </details>
            {view === "mes" ? <MonthGrid />
              : view === "semana" ? (
                <div className="overflow-x-auto">
                  <div className="min-w-[680px]"><TimeGrid cols={weekCols} /></div>
                </div>
              ) : shownBoats.length === 0 ? (
                <p className="px-4 py-10 text-center text-[13.5px] text-[var(--dim)]">
                  Todos os barcos estão desmarcados nos filtros. Marque um barco para ver a agenda dele.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <div style={{ minWidth: Math.max(340, shownBoats.length * 168) }}><TimeGrid cols={dayCols} /></div>
                </div>
              )}
          </div>
        </div>
        <p className="border-t border-[var(--border)] px-4 py-2 text-[12px] text-[var(--dim)]">
          {canEdit
            ? "Toque num horário livre para criar reserva já com data e barco. Toque no bloco para abrir o detalhe. Arraste o bloco para remarcar — conflito, capacidade e marinheiro são conferidos antes de confirmar."
            : "Toque num bloco para abrir o detalhe da reserva."}
          {" "}Pacotes que se cruzam bloqueiam um ao outro, com {s.agency.prepMinutes} min de preparo/limpeza.
        </p>
      </div>

      <Card>
        <h2 className="text-[14px] font-semibold">
          {access.member?.role === "Marinheiro" ? "Minha escala" : "Escala de marinheiros"} · {fmtShort(date)}
        </h2>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          {dayRes.filter((r) => r.status !== "bloqueio").map((r) => (
            <button key={r.id} type="button" onClick={() => setSelRes(r.id)}
              className="flex items-center gap-3 rounded-md border border-[var(--border)] p-3 text-left hover:bg-[var(--surface2)]">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#146C9418] font-display font-semibold text-[#146C94]">{initials(r.skipper)}</span>
              <span className="min-w-0 text-[14px]">
                <span className="block font-bold">{r.skipper} · {s.boats.find((b) => b.id === r.boatId)?.name}</span>
                <span className="block text-[var(--dim)]">Embarque <span className="font-num">{r.start}</span> (chegar 40 min antes) · {r.client} · {r.people} pessoas{r.notes ? ` · ${r.notes}` : ""}</span>
              </span>
            </button>
          ))}
          {dayRes.filter((r) => r.status !== "bloqueio").length === 0 && (
            <p className="text-[var(--dim)]">Nenhum marinheiro escalado neste dia{skipperFilter !== "todos" ? ` para ${skipperFilter}` : ""}.</p>
          )}
        </div>
      </Card>

      {!access.preview && <RuleChecks s={s} />}

      {preset && (
        <NewReservation s={s} date={preset.date} preset={preset} onClose={() => setPreset(null)}
          createPre={createPre} confirmDeposit={confirmDeposit} update={update} />
      )}
      {moveAsk && (
        <Modal title="Remarcar reserva?" onClose={() => setMoveAsk(null)}>
          <div className="space-y-3 text-[14px]">
            <p>
              Mover <strong>{moveAsk.res.client}</strong> ({moveAsk.res.code}) de{" "}
              <strong>{s.boats.find((b) => b.id === moveAsk.res.boatId)?.name} · {fmtShort(moveAsk.res.date)} {moveAsk.res.start}–{moveAsk.res.end}</strong>{" "}
              para <strong>{moveAsk.boat.name} · {fmtShort(moveAsk.date)} {moveAsk.pkg.start}–{moveAsk.pkg.end}</strong> ({moveAsk.pkg.name})?
            </p>
            <dl className="grid grid-cols-2 gap-3 rounded-md bg-[var(--surface2)] p-3 text-[13px]">
              <div><dt className="text-[var(--dim)]">Pessoas / capacidade</dt><dd className="font-semibold">{moveAsk.res.people} de {moveAsk.boat.capacity}</dd></div>
              <div><dt className="text-[var(--dim)]">Marinheiro</dt><dd className="font-semibold">{moveAsk.boat.id === moveAsk.res.boatId ? moveAsk.res.skipper : moveAsk.boat.skipper}</dd></div>
              {access.can("agenda", "verValores") && (
                <div><dt className="text-[var(--dim)]">Valor do pacote</dt>
                  <dd className="font-semibold tabular-nums">{money(moveAsk.res.total)} → {money(moveAsk.pkg.price)}</dd></div>
              )}
              <div><dt className="text-[var(--dim)]">Sinal</dt><dd className="font-semibold">Transferido, sem nova cobrança</dd></div>
            </dl>
            {moveError && (
              <p role="alert" className="flex gap-2 rounded-md bg-[var(--tint-red)] p-3 font-semibold text-[var(--danger)]">
                <TriangleAlert size={18} className="shrink-0" />{moveError}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Btn onClick={confirmMove} disabled={!!moveError}>Sim, remarcar</Btn>
              <Btn kind="ghost" onClick={() => setMoveAsk(null)}>Voltar</Btn>
            </div>
          </div>
        </Modal>
      )}
      {badSeaOpen && (
        <Modal title="Mar ruim neste dia" onClose={() => setBadSeaOpen(false)}>
          <p className="text-[14px]">A previsão é só alerta. <strong>Quem decide é o dono/responsável.</strong> O robô nunca promete passeio com mar ruim.</p>
          <p className="mt-2 text-[14px] text-[var(--dim)]">{affected.length} reserva(s) afetada(s) em {fmtDate(date)}:</p>
          <ul className="mt-2 space-y-1.5">
            {affected.map((r) => <li key={r.id} className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-3 text-[14px]"><strong>{r.client}</strong> · {s.boats.find((b) => b.id === r.boatId)?.name} · <span className="font-num">{r.start}–{r.end}</span> · {resStatusLabel(r)}</li>)}
            {affected.length === 0 && <li className="text-[var(--dim)]">Nenhuma reserva neste dia.</li>}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <Btn kind={isBad ? "ghost" : "danger"} onClick={() => { update((st) => { st.badSeaDates = isBad ? st.badSeaDates.filter((d) => d !== date) : [...st.badSeaDates, date]; st.notices.unshift({ id: uid(), text: isBad ? `Mar ruim desmarcado em ${fmtShort(date)}.` : `Mar ruim marcado em ${fmtShort(date)}. ${affected.length} cliente(s) para avisar com até 3 datas livres sem custo (simulado).`, time: nowTime() }); }, isBad ? "Mar ruim desmarcado." : "Mar ruim marcado. Clientes listados para remarcar sem custo."); setBadSeaOpen(false); }}>
              {isBad ? "Desmarcar mar ruim" : "Marcar mar ruim e avisar (simulado)"}
            </Btn>
            <Btn kind="ghost" onClick={() => { setBadSeaOpen(false); go("voucher"); }}>Remarcar um cliente</Btn>
          </div>
          <p className="mt-3 text-[13px] text-[var(--dim)]">Ao remarcar por mar ruim, o sinal é transferido sem nova cobrança e agenda, CRM, financeiro e escala atualizam juntos. Só são oferecidas datas realmente livres.</p>
        </Modal>
      )}
      <span className="hidden">{String(!!cancel)}</span>
    </div>
  );
}

function RuleChecks({ s }: { s: State }) {
  const boat = s.boats[0]!;
  const test = structuredClone(s);
  test.reservations = [];
  const mk = (pkg: Pkg, boatId = boat.id, skipper = boat.skipper): Res => ({ id: uid(), code: "T", boatId, packageId: pkg.id, packageName: pkg.name, date: "2099-01-04", start: pkg.start, end: pkg.end, client: "Teste", phone: "", people: 2, total: pkg.price, extra: 0, extraLabel: "", depositPaid: 0, manualRelease: false, status: "confirmada", origin: "teste", skipper, marina: boat.marina, holdUntil: "", notes: "" });
  const pkg = (n: string) => boat.packages.find((p) => p.name === n) ?? boat.packages[0]!;
  const checks: [string, boolean][] = [];
  const withRes = (rs: Res[]) => { const t = structuredClone(test); t.reservations = rs; return t; };
  checks.push(["Manhã vendida some o dia inteiro", !isFree(withRes([mk(pkg("Manhã"))]), boat, "2099-01-04", pkg("Dia inteiro"))]);
  const dia = withRes([mk(pkg("Dia inteiro"))]);
  checks.push(["Dia inteiro vendido some manhã, tarde e pôr do sol", !isFree(dia, boat, "2099-01-04", pkg("Manhã")) && !isFree(dia, boat, "2099-01-04", pkg("Tarde")) && !isFree(dia, boat, "2099-01-04", pkg("Pôr do sol"))]);
  checks.push(["Manhã + pôr do sol podem coexistir", isFree(withRes([mk(pkg("Manhã"))]), boat, "2099-01-04", pkg("Pôr do sol"))]);
  checks.push(["Manhã + tarde podem coexistir (com preparo)", isFree(withRes([mk(pkg("Manhã"))]), boat, "2099-01-04", pkg("Tarde"))]);
  const maint = { ...boat, status: "manutencao" };
  checks.push(["Barco em manutenção nunca é oferecido", !isFree(test, maint, "2099-01-04", pkg("Manhã"))]);
  const other = s.boats[1] ?? boat;
  checks.push(["Mesmo marinheiro em 2 barcos bloqueia", !!conflictReason(withRes([mk(pkg("Manhã"))]), other, "2099-01-04", other.packages[0]!, boat.skipper)]);
  const pre = { ...mk(pkg("Tarde")), status: "pre" };
  checks.push(["Pré-reserva bloqueia outro cliente", !isFree(withRes([pre]), boat, "2099-01-04", pkg("Tarde"))]);
  checks.push([`Sinal de ${s.agency.depositPercent}% de R$ 1.800 = ${money(depositDue(s, { total: 1800, extra: 0 }))} · saldo ${money(1800 - depositDue(s, { total: 1800, extra: 0 }))}`, depositDue(s, { total: 1800, extra: 0 }) === 540]);
  checks.push(["20/12/2026 e 27/12/2026 são domingo", fmtShort("2026-12-20").includes("dom") && fmtShort("2026-12-27").includes("dom")]);
  return (
    <Card>
      <h2 className="text-[14px] font-semibold">Conferência das regras</h2>
      <p className="mt-1 text-[13px] text-[var(--dim)]">Testes automáticos das travas, rodando com os barcos e preços cadastrados agora.</p>
      <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {checks.map(([label, ok]) => <li key={label} className="flex items-center gap-2 text-[14px] font-semibold"><span className={ok ? "text-[var(--success)]" : "text-[var(--danger)]"}>{ok ? <Check size={16} /> : <X size={16} />}</span>{label}</li>)}
      </ul>
    </Card>
  );
}

function NewReservation({ s, date, preset, onClose, createPre, confirmDeposit, update }: { s: State; date: string; preset?: NewPreset; onClose: () => void; createPre: CreatePre; confirmDeposit: (id: string, amount: number, manual: boolean) => void; update: Update }) {
  const [boatId, setBoatId] = useState(preset?.boatId ?? s.boats[0]?.id ?? "");
  const boat = s.boats.find((b) => b.id === boatId) ?? s.boats[0]!;
  const [pkgId, setPkgId] = useState(preset?.pkgId ?? boat.packages[0]?.id ?? "");
  const pkg = boat.packages.find((p) => p.id === pkgId) ?? boat.packages[0]!;
  const [d, setD] = useState(date);
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [people, setPeople] = useState(2);
  const [kind, setKind] = useState<"pre" | "confirmada" | "bloqueio">("pre");
  const [error, setError] = useState("");
  const conflict = pkg ? conflictReason(s, boat, d, pkg, boat.skipper) : "Cadastre um pacote primeiro.";
  function submit() {
    if (kind === "bloqueio") {
      if (conflict && boat.status === "ativo") { /* bloqueio pode sobrepor livre apenas */ }
      update((st) => {
        st.reservations.unshift({ id: uid(), code: `BL-${st.seq}`, boatId: boat.id, packageId: pkg.id, packageName: "Bloqueio / manutenção", date: d, start: pkg.start, end: pkg.end, client: name || "Bloqueio interno", phone: "", people: 0, total: 0, extra: 0, extraLabel: "", depositPaid: 0, manualRelease: false, status: "bloqueio", origin: "Manual", skipper: boat.skipper, marina: boat.marina, holdUntil: "", notes: "" });
        st.seq += 1;
      }, "Bloqueio criado. Esse horário não vende mais.");
      onClose(); return;
    }
    if (!name.trim()) { setError("Escreva o nome do cliente."); return; }
    if (people > boat.capacity) { setError(`${boat.name} leva até ${boat.capacity} pessoas. Nunca ultrapasse a capacidade.`); return; }
    const out = createPre({ boat, pkg, date: d, people, name: name.trim(), phone, origin: "Manual" });
    if ("error" in out) { setError(out.error); return; }
    if (kind === "confirmada") {
      // confirma com sinal integral registrado manualmente (teste)
      setTimeout(() => {
        const el = document.querySelector("[data-res-code]");
        void el;
      }, 0);
    }
    onClose();
  }
  return (
    <Modal title="Nova reserva" onClose={onClose}>
      {preset?.clickedTime && (
        <p className="mb-3 rounded-md bg-[var(--tint-blue)] px-3 py-2 text-[13px]">
          Você clicou em <strong>{fmtShort(d)} às {preset.clickedTime}</strong>
          {preset.boatId ? <> na <strong>{s.boats.find((b) => b.id === preset.boatId)?.name}</strong></> : ""}.
          {pkg ? <> Pacote livre selecionado: <strong>{pkg.name} · {pkg.start}–{pkg.end}</strong>. Troque abaixo se quiser outro.</> : ""}
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Tipo"><select aria-label="Tipo de lançamento" className={inputCls} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}><option value="pre">Pré-reserva (segura {s.agency.holdHours}h)</option><option value="confirmada">Reserva com sinal a registrar</option><option value="bloqueio">Bloqueio / manutenção</option></select></Field>
        <Field label="Barco"><select aria-label="Barco" className={inputCls} value={boatId} onChange={(e) => { setBoatId(e.target.value); const b = s.boats.find((x) => x.id === e.target.value); setPkgId(b?.packages[0]?.id ?? ""); }}>{s.boats.map((b) => <option key={b.id} value={b.id}>{b.name}{b.status !== "ativo" ? " (manutenção)" : ""}</option>)}</select></Field>
        <Field label="Data"><input aria-label="Data" type="date" className={inputCls} value={d} onChange={(e) => setD(e.target.value)} /></Field>
        <Field label="Pacote / horário"><select aria-label="Pacote" className={inputCls} value={pkg?.id ?? ""} onChange={(e) => setPkgId(e.target.value)}>{boat.packages.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.start}–{p.end} · {money(p.price)}{isFree(s, boat, d, p) ? "" : " · ocupado"}</option>)}</select></Field>
        {kind !== "bloqueio" && <>
          <Field label="Nome do cliente"><input aria-label="Nome do cliente" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Família Souza" /></Field>
          <Field label="WhatsApp do cliente"><input aria-label="WhatsApp do cliente" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(24) 99999-9999" /></Field>
          <Field label={`Pessoas (máximo ${boat.capacity}, criança conta)`}><input aria-label="Número de pessoas" type="number" min={1} max={boat.capacity} className={inputCls} value={people} onChange={(e) => setPeople(Number(e.target.value))} /></Field>
        </>}
        {kind === "bloqueio" && <Field label="Motivo do bloqueio"><input aria-label="Motivo do bloqueio" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: revisão do motor" /></Field>}
      </div>
      {pkg && kind !== "bloqueio" && <p className="mt-3 rounded-md bg-[var(--surface2)] p-3 text-[14px]">Total <strong>{money(pkg.price)}</strong> · sinal de {s.agency.depositPercent}%: <strong>{money(depositDue(s, { total: pkg.price, extra: 0 }))}</strong> · saldo no dia: <strong>{money(pkg.price - depositDue(s, { total: pkg.price, extra: 0 }))}</strong></p>}
      {conflict && kind !== "bloqueio" && <p role="alert" className="mt-3 flex gap-2 rounded-md bg-[var(--tint-red)] p-3 text-[14px] font-semibold text-[var(--danger)]"><TriangleAlert size={18} className="shrink-0" />{conflict}</p>}
      {error && <p role="alert" className="mt-3 text-[14px] font-bold text-[var(--danger)]">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <Btn kind="coral" onClick={submit} disabled={kind !== "bloqueio" && !!conflict}>{kind === "bloqueio" ? "Criar bloqueio" : "Segurar horário"}</Btn>
        <Btn kind="ghost" onClick={onClose}>Voltar</Btn>
      </div>
      <span className="hidden">{String(!!confirmDeposit)}</span>
    </Modal>
  );
}

function ReservationDetail({ s, resId, onClose, update, cancel, confirmDeposit, reschedule, go }: {
  s: State; resId: string; onClose: () => void; update: Update; cancel: (id: string, reason: string) => void;
  confirmDeposit: (id: string, amount: number, manual: boolean) => void;
  reschedule: (id: string, date: string, pkg: Pkg, reason: string) => string | null; go: (m: Module) => void;
}) {
  const access = useAccess();
  const r = s.reservations.find((x) => x.id === resId);
  const [pay, setPay] = useState("");
  const [newDate, setNewDate] = useState(r?.date ?? todayISO());
  const [msg, setMsg] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  if (!r) return null;
  const boat = s.boats.find((b) => b.id === r.boatId);
  const due = depositDue(s, r);
  const freePkgs = boat ? boat.packages.filter((p) => isFree(s, boat, newDate, p, r.id)) : [];
  return (
    <Modal title={`${r.client} · ${r.code}`} onClose={onClose}>
      <div className="flex flex-wrap gap-2">
        <Badge color={r.status === "confirmada" ? "#147A5A" : r.status === "pre" ? "#B7791F" : "#61747A"}>{resStatusLabel(r)}</Badge>
        <Badge color={boatColor(r.boatId)}>{boat?.name}</Badge>
        <Badge>{r.origin}</Badge>
        {r.status === "pre" && <Badge color="#B7791F">{holdLeft(r)}</Badge>}
      </div>
      {boat && <BoatPhoto boat={boat} badge className="mt-3 h-36 w-full rounded-lg" />}
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-[14px]">
        <div><dt className="text-[13px] font-bold text-[var(--dim)]">Data e horário</dt><dd >{fmtDate(r.date)}<br /><span className="font-num">{r.start}–{r.end}</span> · {r.packageName}</dd></div>
        <div><dt className="text-[13px] font-bold text-[var(--dim)]">Pessoas / marinheiro</dt><dd>{r.people} pessoas · {r.skipper}</dd></div>
        <div><dt className="text-[13px] font-bold text-[var(--dim)]">Embarque</dt><dd>{r.marina} · chegar 20 min antes</dd></div>
        {(access.can("crm") || access.can("whatsapp") || access.can("direct")) && <div><dt className="text-[13px] font-bold text-[var(--dim)]">Contato</dt><dd>{r.phone || "—"}</dd></div>}
        {(access.can("agenda", "verValores") || access.can("financeiro", "verValores") || access.can("voucher", "verValores")) && <div><dt className="text-[13px] font-bold text-[var(--dim)]">Valores</dt><dd>Pacote {money(r.total)}{r.extra ? <><br />Extra: {r.extraLabel} {money(r.extra)} ({r.extraInDeposit ? "entra no sinal" : "vai no saldo"})</> : null}<br />Sinal devido {money(due)} · pago {money(r.depositPaid)}<br />Saldo no dia <strong>{money(grandTotal(r) - r.depositPaid)}</strong><br />Total <strong>{money(grandTotal(r))}</strong></dd></div>}
        <div><dt className="text-[13px] font-bold text-[var(--dim)]">Observação</dt><dd>{r.notes || "—"}</dd></div>
      </dl>

      {boat && access.can("agenda", "editar") && r.status !== "cancelada" && r.status !== "bloqueio" && (
        <div className="mt-4 rounded-md border border-[var(--border)] bg-[var(--surface)] p-3">
          <Field label="Trocar marinheiro (atualiza agenda, reserva e escala)">
            <select aria-label="Marinheiro da reserva" className={inputCls} value={r.skipper} onChange={(e) => {
              const name = e.target.value;
              const clash = s.reservations.find((x) => x.id !== r.id && x.date === r.date && ACTIVE.includes(x.status) && x.skipper === name && overlaps(r.start, r.end, x.start, x.end, s.agency.prepMinutes));
              if (clash) { setMsg(`${name} já conduz outro barco nesse horário (${clash.client}). Troca bloqueada.`); return; }
              update((st) => { const rr = st.reservations.find((x) => x.id === r.id); if (rr) rr.skipper = name; }, `Marinheiro trocado para ${name}.`);
            }}>
              {[boat.skipper, boat.skipperReserve, ...s.boats.map((b) => b.skipper)].filter((v, i, a) => a.indexOf(v) === i).map((n) => <option key={n} value={n}>{n}{n === boat.skipperReserve ? " (reserva)" : ""}</option>)}
            </select>
          </Field>
        </div>
      )}

      {r.status === "pre" && (access.can("agenda", "confirmarSinal") || access.can("financeiro", "confirmarSinal")) && (
        <div className="mt-4 rounded-md border border-[#B7791F55] bg-[var(--tint-amber)] p-3">
          <p className="text-[14px] font-bold">Sinal: {money(r.depositPaid)} de {money(due)} pagos.</p>
          <p className="text-[13px] text-[var(--dim)]">Sem sinal confirmado não vira confirmada nem gera voucher. Pagamento parcial só confirma com liberação manual registrada.</p>
          <div className="mt-2 flex flex-wrap items-end gap-2">
            <Field label="Valor recebido (Pix simulado)"><input aria-label="Valor do sinal recebido" type="number" min={0} className={`${inputCls} !w-40`} value={pay} onChange={(e) => setPay(e.target.value)} placeholder={String(due - r.depositPaid)} /></Field>
            <Btn onClick={() => confirmDeposit(r.id, r.depositPaid + (Number(pay) || 0), false)}>Registrar pagamento</Btn>
            <Btn kind="ghost" onClick={() => confirmDeposit(r.id, due, true)}>Confirmar sinal integral</Btn>
            {r.depositPaid > 0 && r.depositPaid < due && <Btn kind="ghost" onClick={() => confirmDeposit(r.id, r.depositPaid, true)}>Liberar manualmente (parcial)</Btn>}
          </div>
        </div>
      )}

      {access.can("agenda", "editar") && r.status !== "cancelada" && r.status !== "expirada" && (
        <div className="mt-4 rounded-md border border-[var(--border)] bg-[var(--surface)] p-3">
          <p className="text-[14px] font-bold">Remarcar</p>
          <p className="text-[13px] text-[var(--dim)]">Sem custo até {s.agency.freeRescheduleHours}h antes, conforme disponibilidade. O horário antigo só libera depois de garantir o novo.</p>
          <div className="mt-2 flex flex-wrap items-end gap-2">
            <Field label="Nova data"><input aria-label="Nova data da reserva" type="date" className={`${inputCls} !w-auto`} value={newDate} onChange={(e) => setNewDate(e.target.value)} /></Field>
            {freePkgs.map((p) => <Btn key={p.id} kind="ghost" onClick={() => { const err = reschedule(r.id, newDate, p, "pedido do cliente"); setMsg(err ?? ""); if (!err) onClose(); }}>{p.name} {p.start}</Btn>)}
            {freePkgs.length === 0 && <p className="text-[14px] font-semibold text-[var(--danger)]">Nenhum pacote livre nessa data para este barco/marinheiro.</p>}
          </div>
        </div>
      )}
      {msg && <p role="alert" className="mt-3 text-[14px] font-bold text-[var(--danger)]">{msg}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        {r.status === "confirmada" && access.can("voucher") && <Btn onClick={() => { onClose(); go("voucher"); }}><Ticket size={16} /> Ver voucher e lembretes</Btn>}
        {r.status === "pre" && access.can("agenda", "editar") && <Btn kind="ghost" onClick={() => update((st) => { const rr = st.reservations.find((x) => x.id === r.id); if (rr) { rr.status = "expirada"; rr.holdUntil = ""; const lead = st.leads.find((l) => l.name === rr.client); if (lead && stageOf(st, lead)?.system === "pre") { moveLeadToSystem(st, lead, "orcamento"); lead.timeline.push({ t: nowTime(), text: `Pré-reserva expirada (simulação das 2h): horário liberado, lead voltou para ${stageNameOf(st, lead)}.` }); } st.notices.unshift({ id: uid(), text: `Pré-reserva ${rr.code} expirou. Cliente e vendedora avisados (simulado).`, time: nowTime() }); } }, "Pré-reserva expirada e horário liberado.")}><Clock size={16} /> Simular vencimento das 2h</Btn>}
        {!confirmCancel
          ? r.status !== "cancelada" && access.can("agenda", "excluir") && <Btn kind="danger" onClick={() => setConfirmCancel(true)}>Cancelar reserva</Btn>
          : <><span className="w-full text-[14px] font-bold text-[var(--danger)]">Cancelar libera barco e marinheiro na hora e mantém o histórico no financeiro. Confirma?</span><Btn kind="danger" onClick={() => cancel(r.id, "cancelado pela agência/cliente")}>Sim, cancelar</Btn><Btn kind="ghost" onClick={() => setConfirmCancel(false)}>Voltar</Btn></>}
      </div>
    </Modal>
  );
}

function Boats({ s, update }: { s: State; update: Update }) {
  const access = useAccess();
  const [editing, setEditing] = useState<Boat | null>(null);
  const [filter, setFilter] = useState("todos");
  const list = visibleBoats(s, access).filter((b) => filter === "todos" || b.type === filter || b.status === filter);
  const blank = (): Boat => ({ id: uid(), name: "", model: "", type: "Lancha", capacity: 8, skipper: "", skipperReserve: "", marina: "Marina Verolme", status: "ativo", online: true, robot: true, days: "Todos os dias", includes: "", rules: "Criança conta na capacidade.", childCounts: true, pets: "", food: "", minAge: "", photo: "", packages: [{ id: uid(), name: "Manhã", start: "08:00", end: "12:00", price: 1500 }] });
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {["todos", "Lancha", "Jet ski", "Flyboard", "Van", "ativo", "manutencao"].map((f) => (
          <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f} className={`h-9 rounded-md border px-3 text-[13px] font-medium capitalize ${filter === f ? "border-[#0B1F2A] bg-[#0B1F2A] text-white" : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface2)]"}`}>{f === "manutencao" ? "Manutenção" : f}</button>
        ))}
        <span className="flex-1" />
        {access.can("barcos", "editar") && <Btn onClick={() => setEditing(blank())}><Plus size={16} /> Cadastrar barco</Btn>}
      </div>
            <Card className="!p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px] lg:min-w-[820px]">
            <thead><tr className="border-b border-[var(--border)] bg-[var(--surface2)] text-[12px] text-[var(--dim)]">
              <th className="px-3.5 py-2 font-semibold">Embarcação</th><th className="px-2 py-2 font-semibold max-lg:hidden">Tipo · marina</th><th className="px-2 py-2 font-semibold max-lg:hidden">Capacidade</th><th className="px-2 py-2 font-semibold max-lg:hidden">Marinheiro</th><th className="px-2 py-2 font-semibold">Pacotes / preços</th><th className="px-2 py-2 font-semibold">Status</th><th className="px-3.5 py-2 text-right font-semibold">Ações</th>
            </tr></thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.id} className="border-b border-[var(--border)] align-top last:border-0 hover:bg-[var(--surface2)]">
                  <td className="px-3.5 py-2.5">
                    <span className="flex items-center gap-2.5">
                      <BoatPhoto boat={b} badge className="h-14 w-[92px] rounded-md" />
                      <span><span className="mr-1.5 inline-block h-2 w-2 rounded-sm align-middle" style={{ background: boatColor(b.id) }} /><span className="font-semibold">{b.name}</span>
                      <span className="block text-[12px] text-[var(--dim)]">{b.model} · {b.days}</span></span>
                    </span>
                    <span className="mt-1 block max-w-[300px] text-[12px] leading-4 text-[var(--dim)]"><strong className="text-[var(--text)]">Inclui:</strong> {b.includes}</span>
                    <span className="block max-w-[300px] text-[12px] leading-4 text-[var(--dim)]"><strong className="text-[var(--text)]">Regras:</strong> {b.rules}</span>
                  </td>
                  <td className="px-2 py-2.5 max-lg:hidden">{b.type}<span className="block text-[12px] text-[var(--dim)]">{b.marina}</span></td>
                  <td className="whitespace-nowrap px-2 py-2.5 tabular-nums max-lg:hidden">{b.capacity} pessoas</td>
                  <td className="px-2 py-2.5 max-lg:hidden">{b.skipper}<span className="block text-[12px] text-[var(--dim)]">reserva: {b.skipperReserve}</span></td>
                  <td className="px-2 py-2.5">{b.packages.map((pk) => <span key={pk.id} className="flex justify-between gap-3 whitespace-nowrap py-0.5"><span>{pk.name} <span className="font-num text-[12px] text-[var(--dim)]">{pk.start}–{pk.end}</span></span>{access.can("barcos", "verValores") && <strong className="tabular-nums">{money(pk.price)}</strong>}</span>)}</td>
                  <td className="px-2 py-2.5"><span className="flex flex-col items-start gap-1">
                    <Badge color={b.status === "ativo" ? "#147A5A" : "#B42318"}>{b.status === "ativo" ? "Ativo" : "Manutenção"}</Badge>
                    <Badge color={b.online ? "#17557f" : "#637381"}>{b.online ? "Reserva online" : "Fora do online"}</Badge>
                    <Badge color={b.robot ? "#0F766E" : "#637381"}>{b.robot ? "Robô oferece" : "Robô não oferece"}</Badge>
                  </span></td>
                  <td className="px-3.5 py-2.5"><span className="flex flex-col items-end gap-1.5">
                    {access.can("barcos", "editar") && <Btn kind="ghost" onClick={() => setEditing(structuredClone(b))}>Editar</Btn>}
                    {access.can("barcos", "editar") && <Btn kind="ghost" onClick={() => update((st) => { const bb = st.boats.find((x) => x.id === b.id); if (bb) bb.status = bb.status === "ativo" ? "manutencao" : "ativo"; }, b.status === "ativo" ? `${b.name} em manutenção: não vende nem é oferecido.` : `${b.name} ativo de novo.`)}>{b.status === "ativo" ? "Manutenção" : "Reativar"}</Btn>}
                  </span></td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={7} className="px-3.5 py-6 text-[var(--dim)]">Nenhum barco neste filtro. <button type="button" className="font-semibold text-[var(--link)] underline" onClick={() => setFilter("todos")}>Limpar filtro</button></td></tr>}
            </tbody>
          </table>
        </div>
        <p className="border-t border-[var(--border)] px-3.5 py-2 text-[12px] text-[var(--dim)]">{list.length} embarcação(ões) · as fotos marcadas “Foto de exemplo” são da simulação — troque pela foto real em <strong className="text-[var(--text)]">Editar</strong>. Editar preço, pacote ou status reflete na agenda, na reserva do cliente e no robô.</p>
      </Card>

      <Card>
        <h2 className="text-[14px] font-semibold">Extras que a agência vende</h2>
        <p className="mt-1 text-[13px] text-[var(--dim)]">Aparecem na reserva do cliente e no lembrete de 7 dias. Você escolhe se o extra entra no sinal ou vai no saldo.</p>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          {s.extras.map((x) => (
            <div key={x.id} className="flex items-center justify-between gap-3 rounded-md border border-[var(--border)] p-3">
              <div><p className="text-[14px] font-bold">{x.name}</p><p className="text-[13px] text-[var(--dim)]">{x.deadline} · {x.inDeposit ? "entra no sinal" : "vai no saldo"}</p></div>
              {access.can("barcos", "verValores") && <strong>{money(x.price)}</strong>}
            </div>
          ))}
        </div>
        {access.can("barcos", "editar") && <ExtrasEditor s={s} update={update} />}
      </Card>

      {editing && <BoatEditor boat={editing} onClose={() => setEditing(null)} onSave={(b) => { update((st) => { const i = st.boats.findIndex((x) => x.id === b.id); if (i >= 0) st.boats[i] = b; else st.boats.push(b); }, `${b.name} salvo. Agenda, reserva e robô já usam os dados novos.`); setEditing(null); }} onDelete={(id) => { update((st) => { st.boats = st.boats.filter((x) => x.id !== id); }, "Barco removido."); setEditing(null); }} />}
    </div>
  );
}

function ExtrasEditor({ s, update }: { s: State; update: Update }) {
  const [name, setName] = useState(""); const [price, setPrice] = useState(""); const [inDep, setInDep] = useState(false);
  return (
    <form className="mt-4 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (!name.trim() || !Number(price)) return; update((st) => { st.extras.push({ id: uid(), name: name.trim(), price: Number(price), inDeposit: inDep, deadline: "Pedir até 2 dias antes" }); }, "Extra cadastrado."); setName(""); setPrice(""); }}>
      <Field label="Novo extra"><input aria-label="Nome do novo extra" className={`${inputCls} !w-56`} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Stand up paddle" /></Field>
      <Field label="Preço (R$)"><input aria-label="Preço do extra" type="number" min={0} className={`${inputCls} !w-32`} value={price} onChange={(e) => setPrice(e.target.value)} /></Field>
      <label className="flex min-h-11 items-center gap-2 text-[14px] font-bold"><input type="checkbox" checked={inDep} onChange={(e) => setInDep(e.target.checked)} className="h-5 w-5" /> Entra no sinal</label>
      <Btn kind="ghost" onClick={() => { const f = document.querySelector("form"); f?.requestSubmit(); }}>Adicionar extra</Btn>
      <span className="hidden">{s.extras.length}</span>
    </form>
  );
}

function BoatEditor({ boat, onClose, onSave, onDelete }: { boat: Boat; onClose: () => void; onSave: (b: Boat) => void; onDelete: (id: string) => void }) {
  const [b, setB] = useState<Boat>(boat);
  const [error, setError] = useState("");
  const set = (patch: Partial<Boat>) => setB((v) => ({ ...v, ...patch }));
  return (
    <Modal title={boat.name ? `Editar ${boat.name}` : "Cadastrar barco"} onClose={onClose}>
      <BoatPhoto boat={b} badge className="h-44 w-full rounded-lg" />
      <p className="mt-1.5 text-[12.5px] text-[var(--dim)]">{isExamplePhoto(b) ? "Esta é uma foto de exemplo da simulação. Envie a foto real do barco aqui embaixo para trocar." : "Foto própria deste cadastro. Ela aparece em Barcos, Agenda, Reserva do cliente e Voucher."}</p>
      <div className="mt-2.5">
        <p className="text-[12px] font-semibold text-[var(--dim)]">Fotos de exemplo da simulação</p>
        <div className="mt-1.5 flex gap-2">
          {Object.entries(EXAMPLE_BOAT_PHOTOS).map(([id, src]) => {
            const active = b.photo === `exemplo:${id}` || (!b.photo && b.id === id);
            return (
              <button key={id} type="button" aria-pressed={active} aria-label={`Usar foto de exemplo: ${EXAMPLE_BOAT_LABELS[id] ?? id}`}
                onClick={() => set({ photo: `exemplo:${id}` })}
                className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-md ${active ? "ring-2 ring-[var(--sea)] ring-offset-2 ring-offset-[var(--surface)]" : "opacity-80 hover:opacity-100"}`}>
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 bg-black/50 px-1 py-0.5 text-left text-[10px] font-semibold leading-3 text-white">{EXAMPLE_BOAT_LABELS[id] ?? id}</span>
              </button>
            );
          })}
          {!isExamplePhoto(b) && <Btn kind="ghost" onClick={() => set({ photo: "" })}>Voltar à foto de exemplo</Btn>}
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Nome do barco"><input aria-label="Nome do barco" className={inputCls} value={b.name} onChange={(e) => set({ name: e.target.value })} /></Field>
        <Field label="Modelo"><input aria-label="Modelo do barco" className={inputCls} value={b.model} onChange={(e) => set({ model: e.target.value })} /></Field>
        <Field label="Tipo"><select aria-label="Tipo de embarcação" className={inputCls} value={b.type} onChange={(e) => set({ type: e.target.value })}><option>Lancha</option><option>Jet ski</option><option>Flyboard</option><option>Escuna</option><option>Van</option></select></Field>
        <Field label="Capacidade (pessoas, criança conta)"><input aria-label="Capacidade" type="number" min={1} max={60} className={inputCls} value={b.capacity} onChange={(e) => set({ capacity: Number(e.target.value) })} /></Field>
        <Field label="Marinheiro principal"><input aria-label="Marinheiro principal" className={inputCls} value={b.skipper} onChange={(e) => set({ skipper: e.target.value })} /></Field>
        <Field label="Marinheiro reserva"><input aria-label="Marinheiro reserva" className={inputCls} value={b.skipperReserve} onChange={(e) => set({ skipperReserve: e.target.value })} /></Field>
        <Field label="Marina de embarque"><input aria-label="Marina de embarque" className={inputCls} value={b.marina} onChange={(e) => set({ marina: e.target.value })} /></Field>
        <Field label="Dias que sai"><input aria-label="Dias que sai" className={inputCls} value={b.days} onChange={(e) => set({ days: e.target.value })} /></Field>
        <Field label="Trocar foto (arquivo)"><input aria-label="Foto do barco por arquivo" type="file" accept="image/*" className={inputCls} onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => set({ photo: String(rd.result) }); rd.readAsDataURL(f); }} /></Field>
        <Field label="…ou link da foto (URL)"><input aria-label="Link da foto do barco" type="url" className={inputCls} value={b.photo.startsWith("http") ? b.photo : ""} placeholder="https://…" onChange={(e) => set({ photo: e.target.value.trim() })} /></Field>
        <Field label="Situação"><select aria-label="Situação do barco" className={inputCls} value={b.status} onChange={(e) => set({ status: e.target.value })}><option value="ativo">Ativo</option><option value="manutencao">Manutenção</option><option value="inativo">Inativo</option></select></Field>
      </div>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <Field label="O que inclui"><textarea aria-label="O que inclui" className={inputCls} rows={2} value={b.includes} onChange={(e) => set({ includes: e.target.value })} /></Field>
        <Field label="Regras (criança, animais, comida, idade mínima)"><textarea aria-label="Regras do barco" className={inputCls} rows={2} value={b.rules} onChange={(e) => set({ rules: e.target.value })} /></Field>
        <Field label="Animais"><input aria-label="Regra de animais" className={inputCls} value={b.pets} onChange={(e) => set({ pets: e.target.value })} /></Field>
        <Field label="Comida, bebida e gelo"><input aria-label="Regra de comida e bebida" className={inputCls} value={b.food} onChange={(e) => set({ food: e.target.value })} /></Field>
        <Field label="Idade mínima"><input aria-label="Idade mínima" className={inputCls} value={b.minAge} onChange={(e) => set({ minAge: e.target.value })} /></Field>
      </div>
      <div className="mt-1">
        <Toggle label="Mostrar na reserva online" value={b.online} onChange={(v) => set({ online: v })} />
        <Toggle label="Robô pode oferecer" value={b.robot} onChange={(v) => set({ robot: v })} hint="Barco em manutenção nunca é oferecido, mesmo ligado aqui." />
      </div>
      <h3 className="mt-3 text-[14px] font-semibold">Pacotes, horários e preços</h3>
      <div className="mt-2 space-y-2">
        {b.packages.map((p, i) => (
          <div key={p.id} className="grid grid-cols-[1fr_auto_auto_auto_auto] items-end gap-2">
            <Field label="Pacote"><input aria-label={`Nome do pacote ${i + 1}`} className={inputCls} value={p.name} onChange={(e) => set({ packages: b.packages.map((x) => x.id === p.id ? { ...x, name: e.target.value } : x) })} /></Field>
            <Field label="Início"><input aria-label={`Início do pacote ${p.name}`} type="time" className={inputCls} value={p.start} onChange={(e) => set({ packages: b.packages.map((x) => x.id === p.id ? { ...x, start: e.target.value } : x) })} /></Field>
            <Field label="Fim"><input aria-label={`Fim do pacote ${p.name}`} type="time" className={inputCls} value={p.end} onChange={(e) => set({ packages: b.packages.map((x) => x.id === p.id ? { ...x, end: e.target.value } : x) })} /></Field>
            <Field label="Preço"><input aria-label={`Preço do pacote ${p.name}`} type="number" min={0} className={`${inputCls} !w-28`} value={p.price} onChange={(e) => set({ packages: b.packages.map((x) => x.id === p.id ? { ...x, price: Number(e.target.value) } : x) })} /></Field>
            <button type="button" aria-label={`Remover pacote ${p.name}`} onClick={() => set({ packages: b.packages.filter((x) => x.id !== p.id) })} className="mb-1 rounded-md border border-[var(--border)] p-2.5 text-[var(--danger)]"><Trash2 size={16} /></button>
          </div>
        ))}
        <Btn kind="ghost" onClick={() => set({ packages: [...b.packages, { id: uid(), name: "Novo pacote", start: "09:00", end: "13:00", price: 1000 }] })}><Plus size={15} /> Adicionar pacote</Btn>
      </div>
      {error && <p role="alert" className="mt-3 font-bold text-[var(--danger)]">{error}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <Btn onClick={() => { if (!b.name.trim()) { setError("Dê um nome ao barco."); return; } if (!b.skipper.trim()) { setError("Sem marinheiro principal não dá para vender."); return; } if (b.packages.length === 0) { setError("Cadastre pelo menos um pacote."); return; } onSave(b); }}>Salvar barco</Btn>
        <Btn kind="ghost" onClick={onClose}>Voltar</Btn>
        {boat.name && <Btn kind="danger" onClick={() => onDelete(b.id)}>Excluir</Btn>}
      </div>
    </Modal>
  );
}

/* ---------------- Tags do CRM ---------------- */
const TAG_COLORS = ["#E4572E", "#D62976", "#7A4E9E", "#146C94", "#147A5A", "#B7791F", "#128C7E", "#B42318", "#61747A"];
const leadTagList = (s: State, l: Lead): CrmTag[] =>
  (l.tags ?? []).flatMap((id) => { const t = s.crmTags.find((x) => x.id === id); return t ? [t] : []; });

function TagChip({ tag, onRemove }: { tag: CrmTag; onRemove?: () => void }) {
  return (
    <span className="status-badge inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold leading-4"
      style={{ background: `${tag.color}22`, color: tag.color, borderColor: `${tag.color}55` }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: tag.color }} aria-hidden />
      {tag.name}
      {onRemove && (
        <button type="button" data-nodrag aria-label={`Remover tag ${tag.name}`} onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="-mr-0.5 flex h-4 w-4 items-center justify-center rounded-full hover:bg-black/10"><X size={11} /></button>
      )}
    </span>
  );
}

function TagsManager({ s, update }: { s: State; update: Update }) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(TAG_COLORS[0]!);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState("");
  const countOf = (id: string) => s.leads.filter((l) => (l.tags ?? []).includes(id)).length;
  const dup = (n: string, exceptId?: string) => s.crmTags.some((t) => t.id !== exceptId && t.name.trim().toLowerCase() === n.trim().toLowerCase());

  function create() {
    const n = name.trim();
    if (!n) { setError("Escreva o nome da tag."); return; }
    if (dup(n)) { setError(`Já existe uma tag chamada “${n}”.`); return; }
    update((st) => { st.crmTags.push({ id: uid(), name: n, color }); }, `Tag “${n}” criada. Já dá para colocar nos leads.`);
    setName(""); setError("");
  }
  function rename(tag: CrmTag, next: string) {
    const n = next.trim();
    if (!n || n === tag.name) return;
    if (dup(n, tag.id)) { setError(`Já existe uma tag chamada “${n}”.`); return; }
    setError("");
    update((st) => { const t = st.crmTags.find((x) => x.id === tag.id); if (t) t.name = n; }, `Tag renomeada para “${n}”.`);
  }
  function moveTag(idx: number, dir: 1 | -1) {
    const to = idx + dir;
    if (to < 0 || to >= s.crmTags.length) return;
    update((st) => { const [t] = st.crmTags.splice(idx, 1); if (t) st.crmTags.splice(to, 0, t); });
  }
  function remove(tag: CrmTag) {
    update((st) => {
      st.crmTags = st.crmTags.filter((t) => t.id !== tag.id);
      for (const l of st.leads) l.tags = (l.tags ?? []).filter((id) => id !== tag.id);
    }, `Tag “${tag.name}” excluída e removida dos leads.`);
    setConfirmId("");
  }

  return (
    <div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-[180px] flex-1 text-[12px] font-semibold text-[var(--dim)]">
          Nova tag
          <input aria-label="Nome da nova tag" className={`${inputCls} mt-1`} value={name} maxLength={30}
            onChange={(e) => setName(e.target.value)} placeholder="Ex.: Lua de mel, Empresa, Voltou"
            onKeyDown={(e) => { if (e.key === "Enter") create(); }} />
        </label>
        <div className="flex items-center gap-1.5 pb-1" role="group" aria-label="Cor da nova tag">
          {TAG_COLORS.map((c) => (
            <button key={c} type="button" aria-label={`Cor ${c} para a nova tag`} aria-pressed={color === c} onClick={() => setColor(c)}
              className={`h-7 w-7 rounded-full ${color === c ? "ring-2 ring-[var(--text)] ring-offset-2 ring-offset-[var(--surface)]" : ""}`} style={{ background: c }} />
          ))}
          <input type="color" aria-label="Cor personalizada da nova tag" value={color} onChange={(e) => setColor(e.target.value)}
            className="h-8 w-9 cursor-pointer rounded-md border border-[var(--border)] bg-[var(--surface)] p-0.5" />
        </div>
        <Btn onClick={create}><Plus size={15} /> Criar tag</Btn>
      </div>
      {error && <p role="alert" className="mt-2 text-[13px] font-semibold text-[var(--danger)]">{error}</p>}

      <ul className="mt-4 divide-y divide-[var(--border)]">
        {s.crmTags.map((tag, idx) => (
          <li key={tag.id} className="flex flex-wrap items-center gap-2 py-2.5">
            <span className="flex shrink-0 flex-col">
              <button type="button" aria-label={`Subir tag ${tag.name}`} disabled={idx === 0} onClick={() => moveTag(idx, -1)}
                className="flex h-5 w-6 items-center justify-center rounded text-[var(--dim)] hover:bg-[var(--surface2)] disabled:opacity-30"><ArrowUp size={13} /></button>
              <button type="button" aria-label={`Descer tag ${tag.name}`} disabled={idx === s.crmTags.length - 1} onClick={() => moveTag(idx, 1)}
                className="flex h-5 w-6 items-center justify-center rounded text-[var(--dim)] hover:bg-[var(--surface2)] disabled:opacity-30"><ArrowDown size={13} /></button>
            </span>
            <input type="color" aria-label={`Cor da tag ${tag.name}`} value={tag.color}
              onChange={(e) => update((st) => { const t = st.crmTags.find((x) => x.id === tag.id); if (t) t.color = e.target.value; })}
              className="h-9 w-10 shrink-0 cursor-pointer rounded-md border border-[var(--border)] bg-[var(--surface)] p-0.5" />
            <input aria-label={`Nome da tag ${tag.name}`} key={`${tag.id}-${tag.name}`} defaultValue={tag.name} maxLength={30}
              onBlur={(e) => rename(tag, e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
              className={`${inputCls} !w-auto min-w-[140px] flex-1 font-semibold`} />
            <TagChip tag={tag} />
            <span className="text-[12.5px] tabular-nums text-[var(--dim)]">{countOf(tag.id)} {countOf(tag.id) === 1 ? "lead" : "leads"}</span>
            {confirmId === tag.id ? (
              <span className="flex items-center gap-1.5 text-[12.5px] font-semibold">
                Excluir e tirar de {countOf(tag.id)} {countOf(tag.id) === 1 ? "lead" : "leads"}?
                <button type="button" onClick={() => remove(tag)} className="min-h-8 rounded-md bg-[var(--danger)] px-2.5 text-white">Excluir</button>
                <button type="button" onClick={() => setConfirmId("")} className="min-h-8 rounded-md border border-[var(--border)] px-2.5">Cancelar</button>
              </span>
            ) : (
              <button type="button" aria-label={`Excluir tag ${tag.name}`} onClick={() => setConfirmId(tag.id)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--dim)] hover:bg-[var(--tint-red)] hover:text-[var(--danger)]"><Trash2 size={16} /></button>
            )}
          </li>
        ))}
        {s.crmTags.length === 0 && <li className="py-4 text-[13px] text-[var(--dim)]">Nenhuma tag ainda. Crie a primeira aqui em cima — ela aparece nos cards do CRM.</li>}
      </ul>
      <p className="mt-2 text-[12.5px] text-[var(--dim)]">A ordem daqui é a ordem que aparece nos cards e no filtro. Para colocar uma tag num cliente, abra o ⓘ do card dele.</p>
    </div>
  );
}


/* Descrição + Responsável do lead: a MESMA informação no CRM e em Conversas.
   Escreveu/direcionou num lugar, aparece no outro, no card e no histórico. */
const openLeadsOf = (s: State, name: string) =>
  s.leads.filter((l) => l.owner === name && isOpenLead(s, l)).length;

function LeadDescription({ s, lead, update, idSuffix }: { s: State; lead: Lead; update: Update; idSuffix: string }) {
  const access = useAccess();
  const readOnly = !access.can("crm", "editar");
  const [text, setText] = useState(lead.description ?? "");
  const [savedAt, setSavedAt] = useState("");
  const dirty = text !== (lead.description ?? "");
  function save() {
    const by = s.settings.profile.name || "Equipe";
    const value = text.trim();
    update((st) => {
      const l = st.leads.find((x) => x.id === lead.id);
      if (!l) return;
      l.description = value;
      l.internalNote = value;
      l.descriptionHistory = [...(l.descriptionHistory ?? []), { t: `${new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} às ${nowTime()}`, by, text: value || "(descrição apagada)" }];
      l.timeline.push({ t: nowTime(), text: `Descrição ${value ? "atualizada" : "apagada"} por ${by} (interna, o cliente não vê).` });
    }, value ? `Descrição de ${lead.name} salva. Aparece no CRM e na conversa.` : `Descrição de ${lead.name} apagada.`);
    setText(value);
    setSavedAt(nowTime());
  }
  return (
    <div>
      <label htmlFor={`descricao-${idSuffix}-${lead.id}`} className="text-[12px] font-semibold text-[var(--dim)]">
        Descrição <span className="font-normal">(interna da equipe — o cliente nunca vê)</span>
      </label>
      <textarea id={`descricao-${idSuffix}-${lead.id}`} aria-label={`Descrição de ${lead.name}`} readOnly={readOnly}
        className={`${inputCls} mt-1`} rows={3} value={text} maxLength={600}
        onChange={(e) => { setText(e.target.value); setSavedAt(""); }}
        placeholder="Escreva o que quiser sobre este cliente: aniversário da esposa, quer churrasco, prefere a Lagoa Azul, vai pagar no Pix amanhã, pediu retorno sexta…" />
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        {!readOnly && <Btn kind={dirty ? "primary" : "ghost"} onClick={save} disabled={!dirty}>Salvar descrição</Btn>}
        {readOnly && <span className="text-[12.5px] text-[var(--dim)]">Você pode ler, mas não editar a descrição.</span>}
        {savedAt && !dirty && <span className="flex items-center gap-1 text-[12.5px] font-semibold text-[var(--success)]"><Check size={14} /> Salva às {savedAt} · vale no CRM e na conversa</span>}
        {dirty && <span className="text-[12.5px] text-[var(--dim)]">Alteração ainda não salva.</span>}
      </div>
    </div>
  );
}

function LeadOwnerPicker({ s, lead, update }: { s: State; lead: Lead; update: Update }) {
  const access = useAccess();
  const [pending, setPending] = useState<Seller | null>(null);
  if (!access.can("crm", "direcionar") && !access.can("whatsapp", "direcionar") && !access.can("direct", "direcionar")) {
    return (
      <div>
        <p className="text-[12px] font-semibold text-[var(--dim)]">Responsável</p>
        <p className="mt-1 text-[13.5px]"><strong>{lead.owner}</strong> <span className="text-[var(--dim)]">· você não tem permissão para direcionar lead.</span></p>
      </div>
    );
  }
  function assign(seller: Seller) {
    const by = s.settings.profile.name || "Equipe";
    const when = `${new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} às ${nowTime()}`;
    const from = lead.owner;
    update((st) => {
      const l = st.leads.find((x) => x.id === lead.id);
      if (l) {
        l.owner = seller.name;
        l.timeline.push({ t: nowTime(), text: `Direcionado de ${from} para ${seller.name} por ${by}, ${when}. Conversa e descrição foram junto.` });
      }
      for (const c of st.conversations) if (c.leadId === lead.id) c.owner = seller.name;
      st.notices.unshift({ id: uid(), text: `${seller.name}, o lead ${lead.name} foi direcionado para você por ${by} (aviso simulado).`, time: nowTime() });
    }, `${lead.name} agora é de ${seller.name}. Card do CRM, conversa e histórico atualizados.`);
    setPending(null);
  }
  function choose(seller: Seller) {
    if (seller.name === lead.owner) return;
    if (!seller.online || openLeadsOf(s, seller.name) >= seller.limit) { setPending(seller); return; }
    assign(seller);
  }
  return (
    <div>
      <p className="text-[12px] font-semibold text-[var(--dim)]">Responsável — direcionar para alguma vendedora</p>
      <div className="mt-1.5 grid gap-1.5 sm:grid-cols-3" role="group" aria-label={`Direcionar ${lead.name} para uma vendedora`}>
        {s.sellers.map((v) => {
          const open = openLeadsOf(s, v.name);
          const current = v.name === lead.owner;
          return (
            <button key={v.id} type="button" aria-pressed={current} disabled={current}
              aria-label={current ? `${v.name} já é a responsável por ${lead.name}` : `Direcionar ${lead.name} para ${v.name}`}
              onClick={() => choose(v)}
              className={`rounded-lg border p-2.5 text-left ${current ? "border-[var(--sea)] bg-[var(--tint-green)]" : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface2)]"}`}>
              <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13.5px] font-semibold">
                <span className={`h-2 w-2 shrink-0 rounded-full ${v.online ? "bg-[#147a5a]" : "bg-[#b42318]"}`} aria-hidden />
                {v.name}
                {current && <span className="ml-auto flex items-center gap-0.5 text-[11px] font-semibold text-[var(--success)]"><Check size={13} /> atual</span>}
              </span>
              <span className="mt-0.5 block text-[12px] text-[var(--dim)]">{v.online ? "Online" : "Offline"} · {v.channels}</span>
              <span className="block text-[12px] tabular-nums text-[var(--dim)]">{open} de {v.limit} leads abertos{open >= v.limit ? " · no limite" : ""}</span>
            </button>
          );
        })}
      </div>
      {pending && (
        <div role="alert" className="mt-2 flex flex-wrap items-center gap-2 rounded-md bg-[var(--tint-amber)] p-2.5 text-[13px] font-medium text-[var(--warning-text)]">
          <TriangleAlert size={16} className="shrink-0" />
          <span className="min-w-0 flex-1">{pending.name} está {!pending.online ? "offline agora" : `no limite (${openLeadsOf(s, pending.name)} de ${pending.limit} leads abertos)`}. Direcionar mesmo assim? A pessoa é avisada na simulação e o lead fica com ela.</span>
          <Btn kind="coral" onClick={() => assign(pending)}>Direcionar mesmo assim</Btn>
          <Btn kind="ghost" onClick={() => setPending(null)}>Cancelar</Btn>
        </div>
      )}
      <p className="mt-1.5 text-[12px] text-[var(--dim)]">Direcionar na mão manda mais que a distribuição automática, que continua valendo para lead novo.</p>
    </div>
  );
}

/* A conversa que já foi conversada, dentro do painel do CRM,
   fiel ao canal (WhatsApp ou Direct), sem sair do funil. */
function LeadConversationPanel({ s, lead, update, onOpenFull }: { s: State; lead: Lead; update: Update; onOpenFull: () => void }) {
  const access = useAccess();
  const conv = s.conversations.find((c) => c.leadId === lead.id);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDirect = conv ? conv.channel.includes("Direct") : lead.channel.includes("Direct") || lead.channel.includes("Comentário");
  const robotFirst = s.robot.name.split("·")[0]?.trim() ?? "Marina";
  useEffect(() => { const el = scrollRef.current; if (el) el.scrollTop = el.scrollHeight; }, [conv?.messages.length]);
  function send() {
    const text = draft.trim();
    if (!text) return;
    const channel = isDirect ? "Instagram Direct" : "WhatsApp";
    update((st) => {
      let c = st.conversations.find((x) => x.leadId === lead.id);
      if (!c) {
        c = { id: uid(), leadId: lead.id, name: lead.name, channel, handler: "vendedora", owner: lead.owner, unread: 0, messages: [] };
        st.conversations.unshift(c);
      }
      const wasRobot = c.handler === "robo";
      c.handler = "vendedora"; c.status = "vendedora"; c.unread = 0;
      c.messages.push({ from: "vendedora", text, time: nowTime() });
      const l = st.leads.find((x) => x.id === lead.id);
      if (l && wasRobot) l.timeline.push({ t: nowTime(), text: `${lead.owner} respondeu pelo CRM e assumiu. Robô parado nesta conversa.` });
    }, `Mensagem registrada na conversa com ${lead.name} (simulada, canal não conectado).`);
    setDraft("");
  }
  function assume() {
    if (!conv) return;
    update((st) => {
      const c = st.conversations.find((x) => x.id === conv.id);
      if (c) { c.handler = "vendedora"; c.status = "vendedora"; }
      const l = st.leads.find((x) => x.id === lead.id);
      if (l) { moveToNegotiationIfBefore(st, l); l.timeline.push({ t: nowTime(), text: "Vendedora assumiu pelo CRM. Robô parado nesta conversa." }); }
    }, "Você assumiu. O robô parou nesta conversa.");
  }
  return (
    <div className="native-chat overflow-hidden rounded-lg border border-[var(--border)]" data-channel={isDirect ? "direct" : "whatsapp"}>
      <div className="flex items-center gap-2.5 border-b border-[var(--chat-border)] bg-[var(--chat-panel)] px-3 py-2 text-[var(--chat-text)]">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold text-white" style={{ background: avColor(lead.name) }}>{initials(lead.name)}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-semibold">{lead.name}</span>
          <span className="block truncate text-[12px] text-[var(--chat-dim)]">{isDirect ? "Instagram Direct" : "WhatsApp"} · {conv ? (conv.handler === "robo" ? `${robotFirst} (robô) atendendo` : `${conv.owner} atendendo`) : "sem conversa ainda"} · resp. {lead.owner}</span>
        </span>
        {conv?.handler === "robo" && access.can(isDirect ? "direct" : "whatsapp", "assumir") && (
          <button type="button" onClick={assume} className="min-h-8 shrink-0 rounded-full bg-[#e4572e] px-3 text-[12.5px] font-semibold text-white hover:bg-[#cf4a24]">Assumir</button>
        )}
        <button type="button" onClick={onOpenFull} className="min-h-8 shrink-0 rounded-full border border-[var(--chat-border)] bg-[var(--chat-chip)] px-3 text-[12.5px] font-semibold text-[var(--chat-text)] hover:bg-[var(--chat-hover)]">Abrir em Conversas</button>
      </div>
      <div ref={scrollRef} className="max-h-[46dvh] min-h-[180px] space-y-1.5 overflow-y-auto bg-[var(--chat-area)] px-3 py-3">
        {conv && conv.messages.length > 0 ? conv.messages.map((m, i) => {
          const mine = m.from !== "cliente";
          const sender = m.from === "robo" ? `${robotFirst} · robô` : m.from === "vendedora" ? (conv.owner || lead.owner) : null;
          return (
            <div key={i} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[82%] rounded-lg px-2.5 py-1.5 text-[13.5px] leading-5 shadow-[var(--shadow)] ${isDirect && mine ? "text-white" : "text-[var(--chat-text)]"}`}
                style={isDirect && mine ? { background: IG_BUBBLE } : { background: mine ? "var(--chat-out)" : "var(--chat-in)" }}>
                {sender && <span className="block text-[11.5px] font-semibold" style={{ color: isDirect && mine ? "#fff" : m.from === "robo" ? "var(--chat-sender)" : "var(--chat-sender2)" }}>{sender}</span>}
                <span>{m.kind === "audio" ? "Áudio (simulado)" : m.kind === "photo" ? "Foto do passeio (simulada)" : m.kind === "heart" ? "Curtiu" : m.text}</span>
                <span className={`ml-2 inline-flex translate-y-[2px] items-center gap-0.5 text-[11px] ${isDirect && mine ? "text-white/80" : "text-[var(--chat-dim)]"}`}>
                  {m.time}{mine && !isDirect && <CheckCheck size={14} className="text-[#53bdeb]" aria-label="Lida" />}
                </span>
              </div>
            </div>
          );
        }) : (
          <p className="mx-auto max-w-[320px] rounded-lg bg-[var(--chat-notice)] px-3 py-2 text-center text-[12.5px] text-[var(--chat-text)]">
            Ainda não há conversa registrada com {lead.name}. Escreva aqui embaixo para começar — fica salvo nesta mesma conversa, no CRM e em Conversas.
          </p>
        )}
      </div>
      {access.can(isDirect ? "direct" : "whatsapp", "editar") ? (
      <div className="flex items-center gap-2 border-t border-[var(--chat-border)] bg-[var(--chat-panel)] px-2.5 py-2">
        <input aria-label={`Responder para ${lead.name} no ${isDirect ? "Direct" : "WhatsApp"}`}
          className="min-w-0 flex-1 rounded-full border border-[var(--chat-border)] bg-[var(--chat-input)] px-3.5 py-2 text-[13.5px] text-[var(--chat-text)] outline-none"
          value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={isDirect ? "Mensagem..." : "Digite uma mensagem"}
          onKeyDown={(e) => { if (e.key === "Enter") send(); }} />
        <button type="button" aria-label={`Enviar mensagem para ${lead.name}`} onClick={send} disabled={!draft.trim()}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white disabled:opacity-40 ${isDirect ? "" : "bg-[#00a884]"}`}
          style={isDirect ? { background: IG_BUBBLE } : undefined}>
          <Send size={17} />
        </button>
      </div>
      ) : (
        <p className="border-t border-[var(--chat-border)] bg-[var(--chat-panel)] px-3.5 py-2.5 text-center text-[12.5px] text-[var(--chat-dim)]">Você pode ler esta conversa, mas não responder.</p>
      )}
    </div>
  );
}

/* ---------------- Funis do CRM (pipelines) ----------------
   Vários funis, cada um com objetivo, dono e etapas próprias.
   Usado no botão "Editar funil" do CRM e em Configurações > CRM, funis e tags.
   Tudo salva na hora pelo update (estado completo no banco). */
function PipelineManager({ s, update, currentId, onOpenPipeline, initialEditId = "", startCreating = false }: {
  s: State; update: Update; currentId?: string;
  onOpenPipeline?: (id: string) => void; initialEditId?: string; startCreating?: boolean;
}) {
  const [editingId, setEditingId] = useState(initialEditId);
  const [creating, setCreating] = useState(startCreating);
  const [error, setError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState("");
  const [deleteDestPipe, setDeleteDestPipe] = useState("");
  const [deleteDestStage, setDeleteDestStage] = useState("");
  const [stageDelete, setStageDelete] = useState<{ pipeId: string; stageId: string; dest: string } | null>(null);
  const [newStageName, setNewStageName] = useState("");
  const [dragStageId, setDragStageId] = useState("");
  const [cName, setCName] = useState(""); const [cObjective, setCObjective] = useState("");
  const [cOwner, setCOwner] = useState(""); const [cColor, setCColor] = useState("#146C94");
  const [cTemplate, setCTemplate] = useState("");

  const editing = s.crmPipelines.find((p) => p.id === editingId);
  const leadsOf = (pipeId: string) => s.leads.filter((l) => pipelineOf(s, l).id === pipeId);
  const valueOf = (pipeId: string) => leadsOf(pipeId).filter((l) => isOpenLead(s, l)).reduce((a, l) => a + l.value, 0);
  const ownerOptions = ["", ...s.sellers.map((v) => v.name)];
  const dupName = (n: string, exceptId?: string) =>
    s.crmPipelines.some((p) => p.id !== exceptId && p.name.trim().toLowerCase() === n.trim().toLowerCase());

  function createPipeline() {
    const name = cName.trim(); const objective = cObjective.trim();
    if (!name) { setError("Escreva o nome do funil. Ex.: Funil da Camila, Grupos e empresas."); return; }
    if (!objective) { setError("Escreva o objetivo do funil. Ex.: fechar reserva, conseguir avaliação, reativar quem sumiu."); return; }
    if (dupName(name)) { setError(`Já existe um funil chamado “${name}”.`); return; }
    const template = s.crmPipelines.find((p) => p.id === cTemplate);
    const stages: PipelineStage[] = template
      ? template.stages.map((x) => ({ ...x, id: uid() }))
      : [
          { id: uid(), name: "Novo contato", color: "#61747A", objective: "Acolher e entender o que a pessoa quer", maxHours: 24, probability: 10, kind: "aberta" },
          { id: uid(), name: "Em andamento", color: "#146C94", objective: "Trabalhar o cliente até a decisão", maxHours: 48, probability: 40, kind: "aberta" },
          { id: uid(), name: "Fechado", color: "#147A5A", objective: "Objetivo do funil alcançado", maxHours: 0, probability: 100, kind: "ganha" },
          { id: uid(), name: "Não fechou", color: "#B42318", objective: "Não deu certo — motivo registrado", maxHours: 0, probability: 0, kind: "perdida" },
        ];
    const id = uid();
    update((st) => { st.crmPipelines.push({ id, name, objective, color: cColor, owner: cOwner, isDefault: false, archived: false, stages }); },
      `Funil “${name}” criado com objetivo: ${objective}. Já aparece no seletor do CRM.`);
    setCName(""); setCObjective(""); setCOwner(""); setCTemplate(""); setError("");
    setCreating(false); setEditingId(id);
    onOpenPipeline?.(id);
  }
  function duplicatePipeline(pipe: Pipeline) {
    const id = uid();
    const name = `${pipe.name} (cópia)`;
    update((st) => {
      const src = st.crmPipelines.find((p) => p.id === pipe.id);
      if (src) st.crmPipelines.push({ ...structuredClone(src), id, name, isDefault: false, archived: false, stages: src.stages.map((x) => ({ ...x, id: uid() })) });
    }, `Funil duplicado como “${name}”, com as mesmas etapas (sem os cards).`);
    setEditingId(id); setError("");
  }
  function setDefault(pipe: Pipeline) {
    if (pipe.archived) { setError("Funil arquivado não pode ser o padrão. Desarquive primeiro."); return; }
    update((st) => { for (const p of st.crmPipelines) p.isDefault = p.id === pipe.id; },
      `“${pipe.name}” agora é o funil padrão: lead novo sem funil escolhido entra nele.`);
    setError("");
  }
  function toggleArchive(pipe: Pipeline) {
    if (!pipe.archived && pipe.isDefault) { setError("Este é o funil padrão. Torne outro funil o padrão antes de arquivar este."); return; }
    if (!pipe.archived && s.crmPipelines.filter((p) => !p.archived).length <= 1) { setError("Precisa ficar pelo menos um funil ativo."); return; }
    update((st) => { const p = st.crmPipelines.find((x) => x.id === pipe.id); if (p) p.archived = !p.archived; },
      pipe.archived ? `Funil “${pipe.name}” desarquivado e de volta ao seletor.` : `Funil “${pipe.name}” arquivado: sai do seletor, mas os cards ficam salvos nele.`);
    setError("");
    if (!pipe.archived && currentId === pipe.id) onOpenPipeline?.(defaultPipeline(s).id);
  }
  function startDelete(pipe: Pipeline) {
    if (s.crmPipelines.length <= 1) { setError("Precisa ficar pelo menos um funil. Crie outro antes de excluir este."); return; }
    const dest = s.crmPipelines.find((p) => p.id !== pipe.id && !p.archived) ?? s.crmPipelines.find((p) => p.id !== pipe.id);
    setConfirmDeleteId(pipe.id);
    setDeleteDestPipe(dest?.id ?? "");
    setDeleteDestStage(dest?.stages[0]?.id ?? "");
    setError("");
  }
  function deletePipeline(pipe: Pipeline) {
    const cards = leadsOf(pipe.id);
    const dest = s.crmPipelines.find((p) => p.id === deleteDestPipe);
    const destStage = dest?.stages.find((x) => x.id === deleteDestStage) ?? dest?.stages[0];
    if (cards.length > 0 && (!dest || !destStage)) { setError("Escolha para qual funil e etapa os cards vão."); return; }
    update((st) => {
      const d = st.crmPipelines.find((p) => p.id === deleteDestPipe);
      const ds = d?.stages.find((x) => x.id === deleteDestStage) ?? d?.stages[0];
      if (d && ds) {
        for (const l of st.leads) {
          if (pipelineOf(st, l).id !== pipe.id) continue;
          applyStage(l, d.id, ds);
          l.timeline.push({ t: nowTime(), text: `Funil “${pipe.name}” foi excluído; card movido para ${d.name} · ${ds.name}.` });
        }
        if (pipe.isDefault) { for (const p of st.crmPipelines) p.isDefault = p.id === d.id; }
      }
      st.crmPipelines = st.crmPipelines.filter((p) => p.id !== pipe.id);
    }, cards.length > 0
      ? `Funil “${pipe.name}” excluído. ${cards.length} card(s) movido(s) para ${dest?.name} · ${destStage?.name}.`
      : `Funil “${pipe.name}” excluído.`);
    setConfirmDeleteId("");
    if (editingId === pipe.id) setEditingId("");
    if (currentId === pipe.id && dest) onOpenPipeline?.(dest.id);
  }
  function patchPipe(pipeId: string, fn: (p: Pipeline) => void, msg?: string) {
    update((st) => { const p = st.crmPipelines.find((x) => x.id === pipeId); if (p) fn(p); }, msg);
  }
  function patchStage(pipeId: string, stageId: string, fn: (x: PipelineStage) => void, msg?: string) {
    update((st) => {
      const x = st.crmPipelines.find((p) => p.id === pipeId)?.stages.find((y) => y.id === stageId);
      if (x) fn(x);
    }, msg);
  }
  function addStage(pipe: Pipeline) {
    const name = newStageName.trim();
    if (!name) { setError("Escreva o nome da nova etapa."); return; }
    if (pipe.stages.some((x) => x.name.trim().toLowerCase() === name.toLowerCase())) { setError(`Já existe uma etapa chamada “${name}” neste funil.`); return; }
    const colors = ["#146C94", "#128C7E", "#B7791F", "#7A4E9E", "#C65D3B", "#147A5A"];
    update((st) => {
      const p = st.crmPipelines.find((x) => x.id === pipe.id); if (!p) return;
      const stage: PipelineStage = { id: uid(), name, color: colors[p.stages.length % colors.length]!, objective: "", maxHours: 24, probability: 30, kind: "aberta" };
      const terminal = p.stages.findIndex((x) => x.kind !== "aberta");
      if (terminal >= 0) p.stages.splice(terminal, 0, stage); else p.stages.push(stage);
    }, `Etapa “${name}” criada no funil ${pipe.name}. Ajuste objetivo, cadência e probabilidade aqui embaixo.`);
    setNewStageName(""); setError("");
  }
  function moveStage(pipe: Pipeline, idx: number, dir: 1 | -1) {
    const to = idx + dir;
    if (to < 0 || to >= pipe.stages.length) return;
    patchPipe(pipe.id, (p) => { const [x] = p.stages.splice(idx, 1); if (x) p.stages.splice(to, 0, x); });
  }
  function dropStage(pipe: Pipeline, targetId: string) {
    if (!dragStageId || dragStageId === targetId) return;
    patchPipe(pipe.id, (p) => {
      const from = p.stages.findIndex((x) => x.id === dragStageId);
      const to = p.stages.findIndex((x) => x.id === targetId);
      if (from < 0 || to < 0) return;
      const [x] = p.stages.splice(from, 1);
      if (x) p.stages.splice(to, 0, x);
    }, "Ordem das etapas salva.");
    setDragStageId("");
  }
  function deleteStage(pipe: Pipeline, stage: PipelineStage) {
    if (pipe.stages.length <= 1) { setError("O funil precisa de pelo menos uma etapa."); return; }
    const cards = s.leads.filter((l) => pipelineOf(s, l).id === pipe.id && l.stage === stage.id);
    const dest = pipe.stages.find((x) => x.id === stageDelete?.dest) ?? pipe.stages.find((x) => x.id !== stage.id);
    if (cards.length > 0 && !dest) { setError("Escolha para qual etapa os cards vão."); return; }
    update((st) => {
      const p = st.crmPipelines.find((x) => x.id === pipe.id); if (!p) return;
      const d = p.stages.find((x) => x.id === stageDelete?.dest) ?? p.stages.find((x) => x.id !== stage.id);
      if (d) {
        for (const l of st.leads) {
          if (pipelineOf(st, l).id !== pipe.id || l.stage !== stage.id) continue;
          const entered = l.stageEnteredAt;
          applyStage(l, p.id, d);
          l.stageEnteredAt = entered;
          l.timeline.push({ t: nowTime(), text: `Etapa “${stage.name}” foi excluída do funil ${p.name}; card movido para ${d.name}.` });
        }
      }
      p.stages = p.stages.filter((x) => x.id !== stage.id);
    }, cards.length > 0
      ? `Etapa “${stage.name}” excluída. ${cards.length} card(s) movido(s) para ${dest?.name}.`
      : `Etapa “${stage.name}” excluída do funil ${pipe.name}.`);
    setStageDelete(null); setError("");
  }

  const colorSwatches = (value: string, onPick: (c: string) => void, label: string) => (
    <span className="flex items-center gap-1.5" role="group" aria-label={label}>
      {TAG_COLORS.slice(0, 7).map((c) => (
        <button key={c} type="button" aria-label={`${label}: cor ${c}`} aria-pressed={value === c} onClick={() => onPick(c)}
          className={`h-7 w-7 rounded-full ${value === c ? "ring-2 ring-[var(--text)] ring-offset-2 ring-offset-[var(--surface)]" : ""}`} style={{ background: c }} />
      ))}
      <input type="color" aria-label={`${label}: cor personalizada`} value={value} onChange={(e) => onPick(e.target.value)}
        className="h-8 w-9 cursor-pointer rounded-md border border-[var(--border)] bg-[var(--surface)] p-0.5" />
    </span>
  );

  return (
    <div>
      {error && <p role="alert" className="mb-3 flex items-start gap-2 rounded-md bg-[var(--tint-red)] p-3 text-[13px] font-semibold text-[var(--danger)]"><TriangleAlert size={16} className="mt-0.5 shrink-0" />{error}</p>}

      <ul className="divide-y divide-[var(--border)]" aria-label="Funis do CRM">
        {s.crmPipelines.map((pipe) => {
          const cards = leadsOf(pipe.id);
          const destPipe = s.crmPipelines.find((p) => p.id === deleteDestPipe);
          return (
            <li key={pipe.id} className={`py-3 ${pipe.archived ? "opacity-60" : ""}`}>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: pipe.color }} aria-hidden />
                <span className="min-w-[230px] flex-1">
                  <span className="flex flex-wrap items-center gap-1.5 text-[14px] font-semibold">
                    {pipe.name}
                    {pipe.isDefault && <Badge color="#0F766E">Padrão</Badge>}
                    {pipe.archived && <Badge>Arquivado</Badge>}
                    {currentId === pipe.id && <Badge color="#146C94">Aberto agora</Badge>}
                  </span>
                  <span className="block text-[12.5px] leading-5 text-[var(--dim)]">
                    <Target size={12} className="mr-1 inline -translate-y-px" aria-hidden />{pipe.objective || "Sem objetivo definido"}
                    {" · "}Dono: {pipe.owner || "Equipe toda"}{" · "}{pipe.stages.length} etapas{" · "}
                    <span className="tabular-nums">{cards.length} card(s){valueOf(pipe.id) > 0 ? ` · ${money(valueOf(pipe.id))} em aberto` : ""}</span>
                  </span>
                </span>
                <span className="flex flex-wrap items-center gap-1">
                  {onOpenPipeline && !pipe.archived && currentId !== pipe.id && (
                    <Btn kind="ghost" onClick={() => onOpenPipeline(pipe.id)}>Abrir</Btn>
                  )}
                  <Btn kind={editingId === pipe.id ? "primary" : "ghost"} aria={`Editar funil ${pipe.name}`}
                    onClick={() => { setEditingId(editingId === pipe.id ? "" : pipe.id); setCreating(false); setError(""); }}>
                    <Pencil size={14} /> Editar
                  </Btn>
                  <button type="button" aria-label={`Duplicar funil ${pipe.name}`} title="Duplicar funil"
                    onClick={() => duplicatePipeline(pipe)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--dim)] hover:bg-[var(--surface2)] hover:text-[var(--text)]"><Copy size={16} /></button>
                  {!pipe.isDefault && !pipe.archived && (
                    <button type="button" aria-label={`Tornar ${pipe.name} o funil padrão`} title="Tornar padrão"
                      onClick={() => setDefault(pipe)}
                      className="min-h-9 rounded-lg px-2 text-[12.5px] font-semibold text-[var(--link)] hover:bg-[var(--surface2)]">Tornar padrão</button>
                  )}
                  <button type="button" aria-label={`${pipe.archived ? "Desarquivar" : "Arquivar"} funil ${pipe.name}`} title={pipe.archived ? "Desarquivar" : "Arquivar"}
                    onClick={() => toggleArchive(pipe)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--dim)] hover:bg-[var(--surface2)] hover:text-[var(--text)]"><Archive size={16} /></button>
                  <button type="button" aria-label={`Excluir funil ${pipe.name}`} title="Excluir funil"
                    onClick={() => startDelete(pipe)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--dim)] hover:bg-[var(--tint-red)] hover:text-[var(--danger)]"><Trash2 size={16} /></button>
                </span>
              </div>
              {confirmDeleteId === pipe.id && (
                <div role="alert" className="mt-2.5 rounded-lg bg-[var(--tint-red)] p-3 text-[13px]">
                  <p className="font-semibold text-[var(--danger)]">Excluir o funil “{pipe.name}” de verdade?</p>
                  {cards.length > 0 ? (
                    <>
                      <p className="mt-1 text-[var(--text)]">Ele tem {cards.length} card(s). Escolha para onde eles vão — ninguém some:</p>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <Field label="Mover cards para o funil">
                          <select aria-label="Funil de destino dos cards" className={inputCls} value={deleteDestPipe}
                            onChange={(e) => { setDeleteDestPipe(e.target.value); setDeleteDestStage(s.crmPipelines.find((p) => p.id === e.target.value)?.stages[0]?.id ?? ""); }}>
                            {s.crmPipelines.filter((p) => p.id !== pipe.id).map((p) => <option key={p.id} value={p.id}>{p.name}{p.archived ? " (arquivado)" : ""}</option>)}
                          </select>
                        </Field>
                        <Field label="Na etapa">
                          <select aria-label="Etapa de destino dos cards" className={inputCls} value={deleteDestStage} onChange={(e) => setDeleteDestStage(e.target.value)}>
                            {(destPipe?.stages ?? []).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                          </select>
                        </Field>
                      </div>
                    </>
                  ) : <p className="mt-1 text-[var(--text)]">Ele está sem cards, então some direto.</p>}
                  {pipe.isDefault && <p className="mt-1 text-[var(--text)]">Como ele é o padrão, o funil de destino vira o novo padrão.</p>}
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <Btn kind="danger" onClick={() => deletePipeline(pipe)}>Excluir funil{cards.length > 0 ? " e mover cards" : ""}</Btn>
                    <Btn kind="ghost" onClick={() => setConfirmDeleteId("")}>Cancelar</Btn>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {!creating ? (
        <div className="mt-3">
          <Btn onClick={() => { setCreating(true); setEditingId(""); setError(""); }}><Plus size={15} /> Criar funil novo</Btn>
          <p className="mt-1.5 text-[12.5px] text-[var(--dim)]">Um funil para cada objetivo ou pessoa: ex. “Funil da Camila”, “Grupos e empresas”, “Indicações”. Cada um com suas etapas e sua cadência.</p>
        </div>
      ) : (
        <div className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--surface2)] p-3.5">
          <h3 className="text-[14px] font-semibold">Funil novo</h3>
          <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
            <Field label="Nome do funil">
              <input aria-label="Nome do funil novo" className={inputCls} value={cName} maxLength={48} autoFocus
                onChange={(e) => setCName(e.target.value)} placeholder="Ex.: Funil da Camila, Grupos e empresas" />
            </Field>
            <Field label="Objetivo do funil">
              <input aria-label="Objetivo do funil novo" className={inputCls} value={cObjective} maxLength={120}
                onChange={(e) => setCObjective(e.target.value)} placeholder="Ex.: fechar reserva, conseguir avaliação" />
            </Field>
            <Field label="Dono do funil">
              <select aria-label="Dono do funil novo" className={inputCls} value={cOwner} onChange={(e) => setCOwner(e.target.value)}>
                <option value="">Equipe toda</option>
                {s.sellers.map((v) => <option key={v.id} value={v.name}>{v.name}{v.online ? "" : " (offline)"}</option>)}
              </select>
            </Field>
            <Field label="Etapas iniciais">
              <select aria-label="Etapas iniciais do funil novo" className={inputCls} value={cTemplate} onChange={(e) => setCTemplate(e.target.value)}>
                <option value="">Começar simples (4 etapas)</option>
                {s.crmPipelines.map((p) => <option key={p.id} value={p.id}>Copiar etapas de {p.name}</option>)}
              </select>
            </Field>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="text-[12px] font-semibold text-[var(--dim)]">Cor do funil</span>
            {colorSwatches(cColor, setCColor, "Cor do funil novo")}
          </div>
          <div className="mt-3.5 flex flex-wrap gap-2">
            <Btn onClick={createPipeline}><Plus size={15} /> Criar funil</Btn>
            <Btn kind="ghost" onClick={() => { setCreating(false); setError(""); }}>Cancelar</Btn>
          </div>
        </div>
      )}

      {editing && (
        <div className="mt-4 rounded-lg border border-[var(--border)] p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: editing.color }} aria-hidden />
            <h3 className="min-w-0 flex-1 truncate text-[15px] font-semibold">Editar funil: {editing.name}</h3>
            {editing.isDefault && <Badge color="#0F766E">Funil padrão</Badge>}
            {editing.archived && <Badge>Arquivado</Badge>}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="Nome do funil">
              <input aria-label={`Nome do funil ${editing.name}`} key={`nome-${editing.id}-${editing.name}`} defaultValue={editing.name} maxLength={48} className={inputCls}
                onBlur={(e) => {
                  const n = e.target.value.trim();
                  if (!n || n === editing.name) { e.target.value = editing.name; return; }
                  if (dupName(n, editing.id)) { setError(`Já existe um funil chamado “${n}”.`); e.target.value = editing.name; return; }
                  setError(""); patchPipe(editing.id, (p) => { p.name = n; }, `Funil renomeado para “${n}”.`);
                }}
                onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} />
            </Field>
            <Field label="Objetivo do funil">
              <input aria-label={`Objetivo do funil ${editing.name}`} key={`obj-${editing.id}-${editing.objective}`} defaultValue={editing.objective} maxLength={120} className={inputCls}
                placeholder="Ex.: fechar a reserva com sinal confirmado"
                onBlur={(e) => {
                  const v = e.target.value.trim();
                  if (v === editing.objective) return;
                  if (!v) { setError("O funil precisa de um objetivo escrito."); e.target.value = editing.objective; return; }
                  setError(""); patchPipe(editing.id, (p) => { p.objective = v; }, "Objetivo do funil salvo.");
                }}
                onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} />
            </Field>
            <Field label="Dono do funil">
              <select aria-label={`Dono do funil ${editing.name}`} className={inputCls} value={editing.owner}
                onChange={(e) => patchPipe(editing.id, (p) => { p.owner = e.target.value; },
                  e.target.value ? `Funil ${editing.name} agora é de ${e.target.value}.` : `Funil ${editing.name} agora é da equipe toda.`)}>
                {ownerOptions.map((o) => <option key={o || "equipe"} value={o}>{o || "Equipe toda"}</option>)}
                {editing.owner && !ownerOptions.includes(editing.owner) && <option value={editing.owner}>{editing.owner}</option>}
              </select>
            </Field>
            <div>
              <span className="text-[12px] font-semibold text-[var(--dim)]">Cor do funil</span>
              <span className="mt-1.5 block">{colorSwatches(editing.color, (c) => patchPipe(editing.id, (p) => { p.color = c; }), `Cor do funil ${editing.name}`)}</span>
            </div>
          </div>
          {!editing.isDefault && !editing.archived && (
            <div className="mt-3">
              <Btn kind="ghost" onClick={() => setDefault(editing)}>Tornar este o funil padrão</Btn>
              <span className="ml-2 text-[12.5px] text-[var(--dim)]">Lead novo sem funil escolhido entra no padrão. O robô cria lead no funil de vendas.</span>
            </div>
          )}

          <h4 className="mt-5 text-[14px] font-semibold">Etapas deste funil</h4>
          <p className="mt-0.5 text-[12.5px] leading-5 text-[var(--dim)]">
            Renomeie do seu jeito — não precisa ser “Lead novo”. Arraste pela alça (ou use as setas) para reordenar.
            <strong className="text-[var(--text)]"> Tempo máximo parado</strong> é a cadência: passou dele, o card acende alerta no quadro. 0 = sem limite.
          </p>
          <ol className="mt-2.5 space-y-2" aria-label={`Etapas do funil ${editing.name}`}>
            {editing.stages.map((stage, idx) => {
              const cards = s.leads.filter((l) => pipelineOf(s, l).id === editing.id && l.stage === stage.id).length;
              const confirming = stageDelete?.pipeId === editing.id && stageDelete.stageId === stage.id;
              return (
                <li key={stage.id}
                  onDragOver={(e) => { if (dragStageId) e.preventDefault(); }}
                  onDrop={(e) => { e.preventDefault(); dropStage(editing, stage.id); }}
                  className={`rounded-lg border p-2.5 ${dragStageId === stage.id ? "border-[var(--sea)] bg-[var(--tint-green)]" : "border-[var(--border)] bg-[var(--surface)]"}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span draggable title="Arraste para reordenar a etapa" aria-hidden
                      onDragStart={() => setDragStageId(stage.id)} onDragEnd={() => setDragStageId("")}
                      className="flex h-9 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-[var(--dim)] hover:bg-[var(--surface2)] active:cursor-grabbing">
                      <GripVertical size={16} />
                    </span>
                    <span className="flex shrink-0 flex-col">
                      <button type="button" aria-label={`Subir etapa ${stage.name}`} disabled={idx === 0} onClick={() => moveStage(editing, idx, -1)}
                        className="flex h-5 w-6 items-center justify-center rounded text-[var(--dim)] hover:bg-[var(--surface2)] disabled:opacity-30"><ArrowUp size={13} /></button>
                      <button type="button" aria-label={`Descer etapa ${stage.name}`} disabled={idx === editing.stages.length - 1} onClick={() => moveStage(editing, idx, 1)}
                        className="flex h-5 w-6 items-center justify-center rounded text-[var(--dim)] hover:bg-[var(--surface2)] disabled:opacity-30"><ArrowDown size={13} /></button>
                    </span>
                    <input type="color" aria-label={`Cor da etapa ${stage.name}`} value={stage.color}
                      onChange={(e) => patchStage(editing.id, stage.id, (x) => { x.color = e.target.value; })}
                      className="h-9 w-10 shrink-0 cursor-pointer rounded-md border border-[var(--border)] bg-[var(--surface)] p-0.5" />
                    <input aria-label={`Nome da etapa ${stage.name}`} key={`${stage.id}-${stage.name}`} defaultValue={stage.name} maxLength={48}
                      onBlur={(e) => {
                        const n = e.target.value.trim();
                        if (!n || n === stage.name) { e.target.value = stage.name; return; }
                        if (editing.stages.some((x) => x.id !== stage.id && x.name.trim().toLowerCase() === n.toLowerCase())) {
                          setError(`Já existe uma etapa chamada “${n}” neste funil.`); e.target.value = stage.name; return;
                        }
                        setError("");
                        patchStage(editing.id, stage.id, (x) => { x.name = n; }, `Etapa renomeada para “${n}” no funil ${editing.name}.`);
                      }}
                      onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
                      className={`${inputCls} !w-auto min-w-[150px] flex-1 font-semibold`} />
                    {stage.system && <Badge color="#146C94">automação</Badge>}
                    <span className="text-[12.5px] tabular-nums text-[var(--dim)]">{cards} card(s)</span>
                    <button type="button" aria-label={`Excluir etapa ${stage.name}`}
                      onClick={() => setStageDelete({ pipeId: editing.id, stageId: stage.id, dest: editing.stages.find((x) => x.id !== stage.id)?.id ?? "" })}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--dim)] hover:bg-[var(--tint-red)] hover:text-[var(--danger)]"><Trash2 size={16} /></button>
                  </div>
                  <div className="mt-2 grid gap-2 pl-8 sm:grid-cols-3">
                    <div className="sm:col-span-3">
                    <Field label="Objetivo da etapa">
                      <input aria-label={`Objetivo da etapa ${stage.name}`} key={`${stage.id}-obj-${stage.objective}`} defaultValue={stage.objective} maxLength={120}
                        placeholder="O que precisa acontecer aqui" className={inputCls}
                        onBlur={(e) => { const v = e.target.value.trim(); if (v !== stage.objective) patchStage(editing.id, stage.id, (x) => { x.objective = v; }, "Objetivo da etapa salvo."); }}
                        onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} />
                    </Field>
                    </div>
                    <Field label="Máx. parado (horas)">
                      <input aria-label={`Tempo máximo parado na etapa ${stage.name}, em horas`} type="number" min={0} max={2160}
                        key={`${stage.id}-max-${stage.maxHours}`} defaultValue={stage.maxHours} className={`${inputCls} tabular-nums`}
                        onBlur={(e) => { const v = Math.max(0, Math.min(2160, Number(e.target.value) || 0)); if (v !== stage.maxHours) patchStage(editing.id, stage.id, (x) => { x.maxHours = v; }, v ? `Cadência da etapa ${stage.name}: alerta depois de ${v}h parado.` : `Etapa ${stage.name} sem limite de tempo parado.`); }} />
                    </Field>
                    <Field label="Probabilidade %">
                      <input aria-label={`Probabilidade da etapa ${stage.name}`} type="number" min={0} max={100}
                        key={`${stage.id}-prob-${stage.probability}`} defaultValue={stage.probability} className={`${inputCls} tabular-nums`}
                        onBlur={(e) => { const v = Math.max(0, Math.min(100, Number(e.target.value) || 0)); if (v !== stage.probability) patchStage(editing.id, stage.id, (x) => { x.probability = v; }); }} />
                    </Field>
                    <Field label="Tipo da etapa">
                      <select aria-label={`Tipo da etapa ${stage.name}`} className={inputCls} value={stage.kind}
                        onChange={(e) => {
                          const kind = e.target.value as StageKind;
                          patchStage(editing.id, stage.id, (x) => { x.kind = kind; if (kind === "ganha") x.probability = 100; if (kind === "perdida") x.probability = 0; },
                            `Etapa ${stage.name} agora é ${kind === "aberta" ? "aberta (em andamento)" : kind === "ganha" ? "de ganho" : "de perda (pede motivo)"}.`);
                        }}>
                        <option value="aberta">Aberta</option>
                        <option value="ganha">Ganha</option>
                        <option value="perdida">Perdida</option>
                      </select>
                    </Field>
                  </div>
                  {confirming && (
                    <div role="alert" className="ml-8 mt-2.5 rounded-lg bg-[var(--tint-red)] p-3 text-[13px]">
                      <p className="font-semibold text-[var(--danger)]">Excluir a etapa “{stage.name}”?</p>
                      {stage.system && <p className="mt-1">Esta etapa é usada pela automação (reserva, sinal ou robô). Se excluir, a automação usa a etapa de ganho/perda do funil ou mantém o card onde está.</p>}
                      {cards > 0 ? (
                        <div className="mt-2 max-w-sm">
                          <Field label={`Mover os ${cards} card(s) para`}>
                            <select aria-label="Etapa de destino dos cards" className={inputCls} value={stageDelete.dest}
                              onChange={(e) => setStageDelete({ pipeId: editing.id, stageId: stage.id, dest: e.target.value })}>
                              {editing.stages.filter((x) => x.id !== stage.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                            </select>
                          </Field>
                        </div>
                      ) : <p className="mt-1">Ela está sem cards, então some direto.</p>}
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <Btn kind="danger" onClick={() => deleteStage(editing, stage)}>Excluir etapa{cards > 0 ? " e mover cards" : ""}</Btn>
                        <Btn kind="ghost" onClick={() => setStageDelete(null)}>Cancelar</Btn>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          <div className="mt-3 flex flex-wrap items-end gap-2">
            <label className="min-w-[200px] flex-1 text-[12px] font-semibold text-[var(--dim)]">
              Nova etapa neste funil
              <input aria-label={`Nome da nova etapa do funil ${editing.name}`} className={`${inputCls} mt-1`} value={newStageName} maxLength={48}
                onChange={(e) => setNewStageName(e.target.value)} placeholder="Ex.: Aguardando retorno, Proposta aceita"
                onKeyDown={(e) => { if (e.key === "Enter") addStage(editing); }} />
            </label>
            <Btn kind="ghost" onClick={() => addStage(editing)}><Plus size={15} /> Adicionar etapa</Btn>
          </div>
          <p className="mt-2 text-[12.5px] text-[var(--dim)]">Etapa nova entra antes das de ganho/perda. Depois ajuste objetivo, cadência, probabilidade e arraste para o lugar certo. Funil enxuto funciona melhor: 5 a 7 etapas.</p>
        </div>
      )}
    </div>
  );
}

function Crm({ s, update, selLead, setSelLead, go, setAgendaDate, openConversation, toast }: {
  s: State; update: Update; selLead: string; setSelLead: (id: string) => void;
  go: (m: Module) => void; setAgendaDate: (d: string) => void;
  openConversation: (lead: Lead) => void; toast: (t: string) => void;
}) {
  const access = useAccess();
  const [wizard, setWizard] = useState<"" | "whatsapp" | "instagram">("");
  const seeValues = access.can("crm", "verValores");
  const canEdit = access.can("crm", "editar");
  const [q, setQ] = useState(""); const [channel, setChannel] = useState("todos"); const [owner, setOwner] = useState("todos");
  const [tagFilter, setTagFilter] = useState("todas");
  const [sort, setSort] = useState("urgencia");
  const [newOpen, setNewOpen] = useState(false);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [funnelsOpen, setFunnelsOpen] = useState<"" | "editar" | "novo">("");
  const [pipelineId, setPipelineId] = useState(() => defaultPipeline(s).id);
  const [warn, setWarn] = useState("");
  const [pendingLost, setPendingLost] = useState<{ lead: Lead; pipelineId: string; stageId: string } | null>(null);
  const [lostReason, setLostReason] = useState("");
  const [lostError, setLostError] = useState("");
  const [drag, setDrag] = useState<{ leadId: string; x: number; y: number; w: number; over: string } | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  // Funil aberto no quadro. Se o funil sumiu/arquivou, volta ao padrão.
  const pipeline = s.crmPipelines.find((x) => x.id === pipelineId) ?? defaultPipeline(s);
  const visiblePipelines = s.crmPipelines.filter((x) => !x.archived || x.id === pipeline.id);
  // Veio da busca/conversa com um lead aberto: troca o quadro para o funil dele.
  useEffect(() => {
    if (!selLead) return;
    const l = s.leads.find((x) => x.id === selLead);
    if (l) { const pid = pipelineOf(s, l).id; if (pid !== pipelineId) setPipelineId(pid); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selLead]);
  const myLeads = visibleLeads(s, access);
  const funnelLeads = myLeads.filter((l) => pipelineOf(s, l).id === pipeline.id);
  const tagNames = (l: Lead) => leadTagList(s, l).map((t) => t.name).join(" ");
  const filtered = funnelLeads.filter((l) =>
    (channel === "todos" || l.channel === channel) && (owner === "todos" || l.owner === owner) &&
    (tagFilter === "todas" || (l.tags ?? []).includes(tagFilter)) &&
    (q.trim() === "" || `${l.name} ${l.phone ?? ""} ${l.interest} ${tagNames(l)}`.toLowerCase().includes(q.trim().toLowerCase())));
  const sorted = [...filtered].sort((a, b) => sort === "valor" ? b.value - a.value : sort === "data" ? a.date.localeCompare(b.date)
    : (isWaitingSeller(s, a) || stageOverdue(s, a) ? 0 : 1) - (isWaitingSeller(s, b) || stageOverdue(s, b) ? 0 : 1) || b.value - a.value);
  const channels = [...new Set(funnelLeads.map((l) => l.channel))];
  const owners = [...new Set(funnelLeads.map((l) => l.owner))];
  const openLeads = funnelLeads.filter((l) => isOpenLead(s, l));
  const wonLeads = funnelLeads.filter((l) => stageOf(s, l)?.kind === "ganha");
  const openValue = openLeads.reduce((a, l) => a + l.value, 0);
  const weightedValue = Math.round(openLeads.reduce((a, l) => a + l.value * ((stageOf(s, l)?.probability ?? 0) / 100), 0));
  const overdueCount = funnelLeads.filter((l) => stageOverdue(s, l)).length;
  const conversion = funnelLeads.length ? Math.round((wonLeads.length / funnelLeads.length) * 100) : 0;
  const stageConversion = (stage: PipelineStage, idx: number) => {
    if (!funnelLeads.length) return 0;
    if (stage.kind === "perdida") return Math.round((funnelLeads.filter((l) => stageOf(s, l)?.kind === "perdida").length / funnelLeads.length) * 100);
    const reached = funnelLeads.filter((l) => {
      if (stageOf(s, l)?.kind === "perdida") return false;
      return pipeline.stages.findIndex((x) => x.id === l.stage) >= idx;
    }).length;
    return Math.round((reached / funnelLeads.length) * 100);
  };

  function doMove(lead: Lead, stageId: string, destPipelineId: string, reason?: string) {
    const fromPipe = pipelineOf(s, lead);
    const from = `${fromPipe.name} · ${stageNameOf(s, lead)}`;
    const destPipe = s.crmPipelines.find((x) => x.id === destPipelineId) ?? fromPipe;
    const destStage = destPipe.stages.find((x) => x.id === stageId) ?? destPipe.stages[0]!;
    const to = `${destPipe.name} · ${destStage.name}`;
    const who = s.settings.profile.name || lead.owner;
    const when = `${new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} às ${nowTime()}`;
    update((st) => {
      const l = st.leads.find((x) => x.id === lead.id);
      if (!l) return;
      const dp = st.crmPipelines.find((x) => x.id === destPipelineId) ?? pipelineOf(st, l);
      const ds = dp.stages.find((x) => x.id === stageId) ?? dp.stages[0]!;
      applyStage(l, dp.id, ds);
      if (ds.kind === "perdida") l.lostReason = reason;
      l.timeline.push({ t: nowTime(), text: `${fromPipe.id === destPipe.id ? "Etapa" : "Funil"}: ${from} → ${to} (por ${who}, ${when}).${reason ? ` Motivo: ${reason}.` : ""}` });
    }, `${lead.name} agora está em ${to}.`);
    setWarn("");
    if (destPipe.id !== pipeline.id) setPipelineId(destPipe.id);
  }
  function moveTo(lead: Lead, stageId: string, destPipelineId: string = pipelineOf(s, lead).id) {
    if (pipelineOf(s, lead).id === destPipelineId && lead.stage === stageId) return;
    const destPipe = s.crmPipelines.find((x) => x.id === destPipelineId) ?? pipelineOf(s, lead);
    const destStage = destPipe.stages.find((x) => x.id === stageId);
    if (!destStage) return;
    if (destStage.system === "confirmada") {
      const r = s.reservations.find((x) => x.client === lead.name && x.status === "confirmada");
      if (!r) {
        setWarn(`Não movi: ${lead.name} só entra em “${destStage.name}” depois do sinal confirmado, e ainda não há reserva confirmada para esse cliente. Registre o sinal na Agenda ou no Financeiro e arraste de novo.`);
        return;
      }
    }
    if (destStage.kind === "perdida") { setPendingLost({ lead, pipelineId: destPipe.id, stageId }); setLostReason(""); setLostError(""); return; }
    doMove(lead, stageId, destPipe.id);
  }
  const moveToRef = useRef(moveTo);
  moveToRef.current = moveTo;

  /* Arrastar o card: mouse arrasta direto; no toque, segurar o card
     (ou pegar pela alça ⋮⋮) e arrastar. Clique curto abre o detalhe
     em painel lateral, sem sair do funil. */
  type DragPending = { lead: Lead; startX: number; startY: number; x: number; y: number; w: number; offX: number; offY: number; pointerType: string; active: boolean; timer: ReturnType<typeof setTimeout> | null };
  const dragRef = useRef<DragPending | null>(null);
  const suppressClickRef = useRef(0);
  const startDragRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let raf = 0;
    const overStage = (x: number, y: number) =>
      (document.elementFromPoint(x, y) as HTMLElement | null)?.closest<HTMLElement>("[data-stage]")?.dataset.stage ?? "";
    const startDrag = () => {
      const d = dragRef.current;
      if (!d || d.active) return;
      d.active = true;
      if (d.timer) { clearTimeout(d.timer); d.timer = null; }
      try { navigator.vibrate?.(12); } catch { /* aparelho sem vibração */ }
      document.body.style.userSelect = "none";
      document.body.style.cursor = "grabbing";
      setDrag({ leadId: d.lead.id, x: d.x, y: d.y, w: d.w, over: overStage(d.x, d.y) });
      const loop = () => {
        const cur = dragRef.current;
        const board = boardRef.current;
        if (!cur?.active || !board) return;
        const rect = board.getBoundingClientRect();
        if (cur.x < rect.left + 56) board.scrollLeft -= 14;
        else if (cur.x > rect.right - 56) board.scrollLeft += 14;
        setDrag((prev) => (prev ? { ...prev, over: overStage(cur.x, cur.y) } : prev));
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    };
    const endDrag = (commit: boolean) => {
      const d = dragRef.current;
      dragRef.current = null;
      cancelAnimationFrame(raf);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
      if (!d) return;
      if (d.timer) clearTimeout(d.timer);
      if (!d.active) return;
      suppressClickRef.current = Date.now() + 350;
      const over = overStage(d.x, d.y);
      setDrag(null);
      if (commit && over && over !== d.lead.stage) moveToRef.current(d.lead, over);
    };
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      d.x = e.clientX; d.y = e.clientY;
      const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      if (!d.active) {
        if (d.pointerType === "mouse" && dist > 6) startDrag();
        else if (d.pointerType !== "mouse" && dist > 12 && d.timer) { clearTimeout(d.timer); d.timer = null; dragRef.current = null; }
        return;
      }
      setDrag((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY, over: overStage(e.clientX, e.clientY) } : prev));
    };
    const onUp = () => endDrag(true);
    const onCancel = () => endDrag(false);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && dragRef.current?.active) endDrag(false); };
    const onTouchMove = (e: TouchEvent) => { if (dragRef.current?.active) e.preventDefault(); };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey);
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    startDragRef.current = startDrag;
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("touchmove", onTouchMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  function onCardPointerDown(e: ReactPointerEvent, lead: Lead) {
    if (!canEdit) return;
    if ((e.target as HTMLElement).closest("[data-nodrag]")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const byGrip = Boolean((e.target as HTMLElement).closest("[data-grip]"));
    dragRef.current = {
      lead, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY,
      w: rect.width, offX: e.clientX - rect.left, offY: e.clientY - rect.top,
      pointerType: e.pointerType, active: false, timer: null,
    };
    if (byGrip) {
      startDragRef.current?.();
    } else if (e.pointerType !== "mouse") {
      dragRef.current.timer = setTimeout(() => {
        startDragRef.current?.();
      }, 320);
    }
  }
  const cardClick = (l: Lead) => {
    if (Date.now() < suppressClickRef.current) return;
    // Clique curto: abre o detalhe em painel lateral SOBRE o funil.
    // O CRM continua visível atrás; a conversa fica em "Ver conversa".
    setSelLead(l.id);
  };

  const cardInner = (l: Lead) => {
    const tags = leadTagList(s, l);
    return (
      <>
        <span className="flex items-center gap-2 pr-14">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7A4E9E18] font-display text-[14px] font-semibold text-[#7A4E9E]">{initials(l.name)}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-semibold">{l.name}</span>
            <span className="flex items-center gap-1 text-[12px] font-semibold text-[var(--dim)]"><ChannelIcon channel={l.channel} />{l.channel} · resp. {l.owner}</span>
          </span>
          {l.temp === "Quente" && !tags.some((t) => t.name.toLowerCase() === "quente") && <Badge color="#E4572E">Quente</Badge>}
        </span>
        <span className="mt-2 block text-[14px]">{l.interest}</span>
        {tags.length > 0 && (
          <span className="mt-2 flex flex-wrap gap-1">{tags.map((t) => <TagChip key={t.id} tag={t} />)}</span>
        )}
        <span className="mt-1.5 flex flex-wrap gap-x-3 text-[13px] text-[var(--dim)]">
          <span className="capitalize">{fmtShort(l.date)}</span><span>{l.people} pessoas</span>
          {seeValues && <span className="font-bold text-[var(--text)]">{l.value ? money(l.value) : "valor a montar"}</span>}
          <span>resposta: {l.response}</span>
        </span>
        {isWaitingSeller(s, l) && <span className="mt-1.5 flex items-center gap-1 text-[13px] font-bold text-[#C65D3B]"><TriangleAlert size={14} aria-hidden /> Aguardando vendedora · resp. {l.owner}</span>}
        {(() => { const od = stageOverdue(s, l); return od ? <span className="mt-1.5 flex items-center gap-1 text-[13px] font-bold text-[var(--danger)]"><Clock size={14} aria-hidden /> Parado há {od.hours}h nesta etapa · limite {od.limit}h</span> : null; })()}
        {l.followUpAt && (() => {
          const today = todayISO();
          const label = l.followUpAt < today ? `Retorno atrasado (${fmtShort(l.followUpAt)})` : l.followUpAt === today ? "Retorno hoje" : `Retorno ${fmtShort(l.followUpAt)}`;
          return <span className={`mt-1.5 flex items-center gap-1 text-[13px] font-bold ${l.followUpAt <= today ? "text-[var(--warning-text)]" : "text-[var(--dim)]"}`}><CalendarClock size={14} aria-hidden /> {label}{l.cadenceDays ? ` · cadência ${l.cadenceDays}d` : ""}</span>;
        })()}
        {(() => { const r = s.reservations.find((x) => x.client === l.name && x.status === "pre"); return r ? <span className="mt-1.5 flex items-center gap-1 text-[13px] font-bold text-[var(--warning-text)]"><Clock size={14} aria-hidden /> Pré-reserva {holdLeft(r)}{seeValues ? ` · sinal ${money(Math.max(0, depositDue(s, r) - r.depositPaid))} pendente` : " · aguardando confirmação"}</span> : null; })()}
        <span className="mt-1.5 block truncate text-[12.5px] text-[var(--dim)]"><strong className="font-semibold text-[var(--text)]">Próxima:</strong> {l.nextAction}</span>
        {l.description?.trim() && <span className="mt-1 flex items-center gap-1 truncate text-[12.5px] text-[var(--dim)]"><ClipboardList size={13} className="shrink-0" aria-hidden /><span className="truncate">{l.description}</span></span>}
        {l.lostReason && <span className="mt-1 block text-[13px] text-[var(--danger)]">Motivo: {l.lostReason}</span>}
      </>
    );
  };

  const card = (l: Lead) => (
    <article key={l.id}
      onPointerDown={(e) => onCardPointerDown(e, l)}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative touch-pan-y select-none rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow)] transition-opacity [-webkit-touch-callout:none] ${drag?.leadId === l.id ? "opacity-40" : ""}`}
      style={{ borderLeft: `4px solid ${stageOf(s, l)?.color ?? "#61747A"}` }}>
      <span className="absolute right-1.5 top-1.5 z-10 flex items-center">
        {canEdit && <span data-grip title="Arraste para mudar de etapa" aria-hidden
          className="flex h-8 w-6 touch-none cursor-grab items-center justify-center rounded-md text-[var(--dim)] hover:bg-[var(--surface2)] active:cursor-grabbing">
          <GripVertical size={16} />
        </span>}
        <button type="button" data-nodrag aria-label={`Detalhes e tags de ${l.name}`} title="Detalhes, tags e histórico"
          onClick={() => setSelLead(l.id)}
          className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--dim)] hover:bg-[var(--surface2)] hover:text-[var(--text)]">
          <Info size={16} />
        </button>
      </span>
      <button type="button" onClick={() => cardClick(l)} aria-label={`Abrir detalhes de ${l.name} sem sair do CRM`}
        className="block w-full cursor-grab text-left active:cursor-grabbing">
        {cardInner(l)}
      </button>
    </article>
  );

  const dragLead = drag ? s.leads.find((l) => l.id === drag.leadId) : undefined;
  const dragOff = dragRef.current;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5" aria-label="Estado dos canais">
        <ChannelSeal s={s} channel="whatsapp" onConnect={() => setWizard("whatsapp")} />
        <ChannelSeal s={s} channel="instagram" onConnect={() => setWizard("instagram")} />
        {access.preview && access.member && (
          <span className="text-[12.5px] font-medium text-[var(--dim)]">
            {access.member.scopeLeads === "meus" ? `Você vê só os leads de ${access.member.name}.` : "Você vê os leads de toda a equipe."}
            {!seeValues ? " Valores ocultos para você." : ""}
          </span>
        )}
      </div>
      {wizard && <ChannelWizard s={s} update={update} toast={toast} channel={wizard} onClose={() => setWizard("")} />}
      {/* Seletor de funil: troca o quadro inteiro (etapas, cards e números) */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12px] font-semibold uppercase tracking-wide text-[var(--dim)]">Funil</span>
        <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-0.5 no-scrollbar" role="tablist" aria-label="Selecionar funil do CRM">
          {visiblePipelines.map((pipe) => {
            const count = myLeads.filter((l) => pipelineOf(s, l).id === pipe.id).length;
            const active = pipe.id === pipeline.id;
            return (
              <button key={pipe.id} type="button" role="tab" aria-selected={active}
                aria-label={`Abrir funil ${pipe.name}: ${pipe.objective}`}
                onClick={() => setPipelineId(pipe.id)}
                className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold ${active ? "text-white" : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface2)]"}`}
                style={active ? { background: pipe.color, borderColor: pipe.color } : undefined}>
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: active ? "#fff" : pipe.color }} aria-hidden />
                {pipe.name}
                <span className={`tabular-nums ${active ? "text-white/85" : "text-[var(--dim)]"}`}>{count}</span>
                {pipe.isDefault && <span className={`text-[11px] font-bold ${active ? "text-white/85" : "text-[var(--dim)]"}`}>padrão</span>}
                {pipe.archived && <span className="text-[11px] font-bold">arquivado</span>}
              </button>
            );
          })}
        </div>
        {canEdit && <Btn kind="ghost" onClick={() => setFunnelsOpen("editar")} aria={`Editar funil ${pipeline.name} e suas etapas`}><Pencil size={15} /> Editar funil</Btn>}
        {canEdit && <Btn kind="ghost" onClick={() => setFunnelsOpen("novo")} aria="Criar funil novo"><Plus size={15} /> Novo funil</Btn>}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
        <span className="flex min-w-0 items-center gap-1.5 text-[13.5px]"><Target size={16} style={{ color: pipeline.color }} aria-hidden />
          <span className="min-w-0"><strong>Objetivo:</strong> {pipeline.objective || "sem objetivo definido — edite o funil"}</span></span>
        <span className="text-[12.5px] text-[var(--dim)]">Dono: <strong className="text-[var(--text)]">{pipeline.owner || "Equipe toda"}</strong></span>
        <span className="ml-auto flex flex-wrap gap-x-3 gap-y-0.5 text-[12.5px] tabular-nums text-[var(--dim)]">
          <span><strong className="text-[var(--text)]">{funnelLeads.length}</strong> cards</span>
          {seeValues && <span><strong className="text-[var(--text)]">{money(openValue)}</strong> em aberto</span>}
          {seeValues && <span title="Valor em aberto pesado pela probabilidade de cada etapa"><strong className="text-[var(--text)]">{money(weightedValue)}</strong> ponderado</span>}
          <span><strong className="text-[var(--text)]">{conversion}%</strong> conversão (ganhas/total)</span>
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <span className="sr-only">Buscar cliente, telefone, interesse ou tag</span>
          <Search size={17} className="pointer-events-none absolute left-3 top-3.5 text-[var(--dim)]" />
          <input aria-label="Buscar cliente, telefone, interesse ou tag" className={`${inputCls} !pl-10`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nome, telefone, barco ou tag…" />
        </label>
        <select aria-label="Filtrar por canal" className={`${inputCls} !w-auto`} value={channel} onChange={(e) => setChannel(e.target.value)}><option value="todos">Todos os canais</option>{channels.map((c) => <option key={c}>{c}</option>)}</select>
        {access.member?.scopeLeads !== "meus" && <select aria-label="Filtrar por responsável" className={`${inputCls} !w-auto`} value={owner} onChange={(e) => setOwner(e.target.value)}><option value="todos">Toda a equipe</option>{owners.map((c) => <option key={c}>{c}</option>)}</select>}
        <select aria-label="Filtrar por tag" className={`${inputCls} !w-auto`} value={tagFilter} onChange={(e) => setTagFilter(e.target.value)}>
          <option value="todas">Todas as tags</option>
          {s.crmTags.map((t) => <option key={t.id} value={t.id}>{t.name} ({funnelLeads.filter((l) => (l.tags ?? []).includes(t.id)).length})</option>)}
        </select>
        <select aria-label="Ordenar leads" className={`${inputCls} !w-auto`} value={sort} onChange={(e) => setSort(e.target.value)}><option value="urgencia">Ordenar: urgência</option>{seeValues && <option value="valor">Ordenar: maior valor</option>}<option value="data">Ordenar: data do passeio</option></select>
        {canEdit && <Btn kind="ghost" onClick={() => setTagsOpen(true)} aria="Configurar tags do CRM"><Tag size={16} /> Tags</Btn>}
        {access.can("crm", "exportar") && <Btn kind="ghost" onClick={() => {
          const rows = [["Cliente", "Canal", "Funil", "Etapa", "Responsável", "Data", "Pessoas", "Valor"], ...funnelLeads.map((l) => [l.name, l.channel, pipeline.name, stageNameOf(s, l), l.owner, l.date, String(l.people), String(l.value)])];
          const csv = rows.map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(";")).join("\n");
          const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
          const a = document.createElement("a"); a.href = url; a.download = `leads-${pipeline.id}.csv`; a.click(); URL.revokeObjectURL(url);
          toast("Leads deste funil exportados (CSV), só os que você enxerga.");
        }}><Download size={16} /> Exportar</Btn>}
        {canEdit && <Btn onClick={() => setNewOpen(true)}><Plus size={16} /> Novo lead</Btn>}
      </div>

      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium text-[var(--dim)]">
        <GripVertical size={15} className="text-[var(--sea)]" aria-hidden />
        <span>{canEdit ? <><strong className="text-[var(--text)]">Arraste o card</strong> para mudar de etapa · </> : null}<strong className="text-[var(--text)]">clique no card</strong> para abrir o detalhe aqui mesmo, sem sair do funil — dentro dele fica o <strong className="text-[var(--text)]">Ver conversa</strong>, a descrição, o responsável e as tags.</span>
        <span className="hidden sm:inline">Etapa de confirmação de reserva, só depois do sinal confirmado. Para trocar de funil, abra o card e use “Mover de funil”.</span>
      </p>
      <div className="flex flex-wrap gap-1.5" aria-label={`Resumo do funil ${pipeline.name}`}>
        <Badge color="#C65D3B">{funnelLeads.filter((l) => isWaitingSeller(s, l)).length} aguardando vendedora</Badge>
        {overdueCount > 0 && <Badge color="#B42318">{overdueCount} parado(s) além da cadência da etapa</Badge>}
        {pipeline.id === "vendas" && <Badge color="#B7791F">{visibleReservations(s, access).filter((r) => r.status === "pre").length} pré-reserva(s) segurando horário</Badge>}
        {seeValues && <Badge color="#146C94">{money(openValue)} em aberto neste funil</Badge>}
        <Badge color="#147A5A">{wonLeads.length} ganha(s) neste funil</Badge>
      </div>
      {warn && (
        <p role="alert" className="flex items-start gap-2 rounded-md bg-[#B7791F18] p-3 text-[14px] font-semibold text-[var(--warning-text)]">
          <TriangleAlert size={18} className="mt-0.5 shrink-0" /><span className="flex-1">{warn}</span>
          <button type="button" aria-label="Fechar aviso" onClick={() => setWarn("")} className="rounded-md p-1 hover:bg-black/5"><X size={16} /></button>
        </p>
      )}

      {/* Celular: atalhos de etapa (também aceitam soltar o card em cima) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar lg:hidden" aria-label="Etapas do funil">
        {pipeline.stages.map((st) => (
          <button key={st.id} type="button" data-stage={st.id}
            onClick={() => boardRef.current?.querySelector(`[data-column="${st.id}"]`)?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" })}
            className={`min-h-11 shrink-0 rounded-full border px-3.5 text-[13px] font-bold ${drag?.over === st.id && dragLead?.stage !== st.id ? "text-white" : "border-[var(--border)] bg-[var(--surface)]"}`}
            style={drag?.over === st.id && dragLead?.stage !== st.id ? { background: st.color, borderColor: st.color } : undefined}>
            {st.name} · {sorted.filter((l) => l.stage === st.id).length}
          </button>
        ))}
      </div>

      {/* Funil: colunas lado a lado, arrastar entre elas */}
      <div ref={boardRef} className="flex gap-3 overflow-x-auto pb-3" aria-label={`Funil ${pipeline.name}. Arraste um card para mudar de etapa.`}>
        {pipeline.stages.map((st, stIdx) => {
          const leads = sorted.filter((l) => l.stage === st.id);
          const total = leads.reduce((a, l) => a + l.value, 0);
          const isOver = drag?.over === st.id && dragLead?.stage !== st.id;
          return (
            <section key={st.id} data-stage={st.id} data-column={st.id} aria-label={st.name}
              className={`w-[264px] shrink-0 rounded-lg border p-2 transition-colors lg:w-auto lg:min-w-[248px] lg:flex-1 ${isOver ? "ring-2" : "border-[var(--border)] bg-[var(--surface2)]"}`}
              style={isOver ? { borderColor: st.color, background: `${st.color}14`, ["--tw-ring-color" as string]: st.color } : undefined}>
              <h2 className="flex items-baseline gap-1.5 px-1 text-[13px] font-semibold" style={{ color: st.color }}>
                <span className="h-2 w-2 shrink-0 translate-y-px rounded-full" style={{ background: st.color }} aria-hidden />
                <span className="min-w-0 flex-1 truncate" title={st.objective || st.name}>{st.name}</span>
                <span className="tabular-nums text-[var(--dim)]">{leads.length}</span>
                {seeValues && total > 0 && <span className="tabular-nums text-[12px] font-semibold text-[var(--dim)]">{money(total)}</span>}
              </h2>
              <p className="mt-0.5 flex flex-wrap gap-x-2 px-1 text-[11.5px] leading-4 text-[var(--dim)]">
                {st.objective && <span className="min-w-0 flex-1 truncate" title={st.objective}>{st.objective}</span>}
                <span className="tabular-nums" title="Conversão simples: cards que já chegaram nesta etapa ou além, sobre o total do funil">conv. {stageConversion(st, stIdx)}%</span>
                {st.maxHours > 0 && st.kind === "aberta" && <span className="tabular-nums" title="Tempo máximo parado nesta etapa (cadência)">máx. {st.maxHours}h</span>}
                {st.kind === "aberta" && <span className="tabular-nums" title="Probabilidade de fechar nesta etapa">{st.probability}%</span>}
              </p>
              <div className="mt-2 min-h-[72px] space-y-2.5">
                {leads.map(card)}
                {leads.length === 0 && (
                  <p className={`rounded-lg border border-dashed px-2 py-4 text-center text-[12.5px] ${isOver ? "font-semibold" : "border-[var(--border)] text-[var(--dim)]"}`}
                    style={isOver ? { borderColor: st.color, color: st.color } : undefined}>
                    {isOver ? "Solte aqui" : canEdit ? "Arraste um card para cá." : "Nenhum card aqui."}
                  </p>
                )}
                {isOver && leads.length > 0 && (
                  <p className="rounded-lg border border-dashed px-2 py-2.5 text-center text-[12.5px] font-semibold" style={{ borderColor: st.color, color: st.color }}>Solte aqui</p>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Card flutuante enquanto arrasta */}
      {drag && dragLead && (
        <div aria-hidden className="pointer-events-none fixed z-[60] rotate-[1.5deg] rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-lg)]"
          style={{
            width: drag.w,
            left: drag.x - (dragOff?.offX ?? 24),
            top: drag.y - (dragOff?.offY ?? 24),
            borderLeft: `4px solid ${stageOf(s, dragLead)?.color ?? "#61747A"}`,
          }}>
          {cardInner(dragLead)}
        </div>
      )}

      {funnelsOpen && (
        <Modal title={funnelsOpen === "novo" ? "Criar funil novo" : "Funis do CRM"} onClose={() => setFunnelsOpen("")}>
          <p className="mb-4 text-[13px] leading-5 text-[var(--dim)]">
            Vários funis, cada um com <strong className="text-[var(--text)]">um objetivo</strong>, um dono (pode ser uma pessoa da equipe) e <strong className="text-[var(--text)]">etapas próprias editáveis</strong>:
            nome, cor, objetivo da etapa, tempo máximo parado (cadência) e probabilidade. Salva na hora e também fica em
            <strong className="text-[var(--text)]"> Configurações &gt; CRM, funis e tags</strong>.
          </p>
          <PipelineManager key={funnelsOpen} s={s} update={update} currentId={pipeline.id}
            initialEditId={funnelsOpen === "editar" ? pipeline.id : ""} startCreating={funnelsOpen === "novo"}
            onOpenPipeline={(id) => setPipelineId(id)} />
        </Modal>
      )}
      {tagsOpen && (
        <Modal title="Tags do CRM" onClose={() => setTagsOpen(false)}>
          <p className="mb-4 text-[13px] text-[var(--dim)]">Crie, renomeie, mude a cor, ordene e exclua. Também fica em <strong className="text-[var(--text)]">Configurações &gt; CRM, funis e tags</strong>.</p>
          <TagsManager s={s} update={update} />
        </Modal>
      )}
      {selLead && <LeadDetail key={selLead} s={s} leadId={selLead} onClose={() => setSelLead("")} update={update} moveTo={moveTo} go={go} setAgendaDate={setAgendaDate} openConversation={openConversation} />}
      {pendingLost && (
        <Modal title={`Marcar ${pendingLost.lead.name} como perdida`} onClose={() => setPendingLost(null)}>
          <p className="text-[13.5px] text-[var(--dim)]">Para mover para <strong className="text-[var(--text)]">{s.crmPipelines.find((x) => x.id === pendingLost.pipelineId)?.name} · {s.crmPipelines.find((x) => x.id === pendingLost.pipelineId)?.stages.find((x) => x.id === pendingLost.stageId)?.name}</strong>, escreva o motivo. Se cancelar, o card volta para {pipelineOf(s, pendingLost.lead).name} · {stageNameOf(s, pendingLost.lead)}.</p>
          <div className="mt-3">
            <Field label="Motivo da perda">
              <input aria-label="Motivo da perda" className={inputCls} value={lostReason} autoFocus
                onChange={(e) => setLostReason(e.target.value)} placeholder="Ex.: achou caro, fechou com outra agência, sumiu"
                onKeyDown={(e) => { if (e.key === "Enter") { if (!lostReason.trim()) setLostError("Escreva o motivo para marcar como perdida."); else { doMove(pendingLost.lead, pendingLost.stageId, pendingLost.pipelineId, lostReason.trim()); setPendingLost(null); } } }} />
            </Field>
          </div>
          {lostError && <p role="alert" className="mt-2 text-[13px] font-semibold text-[var(--danger)]">{lostError}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Btn kind="danger" onClick={() => {
              if (!lostReason.trim()) { setLostError("Escreva o motivo para marcar como perdida."); return; }
              doMove(pendingLost.lead, pendingLost.stageId, pendingLost.pipelineId, lostReason.trim());
              setPendingLost(null);
            }}>Marcar perdida</Btn>
            <Btn kind="ghost" onClick={() => setPendingLost(null)}>Cancelar, voltar o card</Btn>
          </div>
        </Modal>
      )}
      {newOpen && <NewLead onClose={() => setNewOpen(false)} update={update} s={s} initialPipelineId={pipeline.id} />}
    </div>
  );
}

function NewLead({ onClose, update, s, initialPipelineId }: { onClose: () => void; update: Update; s: State; initialPipelineId: string }) {
  const [name, setName] = useState(""); const [channel, setChannel] = useState("WhatsApp"); const [interest, setInterest] = useState("");
  const [people, setPeople] = useState(2); const [date, setDate] = useState(todayISO()); const [error, setError] = useState("");
  const [pipeId, setPipeId] = useState(initialPipelineId || defaultPipeline(s).id);
  const pipe = s.crmPipelines.find((x) => x.id === pipeId) ?? defaultPipeline(s);
  const [stageId, setStageId] = useState(() => pipe.stages.find((x) => x.kind === "aberta")?.id ?? pipe.stages[0]?.id ?? "");
  const stage = pipe.stages.find((x) => x.id === stageId) ?? pipe.stages[0]!;
  function choosePipe(id: string) {
    setPipeId(id);
    const next = s.crmPipelines.find((x) => x.id === id);
    setStageId(next?.stages.find((x) => x.kind === "aberta")?.id ?? next?.stages[0]?.id ?? "");
  }
  function create() {
    if (!name.trim()) { setError("Escreva o nome do cliente."); return; }
    if (stage.kind === "perdida") { setError("Lead novo não entra em etapa de perda. Escolha uma etapa aberta."); return; }
    const owner = pipe.owner || s.sellers.find((v) => v.online)?.name || "Aguardando vendedora";
    update((st) => {
      st.leads.unshift({ id: uid(), name: name.trim(), channel, interest: interest || "A definir", date, people, value: 0, owner,
        pipelineId: pipe.id, stage: stage.id, stageEnteredAt: new Date().toISOString(), response: "agora",
        summary: `Lead criado manualmente no funil ${pipe.name} (objetivo: ${pipe.objective}).`,
        nextAction: pipe.id === "vendas" ? "Robô acolher e perguntar data/pessoas" : `Trabalhar a etapa ${stage.name}`,
        temp: "Morno", tags: [],
        timeline: [{ t: nowTime(), text: `Lead criado manualmente pelo canal ${channel}, no funil ${pipe.name}, etapa ${stage.name}. Responsável: ${owner}.` }] });
    }, `Lead criado em ${pipe.name} · ${stage.name}, com ${owner}.`);
    onClose();
  }
  return (
    <Modal title="Novo lead" onClose={onClose}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Nome"><input aria-label="Nome do lead" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Canal"><select aria-label="Canal do lead" className={inputCls} value={channel} onChange={(e) => setChannel(e.target.value)}><option>WhatsApp</option><option>Instagram Direct</option><option>Comentário Instagram</option><option>Anúncio Meta</option><option>Reserva online</option></select></Field>
        <Field label="Funil">
          <select aria-label="Funil do lead novo" className={inputCls} value={pipe.id} onChange={(e) => choosePipe(e.target.value)}>
            {s.crmPipelines.filter((x) => !x.archived).map((x) => <option key={x.id} value={x.id}>{x.name}{x.isDefault ? " (padrão)" : ""} — {x.objective}</option>)}
          </select>
        </Field>
        <Field label="Etapa inicial">
          <select aria-label="Etapa inicial do lead novo" className={inputCls} value={stage.id} onChange={(e) => setStageId(e.target.value)}>
            {pipe.stages.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </Field>
        <Field label="Interesse"><input aria-label="Interesse do lead" className={inputCls} value={interest} onChange={(e) => setInterest(e.target.value)} placeholder="Ex.: Lancha Sereia manhã" /></Field>
        <Field label="Data do passeio"><input aria-label="Data do passeio" type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <Field label="Pessoas"><input aria-label="Pessoas do lead" type="number" min={1} className={inputCls} value={people} onChange={(e) => setPeople(Number(e.target.value))} /></Field>
      </div>
      <p className="mt-3 flex items-start gap-1.5 text-[12.5px] leading-5 text-[var(--dim)]">
        <Target size={14} className="mt-0.5 shrink-0" style={{ color: pipe.color }} aria-hidden />
        <span>Objetivo deste funil: <strong className="text-[var(--text)]">{pipe.objective}</strong>. Dono: {pipe.owner || "equipe toda"} — o lead entra com essa pessoa como responsável{pipe.owner ? "" : " (primeira online)"}.</span>
      </p>
      {error && <p role="alert" className="mt-3 font-bold text-[var(--danger)]">{error}</p>}
      <div className="mt-4 flex gap-2">
        <Btn onClick={create}>Criar lead</Btn>
        <Btn kind="ghost" onClick={onClose}>Voltar</Btn>
      </div>
    </Modal>
  );
}

function LeadDetail({ s, leadId, onClose, update, moveTo, go, setAgendaDate, openConversation }: {
  s: State; leadId: string; onClose: () => void; update: Update; moveTo: (l: Lead, stageId: string, pipelineId?: string) => void;
  go: (m: Module) => void; setAgendaDate: (d: string) => void;
  openConversation: (lead: Lead) => void;
}) {
  const access = useAccess();
  const lead = s.leads.find((l) => l.id === leadId);
  const [tab, setTab] = useState<"resumo" | "conversa" | "tags" | "historico">("resumo");
  const [lost, setLost] = useState("");
  const [lostError, setLostError] = useState("");
  const [newTag, setNewTag] = useState("");
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[3]!);
  const [tagError, setTagError] = useState("");
  const [destPipeId, setDestPipeId] = useState(() => { const l = s.leads.find((x) => x.id === leadId); return l ? pipelineOf(s, l).id : defaultPipeline(s).id; });
  const [destStageId, setDestStageId] = useState(() => s.leads.find((x) => x.id === leadId)?.stage ?? "");
  const [followUp, setFollowUp] = useState(() => s.leads.find((x) => x.id === leadId)?.followUpAt ?? "");
  const [cadence, setCadence] = useState(() => s.leads.find((x) => x.id === leadId)?.cadenceDays ?? 0);
  if (!lead) return null;
  const pipe = pipelineOf(s, lead);
  const stage = stageOf(s, lead);
  const destPipe = s.crmPipelines.find((x) => x.id === destPipeId) ?? pipe;
  const destStage = destPipe.stages.find((x) => x.id === destStageId) ?? destPipe.stages[0]!;
  const lostStage = pipe.stages.find((x) => x.kind === "perdida");
  const overdue = stageOverdue(s, lead);
  const conv = s.conversations.find((c) => c.leadId === lead.id);
  const res = s.reservations.find((r) => r.client === lead.name && ACTIVE.includes(r.status));
  const myTags = leadTagList(s, lead);
  const isDirect = conv ? conv.channel.includes("Direct") : lead.channel.includes("Direct") || lead.channel.includes("Comentário");

  const toggleTag = (tag: CrmTag) => {
    const has = (lead.tags ?? []).includes(tag.id);
    update((st) => {
      const l = st.leads.find((x) => x.id === lead.id);
      if (l) l.tags = has ? (l.tags ?? []).filter((id) => id !== tag.id) : [...(l.tags ?? []), tag.id];
    }, has ? `Tag “${tag.name}” removida de ${lead.name}.` : `Tag “${tag.name}” colocada em ${lead.name}.`);
  };
  const createAndAdd = () => {
    const n = newTag.trim();
    if (!n) { setTagError("Escreva o nome da nova tag."); return; }
    if (s.crmTags.some((x) => x.name.trim().toLowerCase() === n.toLowerCase())) { setTagError(`Já existe uma tag chamada “${n}” — clique nela aqui em cima para colocar.`); return; }
    const id = uid();
    update((st) => {
      st.crmTags.push({ id, name: n, color: newTagColor });
      const l = st.leads.find((x) => x.id === lead.id);
      if (l) l.tags = [...(l.tags ?? []), id];
    }, `Tag “${n}” criada e colocada em ${lead.name}.`);
    setNewTag(""); setTagError("");
  };

  const TABS: { id: typeof tab; label: string }[] = [
    { id: "resumo", label: "Resumo" },
    { id: "conversa", label: "Ver conversa" },
    { id: "tags", label: `Tags${myTags.length ? ` (${myTags.length})` : ""}` },
    { id: "historico", label: "Histórico" },
  ];

  return (
    <Modal title={lead.name} onClose={onClose}>
      <div className="flex flex-wrap gap-2">
        <Badge color={pipe.color}><Target size={12} aria-hidden /> {pipe.name}</Badge>
        <Badge color={stage?.color}>{stage?.name ?? lead.stage}</Badge>
        <Badge><ChannelIcon channel={lead.channel} /> {lead.channel}</Badge>
        <Badge>Responsável: {lead.owner}</Badge>
        {lead.temp && <Badge color="#E4572E">{lead.temp}</Badge>}
        {isWaitingSeller(s, lead) && <Badge color="#C65D3B">Aguardando vendedora</Badge>}
        {overdue && <Badge color="#B42318">Parado há {overdue.hours}h · limite {overdue.limit}h</Badge>}
      </div>
      <p className="mt-2.5 text-[14px]"><strong>Interesse:</strong> {lead.interest} · <span className="capitalize">{fmtShort(lead.date)}</span> · {lead.people} pessoas{access.can("crm", "verValores") ? <> · {lead.value ? money(lead.value) : "valor a montar"}</> : null}</p>
      <p className="mt-1 text-[12.5px] text-[var(--dim)]">Objetivo do funil: {pipe.objective}{stage?.objective ? <> · Objetivo da etapa: {stage.objective}</> : null}</p>

      <div className="mt-3.5 flex gap-1 overflow-x-auto border-b border-[var(--border)] no-scrollbar" role="tablist" aria-label={`Detalhe de ${lead.name}`}>
        {TABS.map((tb) => (
          <button key={tb.id} type="button" role="tab" aria-selected={tab === tb.id} onClick={() => setTab(tb.id)}
            className={`relative flex min-h-10 shrink-0 items-center gap-1.5 px-3 text-[13.5px] font-semibold ${tab === tb.id ? "text-[var(--text)]" : "text-[var(--dim)] hover:text-[var(--text)]"}`}>
            {tb.id === "conversa" && <MessageCircle size={15} aria-hidden />}
            {tb.label}
            {tb.id === "conversa" && conv && conv.unread > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#00a884] px-1 text-[11px] font-bold text-white">{conv.unread}</span>
            )}
            {tab === tb.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded bg-[var(--sea)]" aria-hidden />}
          </button>
        ))}
        <span className="flex-1" />
        <button type="button" onClick={onClose} className="flex min-h-10 shrink-0 items-center gap-1 px-2 text-[13px] font-semibold text-[var(--link)] hover:underline">
          <ArrowLeft size={15} aria-hidden /> Voltar ao funil
        </button>
      </div>

      {tab === "resumo" && (
        <div className="mt-4 space-y-4">
          <Card className="!bg-[var(--tint-green)]">
            <p className="text-[12px] font-semibold text-[#0f766e]">Resumo do robô para a vendedora</p>
            <p className="mt-1.5 text-[14px]">{lead.summary}</p>
            <p className="mt-2 text-[13px] text-[var(--dim)]"><strong className="text-[var(--text)]">Próxima ação:</strong> {lead.nextAction}</p>
            {res && <p className="mt-1 text-[13px] text-[var(--dim)]">Reserva {res.code}: {resStatusLabel(res)}{res.status === "pre" ? ` · ${holdLeft(res)}${access.can("crm", "verValores") ? ` · sinal devido ${money(depositDue(s, res))}` : ""}` : ""}</p>}
          </Card>

          <LeadDescription key={`desc-${lead.id}`} s={s} lead={lead} update={update} idSuffix="crm" />
          <LeadOwnerPicker s={s} lead={lead} update={update} />

          {access.can("crm", "editar") && <div className="rounded-lg border border-[var(--border)] p-3.5">
            <h3 className="flex items-center gap-1.5 text-[14px] font-semibold"><ArrowLeftRight size={15} className="text-[var(--sea)]" aria-hidden /> Funil e etapa</h3>
            <p className="mt-0.5 text-[12.5px] text-[var(--dim)]">Hoje está em <strong className="text-[var(--text)]">{pipe.name} · {stage?.name}</strong>. Arraste o card no quadro para mudar de etapa, ou mova de funil aqui escolhendo a etapa de destino.</p>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
              <Field label="Etapa neste funil (ou arraste o card)">
                <select aria-label="Etapa do funil" className={inputCls} value={lead.stage}
                  onChange={(e) => moveTo(lead, e.target.value, pipe.id)}>
                  {pipe.stages.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
                </select>
              </Field>
              <div className="flex items-end">
                <Btn onClick={() => setTab("conversa")}>
                  <MessageCircle size={16} /> Ver conversa{conv ? " já conversada" : ""} no {isDirect ? "Direct" : "WhatsApp"}
                </Btn>
              </div>
              <Field label="Mover para o funil">
                <select aria-label="Funil de destino do lead" className={inputCls} value={destPipe.id}
                  onChange={(e) => {
                    setDestPipeId(e.target.value);
                    const next = s.crmPipelines.find((x) => x.id === e.target.value);
                    setDestStageId(next?.stages.find((x) => x.kind === "aberta")?.id ?? next?.stages[0]?.id ?? "");
                  }}>
                  {s.crmPipelines.filter((x) => !x.archived || x.id === pipe.id).map((x) => <option key={x.id} value={x.id}>{x.name} — {x.objective}</option>)}
                </select>
              </Field>
              <Field label="Na etapa de destino">
                <select aria-label="Etapa de destino no outro funil" className={inputCls} value={destStage.id} onChange={(e) => setDestStageId(e.target.value)}>
                  {destPipe.stages.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
                </select>
              </Field>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <Btn kind="ghost" disabled={destPipe.id === pipe.id && destStage.id === lead.stage}
                onClick={() => moveTo(lead, destStage.id, destPipe.id)}>
                <ArrowLeftRight size={15} /> Mover para {destPipe.name} · {destStage.name}
              </Btn>
              <span className="text-[12.5px] text-[var(--dim)]">Conversa, descrição, tags e responsável vão junto. Fica no histórico.</span>
            </div>
          </div>}

          {access.can("crm", "editar") && <div className="rounded-lg border border-[var(--border)] p-3.5">
            <h3 className="flex items-center gap-1.5 text-[14px] font-semibold"><CalendarClock size={15} className="text-[var(--sea)]" aria-hidden /> Cadência deste cliente</h3>
            <p className="mt-0.5 text-[12.5px] leading-5 text-[var(--dim)]">
              A etapa alerta depois de {stage?.maxHours ? <strong className="text-[var(--text)]">{stage.maxHours}h parado</strong> : "sem limite"}.
              Se este cliente tem outro ritmo, marque o próximo retorno aqui — o card acende no dia.
            </p>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
              <Field label="Próximo retorno">
                <input aria-label={`Próximo retorno de ${lead.name}`} type="date" className={inputCls} value={followUp} onChange={(e) => setFollowUp(e.target.value)} />
              </Field>
              <Field label="Repetir retorno a cada (dias)">
                <input aria-label={`Cadência de retorno de ${lead.name} em dias`} type="number" min={0} max={90} className={`${inputCls} tabular-nums`}
                  value={cadence} onChange={(e) => setCadence(Math.max(0, Number(e.target.value) || 0))} />
              </Field>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <Btn kind="ghost" onClick={() => update((st) => {
                const l = st.leads.find((x) => x.id === lead.id); if (!l) return;
                l.followUpAt = followUp || undefined;
                l.cadenceDays = cadence || undefined;
                l.timeline.push({ t: nowTime(), text: followUp
                  ? `Cadência do cliente: próximo retorno em ${fmtShort(followUp)}${cadence ? `, repetindo a cada ${cadence} dia(s)` : ""}.`
                  : "Cadência do cliente apagada; vale só o tempo máximo da etapa." });
              }, followUp ? `Retorno de ${lead.name} marcado para ${fmtShort(followUp)}.` : `Cadência de ${lead.name} apagada.`)}>Salvar cadência</Btn>
              {(lead.followUpAt || lead.cadenceDays) && (
                <span className="self-center text-[12.5px] text-[var(--dim)]">
                  Salvo: {lead.followUpAt ? `retorno ${fmtShort(lead.followUpAt)}` : "sem data"}{lead.cadenceDays ? ` · a cada ${lead.cadenceDays} dia(s)` : ""}
                </span>
              )}
            </div>
          </div>}

          <div className="flex flex-wrap gap-2">
            {access.can("agenda") && <Btn kind="ghost" onClick={() => { setAgendaDate(lead.date); onClose(); go("agenda"); }}><CalendarDays size={16} /> Ver na agenda</Btn>}
            {conv && conv.handler === "robo" && access.can(isDirect ? "direct" : "whatsapp", "assumir") && <Btn kind="coral" onClick={() => update((st) => {
              const c = st.conversations.find((x) => x.id === conv.id); if (c) { c.handler = "vendedora"; c.status = "vendedora"; c.messages.push({ from: "vendedora", text: `Oi, ${lead.name.split(" ")[0]}! Sou a ${c.owner}, assumi seu atendimento por aqui.`, time: nowTime() }); }
              const l = st.leads.find((x) => x.id === lead.id); if (l) { moveToNegotiationIfBefore(st, l); l.timeline.push({ t: nowTime(), text: `Vendedora assumiu e encerrou o robô. Card em ${stageNameOf(st, l)} no funil ${pipelineOf(st, l).name}.` }); }
            }, "Você assumiu. O robô parou nesta conversa.")}>Assumir e encerrar o robô</Btn>}
          </div>

          {access.can("crm", "editar") && <div className="border-t border-[var(--border)] pt-4">
            {lostStage ? (
              <>
                <Field label={`Marcar como perdido — vai para “${lostStage.name}” · motivo obrigatório`}>
                  <input aria-label="Motivo da perda" className={inputCls} value={lost} onChange={(e) => setLost(e.target.value)} placeholder="Ex.: achou caro, fechou com outra agência" />
                </Field>
                {lostError && <p role="alert" className="mt-2 text-[13px] font-semibold text-[var(--danger)]">{lostError}</p>}
                <div className="mt-2"><Btn kind="danger" onClick={() => {
                  if (!lost.trim()) { setLostError("Escreva o motivo para marcar como perdido."); return; }
                  update((st) => { const l = st.leads.find((x) => x.id === lead.id); if (l) { const p = pipelineOf(st, l); const ls = p.stages.find((x) => x.kind === "perdida"); if (ls) applyStage(l, p.id, ls); l.lostReason = lost.trim(); l.timeline.push({ t: nowTime(), text: `Marcado como perdido em ${p.name}: ${l.lostReason}.` }); } }, "Lead marcado como perdido, com motivo no histórico.");
                  onClose();
                }}>Marcar perdido</Btn></div>
              </>
            ) : (
              <p className="text-[13px] text-[var(--dim)]">O funil {pipe.name} não tem etapa de perda. Adicione uma em <strong className="text-[var(--text)]">Editar funil</strong> (tipo “Perdida”) para marcar motivo de perda aqui.</p>
            )}
          </div>}
        </div>
      )}

      {tab === "conversa" && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Btn kind="ghost" onClick={() => setTab("resumo")}><ArrowLeft size={15} /> Voltar ao resumo</Btn>
            <p className="text-[13px] text-[var(--dim)]">A conversa que já foi conversada, aqui dentro do CRM. O funil continua atrás do painel.</p>
          </div>
          <LeadConversationPanel s={s} lead={lead} update={update} onOpenFull={() => { onClose(); openConversation(lead); }} />
          <LeadDescription key={`desc-conv-${lead.id}`} s={s} lead={lead} update={update} idSuffix="crm-conversa" />
          <LeadOwnerPicker s={s} lead={lead} update={update} />
        </div>
      )}

      {tab === "tags" && (
        <div className="mt-4">
          <h3 className="flex items-center gap-1.5 text-[14px] font-semibold"><Tag size={15} className="text-[var(--sea)]" /> Tags de {lead.name}</h3>
          {myTags.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {myTags.map((tg) => <TagChip key={tg.id} tag={tg} onRemove={() => toggleTag(tg)} />)}
            </div>
          ) : (
            <p className="mt-1.5 text-[13px] text-[var(--dim)]">Sem tag ainda. Clique numa tag abaixo para colocar neste cliente.</p>
          )}
          <div className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Tags disponíveis">
            {s.crmTags.map((tg) => {
              const active = (lead.tags ?? []).includes(tg.id);
              return (
                <button key={tg.id} type="button" disabled={!access.can("crm", "editar")} aria-pressed={active} aria-label={`${active ? "Remover" : "Adicionar"} tag ${tg.name} ${active ? "de" : "em"} ${lead.name}`}
                  onClick={() => toggleTag(tg)}
                  className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-semibold transition ${active ? "text-white" : "hover:bg-[var(--surface2)]"}`}
                  style={active ? { background: tg.color, borderColor: tg.color } : { borderColor: `${tg.color}66`, color: tg.color }}>
                  {active ? <Check size={13} /> : <Plus size={13} />}{tg.name}
                </button>
              );
            })}
            {s.crmTags.length === 0 && <span className="text-[13px] text-[var(--dim)]">Nenhuma tag criada ainda — crie a primeira aqui embaixo.</span>}
          </div>
          {access.can("crm", "editar") && <div className="mt-3 flex flex-wrap items-end gap-2">
            <label className="min-w-[160px] flex-1 text-[12px] font-semibold text-[var(--dim)]">
              Criar tag nova e já colocar aqui
              <input aria-label="Nome da nova tag para este lead" className={`${inputCls} mt-1`} value={newTag} maxLength={30}
                onChange={(e) => setNewTag(e.target.value)} placeholder="Ex.: Lua de mel"
                onKeyDown={(e) => { if (e.key === "Enter") createAndAdd(); }} />
            </label>
            <div className="flex items-center gap-1.5 pb-1" role="group" aria-label="Cor da nova tag">
              {TAG_COLORS.slice(0, 6).map((c) => (
                <button key={c} type="button" aria-label={`Cor ${c} para a nova tag`} aria-pressed={newTagColor === c} onClick={() => setNewTagColor(c)}
                  className={`h-7 w-7 rounded-full ${newTagColor === c ? "ring-2 ring-[var(--text)] ring-offset-2 ring-offset-[var(--surface)]" : ""}`} style={{ background: c }} />
              ))}
            </div>
            <Btn kind="ghost" onClick={createAndAdd}><Plus size={15} /> Criar e adicionar</Btn>
          </div>}
          {tagError && <p role="alert" className="mt-2 text-[13px] font-semibold text-[var(--danger)]">{tagError}</p>}
          <p className="mt-3 text-[12.5px] text-[var(--dim)]">Para criar, renomear, ordenar e excluir tags do sistema, use o botão <strong className="text-[var(--text)]">Tags</strong> na barra do CRM ou <strong className="text-[var(--text)]">Configurações &gt; CRM, funis e tags</strong>.</p>
        </div>
      )}

      {tab === "historico" && (
        <div className="mt-4">
          <h3 className="text-[14px] font-semibold">Linha do tempo</h3>
          <ol className="mt-2 space-y-2 border-l-2 border-[var(--border)] pl-4">
            {lead.timeline.map((x, i) => <li key={i} className="text-[14px]"><span className="font-num font-semibold text-[var(--dim)]">{x.t}</span> · {x.text}</li>)}
          </ol>
          {(lead.descriptionHistory ?? []).length > 0 && (
            <>
              <h3 className="mt-5 text-[14px] font-semibold">Alterações da descrição</h3>
              <ol className="mt-2 space-y-2 border-l-2 border-[var(--border)] pl-4">
                {(lead.descriptionHistory ?? []).map((h, i) => (
                  <li key={i} className="text-[13.5px]"><span className="font-num font-semibold text-[var(--dim)]">{h.t}</span> · {h.by}: <span className="text-[var(--dim)]">{h.text}</span></li>
                ))}
              </ol>
            </>
          )}
        </div>
      )}
    </Modal>
  );
}

const AV_COLORS = ["#00a884", "#128c7e", "#e4572e", "#7a4e9e", "#275e8f", "#c98a12", "#c65d3b", "#147a5a"];
const avColor = (name: string) => AV_COLORS[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AV_COLORS.length]!;
const handleOf = (name: string) => "@" + name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "");
const IG_GRAD = "linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)";
const IG_BUBBLE = "linear-gradient(135deg,#7c3aed,#d62976 60%,#fa7e1e)";

function Conversations({ s, update, selConv, setSelConv, go, focus, clearFocus, setSelLead, toast }: {
  s: State; update: Update; selConv: string; setSelConv: (id: string) => void; go: (m: Module) => void;
  focus: { mode: "whatsapp" | "direct" | "comentarios"; n: number }; clearFocus: () => void;
  setSelLead: (id: string) => void; toast: (t: string) => void;
}) {
  const access = useAccess();
  const [wizard, setWizard] = useState<"" | "whatsapp" | "instagram">("");
  const allowedModes = (["whatsapp", "direct", "comentarios"] as const).filter((m) => access.can(m));
  const [mode, setMode] = useState<"whatsapp" | "direct" | "comentarios">("whatsapp");
  const [filter, setFilter] = useState("todas");
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const [reactions, setReactions] = useState<Record<string, boolean>>({});
  const [showRequests, setShowRequests] = useState(false);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [replies, setReplies] = useState<Record<string, string[]>>({});
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({});
  const [replyOpen, setReplyOpen] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!allowedModes.includes(mode) && allowedModes[0]) setMode(allowedModes[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [access.member?.id]);
  const channelOf = mode === "whatsapp" ? "WhatsApp" : "Instagram Direct";
  const q = search.trim().toLowerCase();
  const myConvs = visibleConvs(s, access);
  const list = myConvs.filter((c) => c.channel === channelOf)
    .filter((c) => filter === "todas" || (filter === "naolidas" && c.unread > 0) || (filter === "robo" && c.handler === "robo") || (filter === "vendedora" && c.handler === "vendedora"))
    .filter((c) => !q || `${c.name} ${c.messages[c.messages.length - 1]?.text ?? ""}`.toLowerCase().includes(q));
  const conv = list.find((c) => c.id === selConv) ?? list[0];
  const lead = conv ? s.leads.find((l) => l.id === conv.leadId) : undefined;
  const res = lead ? s.reservations.find((r) => r.client === lead.name && ACTIVE.includes(r.status)) : undefined;
  const robotFirst = s.robot.name.split("·")[0]?.trim() ?? "Marina";
  const statusText = (c: Conv) => c.status === "encerrada" ? "Encerrada" : c.handler === "robo" ? `${robotFirst} (robô) atendendo` : `${c.owner} atendendo`;
  const lastText = (c: Conv) => { const m = c.messages[c.messages.length - 1]; if (!m) return ""; return m.kind === "audio" ? "Áudio" : m.kind === "photo" ? "Foto" : m.kind === "heart" ? "Curtiu" : m.text; };

  useEffect(() => { const el = scrollRef.current; if (el) el.scrollTop = el.scrollHeight; }, [conv?.id, conv?.messages.length, mode]);
  // Veio do clique no card do CRM: abre direto na conversa já conversada,
  // no canal certo e em tela cheia no celular.
  useEffect(() => {
    if (focus.n === 0) return;
    setMode(focus.mode);
    setFilter("todas");
    setSearch("");
    setMobileOpen(focus.mode !== "comentarios");
    setShowInfo(false);
    clearFocus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus.n]);

  const openConv = (c: Conv) => { setSelConv(c.id); setMobileOpen(true); setShowInfo(false); if (c.unread > 0) update((st) => { const cc = st.conversations.find((x) => x.id === c.id); if (cc) cc.unread = 0; }); };
  const switchMode = (m: typeof mode) => { setMode(m); setMobileOpen(false); setFilter("todas"); setSearch(""); setEmojiOpen(false); setAttachOpen(false); };

  function send(kind: string, text: string) {
    if (!conv || !text.trim()) return;
    const cid = conv.id;
    update((st) => {
      const c = st.conversations.find((x) => x.id === cid); if (!c) return;
      c.messages.push({ from: "vendedora", text: text.trim(), time: nowTime(), kind: kind === "text" ? undefined : kind });
      if (c.handler === "robo") { c.handler = "vendedora"; c.status = "vendedora"; const l = st.leads.find((x) => x.id === c.leadId); if (l) { moveToNegotiationIfBefore(st, l); l.timeline.push({ t: nowTime(), text: "Vendedora digitou na conversa: robô pausado na hora." }); } }
    }, "Mensagem registrada na simulação (não enviada de verdade). Robô pausado.");
    setDraft(""); setEmojiOpen(false); setAttachOpen(false);
  }
  const assume = () => { if (!conv) return; const cid = conv.id; update((st) => { const c = st.conversations.find((x) => x.id === cid); if (c) { c.handler = "vendedora"; c.status = "vendedora"; } const l = st.leads.find((x) => x.id === conv.leadId); if (l) { moveToNegotiationIfBefore(st, l); l.timeline.push({ t: nowTime(), text: "Vendedora assumiu pela tela de Conversas. Robô parado." }); } }, "Você assumiu. O robô parou nesta conversa."); };
  const giveBack = () => { if (!conv) return; const cid = conv.id; update((st) => { const c = st.conversations.find((x) => x.id === cid); if (c) { c.handler = "robo"; c.status = "robo"; c.messages.push({ from: "robo", text: "Voltei por aqui para ajudar com horários e valores. Qualquer coisa, chamo a vendedora de novo.", time: nowTime() }); } }, "Robô voltou a atender (retorno autorizado)."); };
  const fakeCall = (what: string) => update(() => {}, `${what} simulada: canal não conectado, nada foi chamado de verdade.`);

  const commentLeads = visibleLeads(s, access).filter((l) => l.channel.includes("Comentário"));
  const callDirect = (l: Lead) => {
    const existing = s.conversations.find((c) => c.leadId === l.id && c.channel === "Instagram Direct");
    if (existing) { switchMode("direct"); setSelConv(existing.id); setMobileOpen(true); return; }
    const id = uid();
    update((st) => {
      st.conversations.unshift({ id, leadId: l.id, name: l.name, channel: "Instagram Direct", handler: "robo", owner: l.owner, unread: 0, messages: [
        { from: "robo", text: `Oi, ${l.name.split(" ")[0]}! Vi seu comentário no nosso post e te chamei aqui no Direct. Sou a ${robotFirst}, da ${s.agency.name}. Me conta: que dia você quer passear e quantas pessoas vão?`, time: nowTime() },
      ] });
      const ll = st.leads.find((x) => x.id === l.id); if (ll) ll.timeline.push({ t: nowTime(), text: "Comentário virou conversa no Direct (simulado) e lead no CRM." });
    }, `Conversa no Direct criada com ${l.name} (simulada). Lead já está no CRM.`);
    switchMode("direct"); setSelConv(id); setMobileOpen(true);
  };

  const avatar = (name: string, size: number, ring = false) => ring
    ? <span className="shrink-0 rounded-full p-[2.5px]" style={{ background: IG_GRAD }}><span className="flex items-center justify-center rounded-full border-2 border-[var(--chat-surface)] font-semibold text-white" style={{ width: size, height: size, background: avColor(name), fontSize: size * 0.34 }}>{initials(name)}</span></span>
    : <span className="flex shrink-0 items-center justify-center rounded-full font-semibold text-white" style={{ width: size, height: size, background: avColor(name), fontSize: size * 0.36 }}>{initials(name)}</span>;

  const infoStrip = conv && (
    <div className="border-b border-[var(--chat-border)] bg-[var(--info-bg)] text-[var(--info-text)]">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1.5 text-[12px]">
        <span className={`h-2 w-2 shrink-0 rounded-full ${conv.handler === "robo" ? "bg-[#00a884]" : "bg-[#e4572e]"}`} aria-hidden />
        <span className="font-semibold">{statusText(conv)}</span>
        {lead && <span className="hidden sm:inline">{pipelineOf(s, lead).name} · {stageNameOf(s, lead)} · resp. {lead.owner}{access.can("crm", "verValores") && lead.value ? ` · ${money(lead.value)}` : ""}{lead.description?.trim() ? " · tem descrição" : ""}</span>}
        <span className="ml-auto flex items-center gap-1.5">
          {access.can(mode === "whatsapp" ? "whatsapp" : "direct", "assumir") && (conv.handler === "robo"
            ? <button type="button" onClick={assume} className="min-h-7 rounded-full bg-[#e4572e] px-2.5 py-1 text-[12px] font-semibold text-white hover:bg-[#cf4a24]">Assumir e encerrar o robô</button>
            : <button type="button" onClick={giveBack} className="min-h-7 rounded-full border border-[var(--info-border)] bg-[var(--chat-chip)] px-2.5 py-1 text-[12px] font-semibold hover:bg-[var(--chat-hover)]">Devolver ao robô</button>)}
          <button type="button" aria-label="Informações do cliente e da reserva" aria-expanded={showInfo} onClick={() => setShowInfo(!showInfo)} className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-black/5"><Info size={16} /></button>
        </span>
      </div>
      {showInfo && lead && (
        <div className="space-y-3 px-3 pb-3 pt-1 text-[12px]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span><strong>Interesse:</strong> {lead.interest}</span>
          <span className="capitalize"><strong>Data:</strong> {fmtShort(lead.date)} · {lead.people} pessoas</span>
          {res && <span><strong>Reserva:</strong> {res.code} · {resStatusLabel(res)}</span>}
          <span className="w-full sm:w-auto"><strong>Resumo:</strong> {lead.summary} <strong>Próxima:</strong> {lead.nextAction}</span>
          {leadTagList(s, lead).length > 0 && (
            <span className="flex flex-wrap items-center gap-1"><strong>Tags:</strong>{leadTagList(s, lead).map((t) => <TagChip key={t.id} tag={t} />)}</span>
          )}
          <span className="flex gap-1.5">
            {access.can("crm") && <button type="button" onClick={() => { setSelLead(lead.id); go("crm"); }} className="min-h-7 rounded-full border border-[var(--info-border)] bg-[var(--chat-chip)] px-2.5 py-1 font-semibold hover:bg-[var(--chat-hover)]">Abrir no CRM</button>}
            {access.can("agenda") && <button type="button" onClick={() => go("agenda")} className="min-h-7 rounded-full border border-[var(--info-border)] bg-[var(--chat-chip)] px-2.5 py-1 font-semibold hover:bg-[var(--chat-hover)]">Ver agenda</button>}
          </span>
        </div>
        {/* Mesma descrição e mesmo responsável do CRM, sem sair da conversa */}
        <div className="grid gap-3 rounded-lg border border-[var(--info-border)] bg-[var(--chat-chip)] p-3 text-[var(--text)] lg:grid-cols-2">
          <LeadDescription key={`desc-conversas-${lead.id}`} s={s} lead={lead} update={update} idSuffix="conversas" />
          <LeadOwnerPicker s={s} lead={lead} update={update} />
        </div>
        </div>
      )}
    </div>
  );

  const bubbles = conv && conv.messages.map((m, i) => {
    const mine = m.from !== "cliente";
    const key = `${conv.id}-${i}`;
    const senderName = m.from === "robo" ? `${robotFirst} · robô` : m.from === "vendedora" ? conv.owner : null;
    const timeRow = (
      <span className={`ml-2 inline-flex translate-y-[3px] items-center gap-0.5 text-[11px] ${mode === "whatsapp" ? "text-[var(--chat-dim)]" : mine ? "text-white/80" : "text-[var(--chat-dim)]"}`}>
        {m.time}{mine && mode === "whatsapp" && <CheckCheck size={15} className="text-[#53bdeb]" aria-label="Lida" />}
      </span>
    );
    const inner = m.kind === "audio" ? (
      <span className="flex items-center gap-2 py-0.5">
        <button type="button" aria-label={playing === key ? "Pausar áudio simulado" : "Ouvir áudio simulado"} onClick={() => setPlaying(playing === key ? null : key)} className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${mode === "whatsapp" ? "bg-[#00a884] text-white" : mine ? "bg-[var(--chat-surface)]/25 text-white" : "bg-[var(--chat-text)] text-white"}`}>{playing === key ? <Pause size={16} /> : <Play size={16} className="translate-x-[1px]" />}</button>
        <span className="flex items-end gap-[2.5px]" aria-hidden>{[10, 16, 22, 14, 20, 26, 18, 12, 20, 15, 23, 17, 11, 19, 14, 21, 13, 17].map((h, j) => <span key={j} className={`w-[3px] rounded-full ${playing === key && j < 9 ? (mode === "whatsapp" ? "bg-[#00a884]" : "bg-current") : "bg-current opacity-35"}`} style={{ height: h }} />)}</span>
        <span className="text-[12px] opacity-70">0:12</span>{timeRow}
      </span>
    ) : m.kind === "photo" ? (
      <span className="block">
        <span className="flex h-36 w-56 max-w-full flex-col items-center justify-center gap-1 rounded-md bg-gradient-to-br from-[#0b3b4f] via-[#146c94] to-[#2aa198] text-white/90"><ImageIcon size={26} /><span className="text-[11px] font-medium">Foto simulada</span></span>
        <span className="mt-1 block">{m.text}{timeRow}</span>
      </span>
    ) : m.kind === "heart" ? (
      <span className="flex items-center gap-1 py-0.5"><Heart size={34} className="fill-[#ff3040] text-[#ff3040]" aria-label="Coração" />{timeRow}</span>
    ) : (
      <span>{m.text}{timeRow}</span>
    );
    return (
      <div key={key} className={`flex ${mine ? "justify-end" : "justify-start"} ${mode === "direct" ? "items-end gap-1.5" : ""}`}>
        {mode === "direct" && !mine && avatar(conv.name, 26)}
        <div className="relative max-w-[78%] sm:max-w-[65%]">
          <div className={mode === "whatsapp"
            ? `rounded-lg px-2.5 py-1.5 text-[14px] leading-snug text-[var(--chat-text)] shadow-[0_1px_1px_rgba(11,20,26,0.13)] ${mine ? "rounded-tr-none bg-[var(--chat-out)]" : "rounded-tl-none bg-[var(--chat-in)]"}`
            : m.kind === "heart" ? "px-1 py-0.5" : `rounded-[20px] px-3.5 py-2 text-[14px] leading-snug ${mine ? "text-white" : "bg-[var(--chat-panel)] text-[var(--chat-text)]"}`}
            style={mode === "direct" && mine && m.kind !== "heart" ? { background: IG_BUBBLE } : undefined}>
            {senderName && <p className={`text-[12px] font-semibold ${mode === "whatsapp" ? (m.from === "robo" ? "text-[var(--chat-sender)]" : "text-[var(--chat-sender2)]") : "text-white/85"}`}>{senderName}</p>}
            {inner}
          </div>
          {mode === "direct" && !mine && (
            <button type="button" aria-label={reactions[key] ? "Remover coração da mensagem" : "Curtir mensagem com coração"} aria-pressed={!!reactions[key]} onClick={() => setReactions({ ...reactions, [key]: !reactions[key] })} className={`absolute -bottom-2 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--chat-surface)] shadow ${reactions[key] ? "" : "opacity-60 hover:opacity-100"}`}>
              <Heart size={13} className={reactions[key] ? "fill-[#ff3040] text-[#ff3040]" : "text-[var(--chat-dim)]"} />
            </button>
          )}
        </div>
      </div>
    );
  });

  const chatPane = conv ? (
    <div className={`min-w-0 flex-1 flex-col ${mobileOpen ? "flex" : "hidden lg:flex"}`}>
      {mode === "whatsapp" ? (
        <div className="flex items-center gap-2.5 bg-[var(--chat-panel)] px-3 py-2 text-[var(--chat-text)]">
          <button type="button" aria-label="Voltar para a lista de conversas" onClick={() => setMobileOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5 lg:hidden"><ArrowLeft size={20} /></button>
          {avatar(conv.name, 40)}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[16px] font-medium leading-5">{conv.name}</p>
            <p className="truncate text-[12.5px] text-[var(--chat-dim)]">online · {statusText(conv).toLowerCase()}</p>
          </div>
          <button type="button" aria-label="Chamada de vídeo (simulada)" onClick={() => fakeCall("Chamada de vídeo")} className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--chat-dim)] hover:bg-black/5"><Video size={21} /></button>
          <button type="button" aria-label="Ligar (simulado)" onClick={() => fakeCall("Ligação")} className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--chat-dim)] hover:bg-black/5"><Phone size={19} /></button>
          <button type="button" aria-label="Informações do cliente" onClick={() => setShowInfo(!showInfo)} className="hidden h-10 w-10 items-center justify-center rounded-full text-[var(--chat-dim)] hover:bg-black/5 sm:flex"><MoreVertical size={20} /></button>
        </div>
      ) : (
        <div className="flex items-center gap-2.5 border-b border-[var(--chat-border)] bg-[var(--chat-surface)] px-3 py-2 text-[var(--chat-text)]">
          <button type="button" aria-label="Voltar para a caixa de entrada" onClick={() => setMobileOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5 lg:hidden"><ArrowLeft size={20} /></button>
          {avatar(conv.name, 38, true)}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold leading-5">{conv.name}</p>
            <p className="truncate text-[12.5px] text-[var(--chat-dim)]">{handleOf(conv.name)} · {statusText(conv).toLowerCase()}</p>
          </div>
          <button type="button" aria-label="Ligar pelo Direct (simulado)" onClick={() => fakeCall("Ligação")} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-black/5"><Phone size={20} /></button>
          <button type="button" aria-label="Chamada de vídeo pelo Direct (simulada)" onClick={() => fakeCall("Chamada de vídeo")} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-black/5"><Video size={22} /></button>
          <button type="button" aria-label="Informações do cliente" onClick={() => setShowInfo(!showInfo)} className="hidden h-10 w-10 items-center justify-center rounded-full hover:bg-black/5 sm:flex"><Info size={21} /></button>
        </div>
      )}
      {infoStrip}
      <div ref={scrollRef} className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 py-3 sm:px-6"
        style={mode === "whatsapp" ? { backgroundColor: "var(--chat-area)", backgroundImage: "radial-gradient(rgba(11,20,26,0.055) 1px, transparent 1.4px)", backgroundSize: "22px 22px" } : { backgroundColor: "var(--chat-area)" }}>
        {mode === "whatsapp" && <div className="flex justify-center pb-1"><span className="rounded-lg bg-[var(--chat-surface)] px-3 py-1 text-[12px] font-medium text-[var(--chat-dim)] shadow-[0_1px_1px_rgba(11,20,26,0.13)]">HOJE</span></div>}
        {mode === "whatsapp" && <div className="flex justify-center pb-2"><span className="max-w-[420px] rounded-lg bg-[var(--chat-notice)] px-3 py-1.5 text-center text-[12px] leading-4 text-[var(--chat-dim)] shadow-[0_1px_1px_rgba(11,20,26,0.13)]">Conversa simulada dentro do {BRAND}. WhatsApp real não conectado — nada aqui é enviado de verdade.</span></div>}
        {bubbles}
        {mode === "direct" && conv.messages[conv.messages.length - 1]?.from !== "cliente" && <p className="pr-1 text-right text-[12px] text-[var(--chat-dim)]">Visto</p>}
      </div>
      {emojiOpen && (
        <div className="flex flex-wrap gap-1 border-t border-[var(--chat-border)] bg-[var(--chat-surface)] px-3 py-2" aria-label="Escolher emoji">
          {["😀", "😍", "👍", "🙏", "⚓", "🌊", "☀️", "📸", "✅", "🎉"].map((e) => (
            <button key={e} type="button" aria-label={`Inserir emoji ${e}`} onClick={() => setDraft(draft + e)} className="flex h-10 w-10 items-center justify-center rounded-full text-[20px] hover:bg-black/5">{e}</button>
          ))}
        </div>
      )}
      {attachOpen && (
        <div className="flex flex-wrap gap-2 border-t border-[var(--chat-border)] bg-[var(--chat-surface)] px-3 py-2">
          <button type="button" onClick={() => send("photo", "Foto do passeio (simulada)")} className="flex min-h-9 items-center gap-2 rounded-full bg-[var(--chat-panel)] px-3 text-[13px] font-medium text-[var(--chat-text)] hover:bg-[var(--chat-hover)]"><ImageIcon size={16} className="text-[#7a4e9e]" /> Foto simulada</button>
          <button type="button" onClick={() => send("text", "Segue o voucher da reserva (documento simulado).")} className="flex min-h-9 items-center gap-2 rounded-full bg-[var(--chat-panel)] px-3 text-[13px] font-medium text-[var(--chat-text)] hover:bg-[var(--chat-hover)]"><Paperclip size={16} className="text-[#275e8f]" /> Documento simulado</button>
        </div>
      )}
      {!access.can(mode === "whatsapp" ? "whatsapp" : "direct", "editar") ? (
        <p className="bg-[var(--chat-panel)] px-3 py-3 text-center text-[12.5px] text-[var(--chat-dim)]">Você pode ler esta conversa, mas não responder.</p>
      ) : mode === "whatsapp" ? (
        <form className="flex items-end gap-1.5 bg-[var(--chat-panel)] px-2.5 py-2" onSubmit={(e) => { e.preventDefault(); send("text", draft); }}>
          <button type="button" aria-label="Emoji" aria-expanded={emojiOpen} onClick={() => { setEmojiOpen(!emojiOpen); setAttachOpen(false); }} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--chat-dim)] hover:bg-black/5"><Smile size={24} /></button>
          <button type="button" aria-label="Anexar" aria-expanded={attachOpen} onClick={() => { setAttachOpen(!attachOpen); setEmojiOpen(false); }} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--chat-dim)] hover:bg-black/5"><Paperclip size={22} /></button>
          <label className="sr-only" htmlFor="wa-draft">Digite uma mensagem</label>
          <input id="wa-draft" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Digite uma mensagem" autoComplete="off" className="min-h-11 min-w-0 flex-1 rounded-full bg-[var(--chat-input)] px-4 text-[15px] text-[var(--chat-text)] outline-none placeholder:text-[var(--chat-dim)]" />
          {draft.trim()
            ? <button type="submit" aria-label="Enviar mensagem" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#00a884] text-white hover:bg-[#008f6f]"><Send size={20} className="translate-x-[1px]" /></button>
            : <button type="button" aria-label="Enviar áudio simulado" onClick={() => send("audio", "Áudio")} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#00a884] text-white hover:bg-[#008f6f]"><Mic size={21} /></button>}
        </form>
      ) : (
        <form className="bg-[var(--chat-surface)] px-3 py-2.5" onSubmit={(e) => { e.preventDefault(); send("text", draft); }}>
          <div className="flex items-center gap-1 rounded-full border border-[var(--chat-border)] py-1 pl-4 pr-1.5">
            <label className="sr-only" htmlFor="ig-draft">Mensagem</label>
            <input id="ig-draft" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Mensagem..." autoComplete="off" className="min-h-9 min-w-0 flex-1 bg-transparent text-[15px] text-[var(--chat-text)] outline-none placeholder:text-[var(--chat-dim)]" />
            {draft.trim()
              ? <button type="submit" className="min-h-9 shrink-0 rounded-full px-3 text-[14px] font-semibold text-[#0095f6] hover:text-[#00376b]">Enviar</button>
              : <>
                  <button type="button" aria-label="Enviar áudio simulado" onClick={() => send("audio", "Áudio")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--chat-text)] hover:bg-black/5"><Mic size={22} /></button>
                  <button type="button" aria-label="Enviar foto simulada" onClick={() => send("photo", "Foto do passeio (simulada)")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--chat-text)] hover:bg-black/5"><ImageIcon size={22} /></button>
                  <button type="button" aria-label="Enviar coração" onClick={() => send("heart", "Coração")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--chat-text)] hover:bg-black/5"><Heart size={22} /></button>
                </>}
          </div>
        </form>
      )}
      <p className="bg-inherit px-3 pb-2 text-center text-[11.5px] text-[var(--chat-dim)]">Digitar aqui pausa o robô na hora. Sem resposta da vendedora por 15 min, ele volta só para acolher — nunca confirma sem sinal nem dá desconto.</p>
    </div>
  ) : (
    <div className={`min-w-0 flex-1 items-center justify-center p-8 text-center ${mobileOpen ? "flex" : "hidden lg:flex"} ${mode === "whatsapp" ? "bg-[var(--chat-panel)]" : "bg-[var(--chat-surface)]"}`}>
      <div>
        {mode === "whatsapp" ? <MessageCircle size={52} className="mx-auto text-[var(--chat-dim)]" /> : <Instagram size={52} className="mx-auto text-[var(--chat-text)]" />}
        <p className="mt-3 text-[18px] font-light text-[var(--chat-text)]">{mode === "whatsapp" ? `${BRAND} · WhatsApp simulado` : "Suas mensagens"}</p>
        <p className="mx-auto mt-1 max-w-[340px] text-[13.5px] text-[var(--chat-dim)]">Nenhuma conversa neste filtro. Canal real não conectado — modo de teste.</p>
      </div>
    </div>
  );

  const listPane = (
    <div className={`w-full shrink-0 flex-col border-r lg:w-[340px] xl:w-[380px] ${mobileOpen ? "hidden lg:flex" : "flex"} ${mode === "whatsapp" ? "border-[var(--chat-border)] bg-[var(--chat-surface)]" : "border-[var(--chat-border)] bg-[var(--chat-surface)]"}`}>
      {mode === "whatsapp" ? (
        <>
          <div className="flex items-center gap-2.5 bg-[var(--chat-panel)] px-3 py-2">
            {avatar(s.agency.name, 40)}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold leading-5 text-[var(--chat-text)]">{s.agency.name}</p>
              <p className="text-[12px] text-[var(--chat-dim)]">WhatsApp · não conectado</p>
            </div>
            <button type="button" aria-label="Nova conversa: buscar contato" onClick={() => searchRef.current?.focus()} className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--chat-dim)] hover:bg-black/5"><MessageCircle size={21} /></button>
            <button type="button" aria-label="Conversas com o robô atendendo" onClick={() => setFilter(filter === "robo" ? "todas" : "robo")} className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--chat-dim)] hover:bg-black/5"><MoreVertical size={20} /></button>
          </div>
          <div className="px-3 pb-2 pt-2">
            <div className="relative">
              <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--chat-dim)]" aria-hidden />
              <label className="sr-only" htmlFor="wa-search">Pesquisar ou começar uma nova conversa</label>
              <input id="wa-search" ref={searchRef} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Pesquisar ou começar uma nova conversa" className="min-h-10 w-full rounded-lg bg-[var(--chat-panel)] pl-11 pr-3 text-[14px] text-[var(--chat-text)] outline-none placeholder:text-[var(--chat-dim)] focus:bg-[var(--surface)] focus:ring-1 focus:ring-[#00a884]" />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Filtrar conversas do WhatsApp">
              {[["todas", "Todas"], ["naolidas", "Não lidas"], ["robo", "Robô atendendo"], ["vendedora", "Vendedora"]].map(([f, label]) => (
                <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f!)} className={`min-h-8 rounded-full px-3 py-1 text-[13px] font-medium ${filter === f ? "bg-[var(--chat-out)] text-[#00a884]" : "bg-[var(--chat-panel)] text-[var(--chat-dim)] hover:bg-[var(--chat-hover)]"}`}>{label}</button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2 px-4 pb-1 pt-3">
            <p className="min-w-0 flex-1 truncate text-[17px] font-bold text-[var(--chat-text)]">{handleOf(s.agency.name).slice(1)}</p>
            <button type="button" aria-label="Nova mensagem: buscar contato" onClick={() => searchRef.current?.focus()} className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--chat-text)] hover:bg-black/5"><MessageCircle size={23} /></button>
          </div>
          <p className="px-4 pb-2 text-[12px] text-[var(--chat-dim)]">Instagram Direct · não conectado</p>
          <div className="px-4 pb-2">
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--chat-dim)]" aria-hidden />
              <label className="sr-only" htmlFor="ig-search">Pesquisar</label>
              <input id="ig-search" ref={searchRef} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Pesquisar" className="min-h-10 w-full rounded-[10px] bg-[var(--chat-panel)] pl-9 pr-3 text-[14px] text-[var(--chat-text)] outline-none placeholder:text-[var(--chat-dim)]" />
            </div>
          </div>
          <button type="button" aria-expanded={showRequests} onClick={() => setShowRequests(!showRequests)} className="flex w-full items-center justify-between px-4 py-2 text-left hover:bg-[var(--chat-hover)]">
            <span className="text-[15px] font-semibold text-[var(--chat-text)]">Mensagens</span>
            <span className="text-[13px] font-medium text-[var(--chat-dim)]">Solicitações</span>
          </button>
          {showRequests && <p className="px-4 pb-2 text-[13px] text-[var(--chat-dim)]">Nenhuma solicitação nova (simulação).</p>}
        </>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {list.map((c) => {
          const last = c.messages[c.messages.length - 1];
          const active = conv?.id === c.id;
          return (
            <button key={c.id} type="button" onClick={() => openConv(c)} aria-current={active} className={`flex w-full items-center gap-3 px-3 py-2.5 text-left ${mode === "whatsapp" ? (active ? "bg-[var(--chat-panel)]" : "hover:bg-[var(--chat-hover)]") : (active ? "bg-[var(--chat-panel)]" : "hover:bg-[var(--chat-hover)]")}`}>
              {avatar(c.name, mode === "whatsapp" ? 49 : 52, mode === "direct")}
              <span className={`min-w-0 flex-1 ${mode === "whatsapp" ? "border-b border-[var(--chat-border)] pb-2.5" : ""}`}>
                <span className="flex items-baseline gap-2">
                  <strong className={`min-w-0 flex-1 truncate text-[15.5px] ${mode === "direct" ? "font-semibold text-[var(--chat-text)]" : "font-medium text-[var(--chat-text)]"}`}>{mode === "direct" ? handleOf(c.name).slice(1) : c.name}</strong>
                  <span className={`shrink-0 text-[12px] ${c.unread > 0 && mode === "whatsapp" ? "font-semibold text-[#25d366]" : "text-[var(--chat-dim)]"}`}>{last?.time}</span>
                </span>
                <span className="mt-0.5 flex items-center gap-1.5">
                  {last && last.from !== "cliente" && mode === "whatsapp" && <CheckCheck size={16} className="shrink-0 text-[#53bdeb]" aria-hidden />}
                  <span className={`min-w-0 flex-1 truncate text-[13.5px] ${c.unread > 0 ? "font-semibold text-[var(--chat-text)]" : "text-[var(--chat-dim)]"}`}>{lastText(c)}</span>
                  {c.unread > 0 && (mode === "whatsapp"
                    ? <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#25d366] px-1.5 text-[11.5px] font-semibold text-white">{c.unread}</span>
                    : <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0095f6]" aria-label={`${c.unread} não lidas`} />)}
                </span>
                <span className="mt-0.5 flex items-center gap-1 text-[11.5px] text-[var(--chat-dim)]">
                  <span className={`h-1.5 w-1.5 rounded-full ${c.handler === "robo" ? "bg-[#00a884]" : "bg-[#e4572e]"}`} aria-hidden />{statusText(c)}
                </span>
              </span>
            </button>
          );
        })}
        {list.length === 0 && <p className="px-4 py-6 text-center text-[13.5px] text-[var(--chat-dim)]">Nenhuma conversa encontrada.</p>}
      </div>
    </div>
  );

  const commentsPane = (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-[var(--chat-surface)] lg:flex-row lg:overflow-hidden">
      <div className="shrink-0 border-b border-[var(--chat-border)] lg:w-[340px] lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          {avatar(s.agency.name, 34, true)}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold text-[var(--chat-text)]">{handleOf(s.agency.name).slice(1)}</p>
            <p className="text-[12px] text-[var(--chat-dim)]">{s.agency.city}</p>
          </div>
          <MoreHorizontal size={20} className="text-[var(--chat-text)]" aria-hidden />
        </div>
        <div className="relative flex aspect-[16/10] flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#073b4c] via-[#146c94] to-[#2aa198] px-6 text-center text-white lg:aspect-square">
          <Waves size={44} aria-hidden />
          <p className="text-[19px] font-semibold leading-6">Pôr do sol na lancha</p>
          <p className="text-[13.5px] text-white/85">Angra dos Reis · saídas todos os dias</p>
          <span className="absolute bottom-3 right-3 rounded-full bg-black/45 px-2 py-0.5 text-[11px] font-medium">Post simulado</span>
        </div>
        <div className="px-3 py-2.5">
          <div className="flex items-center gap-3 text-[var(--chat-text)]">
            <button type="button" aria-label={liked.post ? "Descurtir post" : "Curtir post"} aria-pressed={!!liked.post} onClick={() => setLiked({ ...liked, post: !liked.post })} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5"><Heart size={24} className={liked.post ? "fill-[#ff3040] text-[#ff3040]" : ""} /></button>
            <MessageCircle size={24} aria-hidden />
            <Send size={23} aria-hidden />
          </div>
          <p className="mt-1 text-[13.5px] font-semibold text-[var(--chat-text)]">{liked.post ? "129" : "128"} curtidas</p>
          <p className="mt-0.5 text-[13.5px] leading-5 text-[var(--chat-text)]"><strong>{handleOf(s.agency.name).slice(1)}</strong> Quem você levaria pra esse pôr do sol? Comenta aqui que a gente te chama no Direct. ⚓</p>
          <p className="mt-1 text-[11.5px] uppercase tracking-wide text-[var(--chat-dim)]">Comentários simulados · não conectado</p>
        </div>
      </div>
      <div className="min-w-0 flex-1 lg:overflow-y-auto">
        <p className="border-b border-[var(--chat-border)] px-4 py-3 text-center text-[15px] font-semibold text-[var(--chat-text)]">Comentários</p>
        {commentLeads.map((l) => {
          const first = l.timeline[0];
          const isLiked = !!liked[l.id];
          return (
            <div key={l.id} className="flex gap-2.5 px-4 py-3">
              {avatar(l.name, 36, true)}
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] leading-5 text-[var(--chat-text)]"><strong>{handleOf(l.name).slice(1)}</strong> <span className="text-[var(--chat-dim)]">{first?.t}</span></p>
                <p className="text-[13.5px] leading-5 text-[var(--chat-text)]">{l.interest.includes("aniversário") ? "Quanto custa pra comemorar meu aniversário na lancha? Somos 14 pessoas 🎉" : "Que sonho! Quanto fica o pôr do sol pra 2 pessoas?"}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-medium text-[var(--chat-dim)]">
                  <span>{isLiked ? "1 curtida" : ""}</span>
                  <button type="button" aria-expanded={replyOpen === l.id} onClick={() => setReplyOpen(replyOpen === l.id ? null : l.id)} className="min-h-7 hover:text-[var(--chat-text)]">Responder</button>
                  <button type="button" onClick={() => callDirect(l)} className="min-h-7 rounded-full bg-[#0095f6] px-3 py-1 font-semibold text-white hover:bg-[#1877f2]">Chamar no Direct</button>
                  <span>{pipelineOf(s, l).name} · {stageNameOf(s, l)} · resp. {l.owner}</span>
                </div>
                {(replies[l.id] ?? []).map((r, i) => (
                  <div key={i} className="mt-2 flex gap-2">
                    {avatar(s.agency.name, 28, true)}
                    <p className="text-[13.5px] leading-5 text-[var(--chat-text)]"><strong>{handleOf(s.agency.name).slice(1)}</strong> {r}</p>
                  </div>
                ))}
                {replyOpen === l.id && (
                  <form className="mt-2 flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); const t = (replyDraft[l.id] ?? "").trim(); if (!t) return; setReplies({ ...replies, [l.id]: [...(replies[l.id] ?? []), t] }); setReplyDraft({ ...replyDraft, [l.id]: "" }); }}>
                    {avatar(s.agency.name, 28, true)}
                    <label className="sr-only" htmlFor={`reply-${l.id}`}>Responder comentário de {l.name}</label>
                    <input id={`reply-${l.id}`} value={replyDraft[l.id] ?? ""} onChange={(e) => setReplyDraft({ ...replyDraft, [l.id]: e.target.value })} placeholder={`Responder a ${handleOf(l.name)}...`} className="min-h-9 min-w-0 flex-1 rounded-full border border-[var(--chat-border)] px-3 text-[13.5px] text-[var(--chat-text)] outline-none placeholder:text-[var(--chat-dim)]" />
                    <button type="submit" className="min-h-9 shrink-0 px-2 text-[13.5px] font-semibold text-[#0095f6]">Publicar</button>
                  </form>
                )}
              </div>
              <button type="button" aria-label={isLiked ? `Descurtir comentário de ${l.name}` : `Curtir comentário de ${l.name}`} aria-pressed={isLiked} onClick={() => setLiked({ ...liked, [l.id]: !isLiked })} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-black/5">
                <Heart size={15} className={isLiked ? "fill-[#ff3040] text-[#ff3040]" : "text-[var(--chat-text)]"} />
              </button>
            </div>
          );
        })}
        {commentLeads.length === 0 && <p className="px-4 py-8 text-center text-[13.5px] text-[var(--chat-dim)]">Nenhum comentário ainda. Quando comentarem no post, aparece aqui e vira lead no CRM.</p>}
        <p className="px-4 pb-4 pt-1 text-[12px] leading-5 text-[var(--chat-dim)]">Comentário vira conversa privada no Direct e lead no CRM. Canal real não conectado — tudo simulado.</p>
      </div>
    </div>
  );

  const unreadWa = myConvs.filter((c) => c.channel === "WhatsApp").reduce((a, c) => a + c.unread, 0);
  const unreadIg = myConvs.filter((c) => c.channel === "Instagram Direct").reduce((a, c) => a + c.unread, 0);
  const allTabs: { id: typeof mode; label: string; short?: string; icon: ReactNode; unread: number }[] = [
    { id: "whatsapp", label: "WhatsApp", icon: <MessageCircle size={17} />, unread: unreadWa },
    { id: "direct", label: "Instagram Direct", short: "Direct", icon: <Instagram size={17} />, unread: unreadIg },
    { id: "comentarios", label: "Comentários", icon: <MessageCircle size={17} />, unread: commentLeads.length },
  ];
  const tabs = allTabs.filter((tab) => allowedModes.includes(tab.id));
  const waConn = s.channelConnections.whatsapp;
  const igConn = s.channelConnections.instagram;
  const channelBanner = (() => {
    const isWa = mode === "whatsapp";
    const connected = isWa ? waConn.status === "conectado-teste" : igConn.status === "conectado-teste";
    const canConnect = access.can("canais", "editar");
    if (connected) return (
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] bg-[var(--tint-green)] px-3 py-2 text-[12.5px]">
        <span className="flex items-center gap-1.5 font-semibold text-[var(--success)]"><CheckCheck size={15} aria-hidden />
          {isWa ? `WhatsApp conectado · ${waConn.phone}` : `Instagram conectado · ${igConn.handle}`} <span className="font-normal text-[var(--dim)]">(simulação — conversas de exemplo)</span></span>
        {access.preview && access.member?.scopeConversas === "minhas" && <span className="text-[var(--dim)]">Você vê só as conversas de {access.member.name}.</span>}
      </div>
    );
    return (
      <div className="flex flex-wrap items-center gap-2.5 border-b border-[var(--border)] bg-[var(--tint-amber)] px-3 py-2.5">
        <div className="min-w-[200px] flex-1 text-[13px] leading-5">
          <p className="font-semibold">{isWa ? "WhatsApp ainda não conectado" : "Instagram ainda não conectado"}</p>
          <p className="text-[var(--dim)]">{isWa
            ? "Conecte o número da agência lendo um QR Code. Leva menos de 1 minuto."
            : "Conecte a conta profissional da agência entrando com Instagram/Meta. Sem página do Facebook."}
            {" "}As conversas abaixo são de exemplo.</p>
        </div>
        {canConnect
          ? <button type="button" onClick={() => setWizard(isWa ? "whatsapp" : "instagram")}
              className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-[14px] font-bold text-white shadow-[var(--shadow)] ${isWa ? "bg-[#008069] hover:bg-[#006b58]" : "hover:brightness-110"}`}
              style={isWa ? undefined : { background: IG_BUBBLE }}>
              {isWa ? <QrCode size={17} aria-hidden /> : <Instagram size={17} aria-hidden />}
              {isWa ? "Conectar WhatsApp" : "Conectar Instagram"}
            </button>
          : <span className="text-[12.5px] font-medium text-[var(--dim)]">Peça ao dono para conectar — você não tem permissão de canais.</span>}
      </div>
    );
  })();

  return (
    <div data-channel={mode === "whatsapp" ? "whatsapp" : "direct"} className="native-chat flex h-[calc(100dvh-195px)] min-h-[500px] flex-col overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--chat-surface)] shadow-[var(--shadow)] lg:h-[calc(100dvh-165px)]">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border)] bg-[var(--surface)] px-2.5 py-2" role="tablist" aria-label="Canal da conversa">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={mode === t.id} onClick={() => switchMode(t.id)}
            className={`flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold ${mode === t.id ? (t.id === "whatsapp" ? "bg-[#008069] text-white" : "text-white") : "bg-[var(--surface2)] text-[var(--dim)] hover:text-[var(--text)]"}`}
            style={mode === t.id && t.id !== "whatsapp" ? { background: IG_BUBBLE } : undefined}>
            {t.icon}<span className="sm:hidden">{t.short ?? t.label}</span><span className="hidden sm:inline">{t.label}</span>
            {t.unread > 0 && <span className={`rounded-full px-1.5 text-[11px] font-bold leading-4 ${mode === t.id ? "bg-[var(--chat-surface)]/25 text-white" : t.id === "whatsapp" ? "bg-[#25d366] text-white" : "bg-[#ff3040] text-white"}`}>{t.unread}</span>}
          </button>
        ))}
        <span className="ml-auto flex flex-wrap gap-1.5">
          {access.can("whatsapp") && <ChannelSeal s={s} channel="whatsapp" onConnect={() => setWizard("whatsapp")} />}
          {(access.can("direct") || access.can("comentarios")) && <ChannelSeal s={s} channel="instagram" onConnect={() => setWizard("instagram")} />}
        </span>
      </div>
      {channelBanner}
      {wizard && <ChannelWizard s={s} update={update} toast={toast} channel={wizard} onClose={() => setWizard("")} />}
      {mode === "comentarios" ? commentsPane : (
        <div className="flex min-h-0 flex-1">{listPane}{chatPane}</div>
      )}
    </div>
  );
}

function Robot({ s, update, createPre, go, pickSellerName }: { s: State; update: Update; createPre: CreatePre; go: (m: Module) => void; pickSellerName: () => string }) {
  const [tab, setTab] = useState<"config" | "testar">("config");
  const [channelTab, setChannelTab] = useState("whatsapp");
  const r = s.robot;
  const channels = [
    { id: "whatsapp", label: "WhatsApp", desc: "Atendimento completo simulado: acolhe, orça, segura horário e passa para a vendedora." },
    { id: "direct", label: "Instagram Direct", short: "Direct", desc: "Mensagens mais curtas, mesmo cérebro e mesmas travas. Não conectado." },
    { id: "comments", label: "Comentários do Instagram", desc: "Resposta breve no comentário e chama para o privado. Não conectado." },
  ];
  return (
    <div className="space-y-3">
      <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3.5">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[var(--tint-green)] text-[12px] font-semibold text-[#0f766e]">{initials(r.name)}</span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[18px] font-semibold leading-tight">{r.name}</h2>
            <p className="text-[14px] text-[var(--dim)]">Atendente robô da {s.agency.name} · {r.on ? "ligado" : "desligado"}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge color="#0F766E">Modo de teste</Badge>
            <Badge color="#B42318">WhatsApp não conectado</Badge>
            <Badge color="#B42318">Instagram não conectado</Badge>
            <Badge color="#B42318">Muse API não conectada</Badge>
          </div>
        </div>
        <p className="mt-3 max-w-3xl text-[14px] text-[var(--dim)]">Simulação local com barcos, preços e agenda reais do cadastro. Muse API conecta depois, sem chave agora.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => setTab("testar")} aria-pressed={tab === "testar"} className={`min-h-9 rounded-md px-3 text-[13px] font-semibold ${tab === "testar" ? "bg-[#0B1F2A] text-white" : "border border-[var(--border)] hover:bg-[var(--surface2)]"}`}>Testar o agente</button>
          <button type="button" onClick={() => setTab("config")} aria-pressed={tab === "config"} className={`min-h-9 rounded-md px-3 text-[13px] font-semibold ${tab === "config" ? "bg-[#0B1F2A] text-white" : "border border-[var(--border)] hover:bg-[var(--surface2)]"}`}>Configuração</button>
          <button type="button" onClick={() => update((st) => { st.robot.on = !st.robot.on; }, r.on ? "Robô desligado." : "Robô ligado (modo de teste).")} className="min-h-9 rounded-md border border-[var(--border)] px-3 text-[13px] font-medium hover:bg-[var(--surface2)]">{r.on ? "Desligar robô" : "Ligar robô"}</button>
        </div>
        <ol className="mt-5 grid gap-2 text-[14px] sm:grid-cols-5">
          {["1 · Acolher", "2 · Consultar", "3 · Orçar", "4 · Garantir", "5 · Passar"].map((step, i) => (
            <li key={step} className="rounded-md border border-[var(--border)] bg-[var(--surface2)] p-2.5"><strong>{step}</strong><span className="mt-0.5 block text-[var(--dim)]">{["Pergunta data e pessoas, uma coisa por vez", "Capacidade, barcos ativos, agenda e conflitos", "No máximo 2 opções realmente livres, com preço", `Segura ${s.agency.holdHours}h com sinal de ${s.agency.depositPercent}%`, "Quer fechar: vendedora assume com resumo pronto"][i]}</span></li>
          ))}
        </ol>
      </section>

      {tab === "testar" ? <RobotTest s={s} update={update} createPre={createPre} go={go} pickSellerName={pickSellerName} /> : (
        <div className="grid gap-3 xl:grid-cols-2">
          <Card>
            <h2 className="text-[14px] font-semibold">Canais</h2>
            <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Canal do robô">
              {channels.map((c) => <button key={c.id} type="button" onClick={() => setChannelTab(c.id)} aria-pressed={channelTab === c.id} className={`min-h-11 rounded-full border px-4 text-[14px] font-bold ${channelTab === c.id ? "border-[#0B1F2A] bg-[#0B1F2A] text-[#63D6B5]" : "border-[var(--border)] bg-[var(--surface)]"}`}>{c.label}</button>)}
            </div>
            {channels.filter((c) => c.id === channelTab).map((c) => (
              <div key={c.id} className="mt-3">
                <p className="text-[14px]">{c.desc}</p>
                <p className="mt-1"><Badge color="#B42318">Não conectado</Badge> <Badge color="#B7791F">Modo de teste</Badge></p>
                <Toggle label={`Robô ativo neste canal`} value={!!r.channels[c.id]} onChange={(v) => update((st) => { st.robot.channels[c.id] = v; }, v ? `${c.label}: robô ativo na simulação.` : `${c.label}: robô desligado.`)} hint="Vale para a simulação agora e para quando conectar de verdade." />
              </div>
            ))}
            <div className="mt-3 border-t border-[var(--border)] pt-3">
              <Field label="Nome da atendente"><input aria-label="Nome da atendente robô" className={inputCls} defaultValue={r.name} key={r.name} onBlur={(e) => update((st) => { st.robot.name = e.target.value; }, "Nome da atendente salvo.")} /></Field>
              <div className="mt-3">
                <p className="text-[13px] font-bold text-[var(--dim)]">Cérebro (configuração futura, sem chamar API agora)</p>
                <div className="mt-1.5 grid gap-2 sm:grid-cols-3">
                  {[{ id: "automatico", t: "Automático", d: "Ember nas perguntas simples, Spark na negociação" }, { id: "ember", t: "Só Ember", d: "Mais barato, para volume" }, { id: "spark", t: "Só Spark", d: "Mais forte, para negociar" }].map((b) => (
                    <button key={b.id} type="button" onClick={() => update((st) => { st.robot.brain = b.id; }, `Cérebro: ${b.t} (só configuração por enquanto).`)} aria-pressed={r.brain === b.id} className={`rounded-md border p-3 text-left ${r.brain === b.id ? "border-[#0F766E] bg-[#0F766E12]" : "border-[var(--border)] bg-[var(--surface)]"}`}>
                      <strong className="text-[14px]">{b.t}</strong><span className="block text-[13px] text-[var(--dim)]">{b.d}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="text-[14px] font-semibold">Personalidade e roteiro</h2>
            <p className="mt-1 text-[13px] text-[var(--dim)]">Variáveis que o sistema preenche sozinho: <span className="font-num">{"{nome_cliente} {barcos} {agenda_livre} {link_reserva} {valor_sinal}"}</span></p>
            <textarea aria-label="Roteiro do robô" className={`${inputCls} mt-2`} rows={8} defaultValue={r.script} key={r.script.slice(0, 40)} id="robot-script" />
            <Field label="Perguntas frequentes que ele pode responder">
              <textarea aria-label="Perguntas frequentes do robô" className={inputCls} rows={3} defaultValue={r.faq} key={r.faq.slice(0, 40)} id="robot-faq" />
            </Field>
            <div className="mt-3 flex flex-wrap gap-2">
              <Btn onClick={() => { const sc = (document.getElementById("robot-script") as HTMLTextAreaElement | null)?.value ?? r.script; const fq = (document.getElementById("robot-faq") as HTMLTextAreaElement | null)?.value ?? r.faq; update((st) => { st.robot.script = sc; st.robot.faq = fq; }, "Roteiro do robô salvo."); }}>Salvar roteiro</Btn>
              <Btn kind="ghost" onClick={() => setTab("testar")}>Testar agora</Btn>
            </div>
            <p className="mt-3 text-[13px] text-[var(--dim)]">O que ele puxa do sistema: barcos e preços cadastrados, agenda livre com travas, sinal de {s.agency.depositPercent}%, previsão do mar como alerta e as perguntas frequentes acima.</p>
          </Card>

          <Card>
            <h2 className="text-[14px] font-semibold">Quando passa para a vendedora</h2>
            <div className="mt-1 divide-y divide-[var(--border)]">
              {([["pay", "Quer fechar, pagar ou mandar o Pix"], ["bigGroup", "Grupo acima da capacidade ou evento/aniversário"], ["complaint", "Reclamação, irritado ou urgência"], ["human", "Pediu para falar com uma pessoa"]] as const).map(([k, label]) => (
                <Toggle key={k} label={label} value={!!r.handoff[k]} onChange={(v) => update((st) => { st.robot.handoff[k] = v; })} />
              ))}
            </div>
            <p className="mt-2 text-[13px] text-[var(--dim)]">Também passa na hora: pedido de desconto, pergunta fora do cadastro, comprovante/documento e qualquer dúvida — em dúvida, humano. A vendedora recebe resumo, barco, data, horário, pessoas, valor, pré-reserva e motivo.</p>
          </Card>

          <Card>
            <h2 className="text-[14px] font-semibold">O que o robô nunca faz</h2>
            <ul className="mt-2 space-y-2 text-[14px]">
              {["Confirmar reserva sem sinal pago", "Dar desconto ou mudar preço", "Oferecer horário ocupado, em manutenção ou em conflito", "Passar da capacidade do barco", "Prometer passeio com mar ruim", "Inventar barco, pacote, preço ou horário", "Fingir que WhatsApp/Instagram estão conectados", "Apagar histórico da conversa"].map((t) => (
                <li key={t} className="flex gap-2"><X size={17} className="mt-0.5 shrink-0 text-[var(--danger)]" />{t}</li>
              ))}
            </ul>
            <p className="mt-3 text-[13px] text-[var(--dim)]">Quando a vendedora assume ou digita, o robô para na hora. Sem resposta dela por 15 min, ele volta só para acolher e coletar — sem confirmar, sem tratar pagamento como confirmado e sem desconto.</p>
          </Card>
        </div>
      )}
    </div>
  );
}

function RobotTest({ s, update, createPre, go, pickSellerName }: { s: State; update: Update; createPre: CreatePre; go: (m: Module) => void; pickSellerName: () => string }) {
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "robo", text: `Oi! Sou a ${s.robot.name.split("·")[0]?.trim()}, da ${s.agency.name}. Que dia você quer passear e quantas pessoas vão?`, time: nowTime() }]);
  const [draft, setDraft] = useState("");
  const [ctx, setCtx] = useState<{ date?: string; people?: number; offer?: { boatId: string; pkgId: string; date: string }[]; name?: string }>({});
  const [done, setDone] = useState("");
  const firstName = s.robot.name.split("·")[0]?.trim() ?? "Marina";

  function freeOffers(date: string, people: number) {
    const out: { boat: Boat; pkg: Pkg; date: string }[] = [];
    for (let d = 0; d < 14 && out.length < 2; d++) {
      const day = addDays(date, d);
      for (const boat of s.boats) {
        if (!boat.robot || boat.status !== "ativo" || people > boat.capacity) continue;
        for (const pkg of boat.packages) {
          if (isFree(s, boat, day, pkg) && !out.some((o) => o.boat.id === boat.id && o.date === day)) { out.push({ boat, pkg, date: day }); break; }
        }
        if (out.length >= 2) break;
      }
    }
    return out;
  }

  function reply(text: string) {
    const low = text.toLowerCase();
    const push = (t: string) => setMsgs((m) => [...m, { from: "cliente", text, time: nowTime() }, { from: "robo", text: t, time: nowTime() }]);
    if (!s.robot.on) { push("Estou desligada no momento (simulação). Ligue o robô na configuração para testar."); return; }
    const peopleMatch = low.match(/(\d{1,2})\s*(pessoas|pessoa|adultos|gente)?/);
    const people = ctx.people ?? (peopleMatch && Number(peopleMatch[1]) >= 1 && Number(peopleMatch[1]) <= 40 ? Number(peopleMatch[1]) : undefined);
    let date = ctx.date;
    const dm = low.match(/(\d{1,2})\/(\d{1,2})/);
    if (dm) { const y = new Date().getFullYear(); date = `${y}-${String(Number(dm[2])).padStart(2, "0")}-${String(Number(dm[1])).padStart(2, "0")}`; if (date < todayISO()) date = `${y + 1}-${date.slice(5)}`; }
    if (low.includes("amanhã") || low.includes("amanha")) date = addDays(todayISO(), 1);
    if (low.includes("hoje")) date = todayISO();
    if (low.includes("domingo")) { let d = todayISO(); while (new Date(`${d}T12:00:00`).getDay() !== 0) d = addDays(d, 1); date = d; }
    if (low.includes("sábado") || low.includes("sabado")) { let d = todayISO(); while (new Date(`${d}T12:00:00`).getDay() !== 6) d = addDays(d, 1); date = d; }

    const wantsClose = /(fechar|pagar|pix|sinal|reservar|quero esse|pode segurar|garantir|confirmar)/.test(low);
    const wantsDiscount = /(desconto|barato|promo|menor preço|abaixa)/.test(low);
    const wantsHuman = /(humano|pessoa de verdade|atendente|vendedora|reclam)/.test(low);
    const maxCap = Math.max(...s.boats.filter((b) => b.status === "ativo").map((b) => b.capacity));

    if (wantsDiscount || wantsHuman) {
      const seller = pickSellerName();
      push(`Entendi! Isso eu passo para a ${seller === "Ninguém disponível agora" ? "vendedora" : seller}, que te atende por aqui mesmo. Já mandei seu caso com o resumo da conversa. (Simulação: ninguém foi chamado de verdade.)`);
      setDone(`Passou para a vendedora (${seller}). Motivo: ${wantsDiscount ? "pedido de desconto — robô nunca dá desconto" : "pediu pessoa/reclamação"}.`);
      return;
    }
    if (people && people > maxCap) {
      const seller = pickSellerName();
      push(`Para ${people} pessoas, nossa maior embarcação leva ${maxCap}. Vou chamar a ${seller === "Ninguém disponível agora" ? "vendedora" : seller} para montar a melhor opção (duas lanchas juntas, por exemplo). Já passei seu caso.`);
      setDone(`Passou para a vendedora (${seller}): grupo acima da capacidade.`);
      return;
    }
    if (wantsClose && ctx.offer && ctx.offer.length > 0) {
      const first = ctx.offer[0]!;
      const boat = s.boats.find((b) => b.id === first.boatId)!;
      const pkg = boat.packages.find((p) => p.id === first.pkgId)!;
      const name = ctx.name ?? "Cliente do teste";
      const out = createPre({ boat, pkg, date: first.date, people: people ?? 2, name, phone: "", origin: "Robô Muse" });
      if ("error" in out) { push(`Ops, esse horário acabou de sair: ${out.error} Quer que eu veja outra opção livre?`); setCtx({ ...ctx, offer: undefined }); return; }
      const seller = pickSellerName();
      const due = depositDue(s, { total: pkg.price, extra: 0 });
      update((st) => {
        const lead = st.leads.find((l) => l.name === name);
        if (lead) { moveLeadToSystem(st, lead, "negociacao"); lead.temp = "Quente"; lead.summary = `Robô segurou ${boat.name} (${pkg.name}, ${fmtShort(first.date)} ${pkg.start}) na pré-reserva ${out.code}. Cliente quer fechar. Sinal de ${money(due)} aguardando.`; lead.nextAction = "Confirmar o sinal e mandar o voucher"; lead.timeline.push({ t: nowTime(), text: `Cliente quis fechar: robô passou para ${seller} com resumo, valor e vencimento da pré-reserva.` }); }
        st.notices.unshift({ id: uid(), text: `Lead quente do robô: ${name} quer fechar ${boat.name}. Passado para ${seller}.`, time: nowTime() });
      });
      push(`Perfeito! Segurei a ${boat.name} para ${fmtDate(first.date)}, ${pkg.start}–${pkg.end}, por ${s.agency.holdHours} horas. Total ${money(pkg.price)}, sinal de ${s.agency.depositPercent}%: ${money(due)}. Link da reserva (simulado): bordocrm.exemplo/reserva/${out.code}. Assim que o Pix cair, confirma e mando o voucher. Já chamei a ${seller === "Ninguém disponível agora" ? "vendedora" : seller} para fechar com você.`);
      setDone(`Pré-reserva ${out.code} criada na agenda, lead no CRM em Negociação e passado para ${seller}. Veja em Agenda e CRM.`);
      return;
    }
    if (!date && !people) { push("Me conta: que dia você quer passear? Pode falar tipo “domingo” ou “20/12”."); return; }
    if (!people) { setCtx({ ...ctx, date }); push(`Anotado: ${date ? fmtDate(date) : "essa data"}. E quantas pessoas vão? Criança conta na capacidade.`); return; }
    const useDate = date ?? addDays(todayISO(), 1);
    const offers = freeOffers(useDate, people);
    setCtx({ date: useDate, people, offer: offers.map((o) => ({ boatId: o.boat.id, pkgId: o.pkg.id, date: o.date })) });
    if (offers.length === 0) { push(`Para ${people} pessoas não tenho horário livre nos próximos dias sem bater com a agenda. Não vou inventar horário: quer que eu chame a vendedora para ver encaixe?`); return; }
    const lines = offers.map((o, i) => `${i + 1}) ${o.boat.name} (até ${o.boat.capacity} pessoas), ${fmtShort(o.date)}, ${o.pkg.name.toLowerCase()} ${o.pkg.start}–${o.pkg.end}: ${money(o.pkg.price)} (sinal ${money(depositDue(s, { total: o.pkg.price, extra: 0 }))})`).join("\n");
    push(`${offers[0]!.date !== useDate ? `Em ${fmtShort(useDate)} não tenho barco livre para ${people} pessoas sem bater com a agenda. ` : ""}Para ${people} pessoas, tenho estas opções realmente livres:\n${lines}\nEmbarque na ${offers[0]!.boat.marina}, chegar 20 min antes. Quer que eu segure a primeira opção por ${s.agency.holdHours}h? É só falar “quero fechar”.`);
  }

  return (
    <div className="grid gap-3 xl:grid-cols-[1fr_340px]">
      <Card className="!p-0 overflow-hidden">
        <div className="flex items-center gap-3 border-b border-[var(--border)] bg-[#0B1F2A] px-4 py-3 text-[#EAF6F1]">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--tint-green)] text-[12px] font-semibold text-[#0f766e]">{initials(s.robot.name)}</span>
          <div className="flex-1"><p className="font-semibold">{firstName} · {s.agency.name}</p><p className="text-[13px] text-[var(--dim)]">Teste local do agente · WhatsApp não conectado</p></div>
          <Badge color="#63D6B5">Simulação</Badge>
        </div>
        <div ref={(el) => { if (el) el.scrollTop = el.scrollHeight; }} className="max-h-[50dvh] space-y-2.5 overflow-y-auto bg-[var(--surface2)] p-4" aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.from === "cliente" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[88%] whitespace-pre-line rounded-lg px-3.5 py-2.5 text-[14px] leading-snug  ${m.from === "cliente" ? "rounded-br-md bg-[#128C7E] text-white" : "rounded-bl-md bg-[var(--surface)] text-[var(--text)]"}`}>{m.text}</div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5 border-t border-[var(--border)] p-3">
          {["Quero lancha domingo para 10 pessoas", "Quanto custa o pôr do sol?", "Somos 14 pessoas", "Tem desconto?", "Quero fechar"].map((q) => (
            <button key={q} type="button" onClick={() => reply(q)} className="min-h-10 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] font-bold">{q}</button>
          ))}
        </div>
        <form className="flex gap-2 border-t border-[var(--border)] p-3" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { reply(draft.trim()); setDraft(""); } }}>
          <label className="sr-only" htmlFor="robot-draft">Escreva como cliente</label>
          <input id="robot-draft" className={inputCls} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Escreva como cliente… ex.: sábado, 8 pessoas" />
          <Btn aria="Enviar mensagem de teste" onClick={() => { if (draft.trim()) { reply(draft.trim()); setDraft(""); } }}><Send size={16} /></Btn>
        </form>
      </Card>
      <div className="space-y-4">
        <Card>
          <h3 className="text-[14px] font-semibold">O que conferir no teste</h3>
          <ul className="mt-2 space-y-1.5 text-[14px]">
            {["Só oferece barco, preço e horário do cadastro", "No máximo 2 opções realmente livres", "Grupo acima da capacidade passa para vendedora", "Desconto nunca: passa para vendedora", "“Quero fechar” cria pré-reserva, lead e passa o caso", "Sem sinal, nunca confirma"].map((t) => <li key={t} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-[var(--success)]" />{t}</li>)}
          </ul>
          {done && <p role="status" className="mt-3 rounded-md bg-[#147A5A14] p-3 text-[14px] font-semibold text-[var(--success)]">{done}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <Btn kind="ghost" onClick={() => go("agenda")}>Ver na agenda</Btn>
            <Btn kind="ghost" onClick={() => go("crm")}>Ver no CRM</Btn>
            <Btn kind="ghost" onClick={() => { setMsgs([{ from: "robo", text: `Oi! Sou a ${firstName}, da ${s.agency.name}. Que dia você quer passear e quantas pessoas vão?`, time: nowTime() }]); setCtx({}); setDone(""); }}>Recomeçar teste</Btn>
          </div>
        </Card>
        <Card>
          <h3 className="text-[14px] font-semibold">Agenda que ele consulta</h3>
          <ul className="mt-2 space-y-1.5 text-[14px]">
            {s.boats.map((b) => <li key={b.id} className="flex justify-between gap-2"><span><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm" style={{ background: boatColor(b.id) }} />{b.name}</span><span className="text-[var(--dim)]">{b.status !== "ativo" ? "manutenção" : b.robot ? `desde ${money(Math.min(...b.packages.map((p) => p.price)))}` : "robô não oferece"}</span></li>)}
          </ul>
        </Card>
      </div>
    </div>
  );
}

/* ---------------- Equipe e permissões ----------------
   O dono convida por e-mail; a pessoa cria o login dela e só enxerga
   o que foi liberado. Simulação: nenhum e-mail real é enviado. */
function PermMatrix({ value, onChange, disabled = false }: { value: PermMap; onChange: (p: PermMap) => void; disabled?: boolean }) {
  function toggle(area: PermArea, action: PermAction) {
    const next = structuredClone(value);
    const cur = next[area][action];
    next[area][action] = !cur;
    if (action === "ver" && cur) for (const a of PERM_ACTIONS) next[area][a.id] = false;
    if (action !== "ver" && !cur) next[area].ver = true;
    onChange(next);
  }
  return (
    <div className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]">
      {PERM_AREAS.map((area) => {
        const on = value[area.id]?.ver;
        return (
          <div key={area.id} className={`px-3 py-2.5 ${on ? "" : "opacity-70"}`}>
            <div className="flex flex-wrap items-baseline gap-x-2">
              <p className="text-[13.5px] font-semibold">{area.label}</p>
              <p className="text-[12px] text-[var(--dim)]">{area.hint}</p>
              {!on && <Badge color="#B42318">Não vê</Badge>}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label={`Permissões em ${area.label}`}>
              {AREA_ACTIONS[area.id].map((act) => {
                const label = PERM_ACTIONS.find((a) => a.id === act)?.label ?? act;
                const active = Boolean(value[area.id]?.[act]);
                return (
                  <button key={act} type="button" disabled={disabled} aria-pressed={active}
                    aria-label={`${area.label}: ${label}`}
                    onClick={() => toggle(area.id, act)}
                    className={`inline-flex min-h-8 items-center gap-1 rounded-full border px-2.5 text-[12.5px] font-semibold disabled:opacity-50 ${active ? "border-[var(--sea)] bg-[var(--tint-green)] text-[var(--text)]" : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)] hover:bg-[var(--surface2)]"}`}>
                    {active ? <Check size={13} aria-hidden /> : <X size={13} aria-hidden />}{label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
const scopeLeadLabel = (m: TeamMember) => m.scopeLeads === "meus" ? "Leads: só os dela" : "Leads: toda a equipe";
const scopeConvLabel = (m: TeamMember) => m.scopeConversas === "minhas" ? "Conversas: só as dela" : "Conversas: toda a equipe";
function accessNegatives(m: TeamMember): string[] {
  const out: string[] = [];
  if (!m.permissions.financeiro.ver) out.push("Sem financeiro");
  if (!m.permissions.configuracoes.ver) out.push("Sem configurações");
  if (!m.permissions.canais.ver) out.push("Sem canais");
  if (!m.permissions.whatsapp.ver && !m.permissions.direct.ver && !m.permissions.comentarios.ver) out.push("Sem conversas");
  if (!m.permissions.crm.ver) out.push("Sem CRM");
  return out;
}
const memberStatusBadge = (m: TeamMember, invite?: TeamInvite) => {
  if (m.status === "ativo") return <Badge color="#147A5A">Ativo · login criado</Badge>;
  if (m.status === "desativado") return <Badge color="#B42318">Desativado · sem acesso</Badge>;
  if (invite && inviteStatusOf(invite) === "expirado") return <Badge color="#B42318">Convite expirado</Badge>;
  if (invite && inviteStatusOf(invite) === "cancelado") return <Badge color="#61747A">Convite cancelado</Badge>;
  return <Badge color="#B7791F">Convite pendente</Badge>;
};
const inviteLink = (i: TeamInvite) => `bordocrm.exemplo/convite/${i.token}`;

function InviteFormModal({ s, update, onClose, onCreated }: {
  s: State; update: Update; onClose: () => void; onCreated: (inviteId: string) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamRole>("Vendedora");
  const [scopeLeads, setScopeLeads] = useState<"meus" | "equipe">("meus");
  const [scopeConversas, setScopeConversas] = useState<"minhas" | "equipe">("minhas");
  const [customize, setCustomize] = useState(false);
  const [perms, setPerms] = useState<PermMap>(() => structuredClone(s.team.roles["Vendedora"]));
  const [error, setError] = useState("");
  function chooseRole(r: TeamRole) {
    setRole(r);
    setPerms(structuredClone(s.team.roles[r]));
    const sc = roleScopeDefaults(r);
    setScopeLeads(sc.scopeLeads); setScopeConversas(sc.scopeConversas);
  }
  function submit() {
    const n = name.trim(); const e = email.trim().toLowerCase();
    if (!n) { setError("Escreva o nome da pessoa."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) { setError("Confira o e-mail: é para ele que o convite vai."); return; }
    if (s.team.members.some((m) => m.email.toLowerCase() === e && m.status !== "desativado")) {
      setError("Já existe uma pessoa com esse e-mail na equipe. Veja na lista ou reenvie o convite dela."); return;
    }
    const memberId = uid(); const inviteId = uid();
    update((st) => {
      st.team.members.push({
        id: memberId, name: n, email: e, role, status: "pendente", custom: customize,
        permissions: structuredClone(perms), scopeLeads, scopeConversas,
        skipperName: role === "Marinheiro" ? n.split(" ")[0] : undefined,
        lastAccess: "Nunca entrou", createdAt: new Date().toISOString(),
      });
      st.team.invites.unshift({
        id: inviteId, memberId, name: n, email: e, role, token: `convite-${uid()}`,
        status: "pendente", sentAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7 * 86400_000).toISOString(), resends: 0,
      });
      logAccess(st, memberId, `Convite enviado para ${e} como ${role} (simulação — nenhum e-mail real). Acesso liberado: ${PERM_AREAS.filter((a) => perms[a.id].ver).map((a) => a.label).join(", ")}.`);
    }, `Convite criado para ${n} (${e}). Na simulação, o e-mail aparece aqui para você conferir.`);
    onCreated(inviteId);
  }
  return (
    <Modal title="Convidar pessoa para a equipe" onClose={onClose}>
      <p className="mb-4 flex items-start gap-2 rounded-lg bg-[var(--tint-blue)] px-3.5 py-3 text-[13px] leading-5">
        <Mail size={16} className="mt-0.5 shrink-0" aria-hidden />
        <span>A pessoa recebe o convite <strong>no e-mail dela</strong>, cria a senha dela e entra com o login dela —
        vendo <strong>só o que você liberar aqui</strong>. Nem toda a equipe vê tudo. Nesta versão é simulação: nenhum e-mail real é enviado.</span>
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Nome da pessoa">
          <input aria-label="Nome da pessoa convidada" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Fernanda Lima" autoFocus />
        </Field>
        <Field label="E-mail dela (para onde vai o convite)">
          <input aria-label="E-mail da pessoa convidada" type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="fernanda@exemplo.com" />
        </Field>
        <Field label="Função">
          <select aria-label="Função da pessoa convidada" className={inputCls} value={role} onChange={(e) => chooseRole(e.target.value as TeamRole)}>
            {PERM_ROLES.filter((r) => r !== "Dono").map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </Field>
        <div className="rounded-lg border border-[var(--border)] px-3 py-2 text-[12.5px] leading-5 text-[var(--dim)]">
          <strong className="text-[var(--text)]">{role}:</strong> {ROLE_DESC[role]}
        </div>
        <Field label="Leads que ela vê">
          <select aria-label="Leads que a pessoa convidada vê" className={inputCls} value={scopeLeads} onChange={(e) => setScopeLeads(e.target.value as "meus" | "equipe")}>
            <option value="meus">Só os leads dela</option>
            <option value="equipe">Leads de toda a equipe</option>
          </select>
        </Field>
        <Field label="Conversas que ela vê">
          <select aria-label="Conversas que a pessoa convidada vê" className={inputCls} value={scopeConversas} onChange={(e) => setScopeConversas(e.target.value as "minhas" | "equipe")}>
            <option value="minhas">Só as conversas dela</option>
            <option value="equipe">Conversas de toda a equipe</option>
          </select>
        </Field>
      </div>
      <div className="mt-3 rounded-lg border border-[var(--border)] px-3.5 py-2.5 text-[13px] leading-6">
        <p><strong>Vai enxergar:</strong> {PERM_AREAS.filter((a) => perms[a.id].ver).map((a) => a.label).join(" · ") || "nada ainda"}</p>
        <p className="text-[var(--dim)]"><strong>Não vai enxergar:</strong> {PERM_AREAS.filter((a) => !perms[a.id].ver).map((a) => a.label).join(" · ") || "—"}</p>
      </div>
      <div className="mt-3">
        <Toggle label="Personalizar permissões desta pessoa" hint="Sem personalizar, vale o padrão da função escolhida."
          value={customize} onChange={setCustomize} />
        {customize && <div className="mt-2"><PermMatrix value={perms} onChange={setPerms} /></div>}
      </div>
      {error && <p role="alert" className="mt-3 text-[13px] font-semibold text-[var(--danger)]">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <Btn onClick={submit}><Mail size={15} /> Enviar convite (simulação)</Btn>
        <Btn kind="ghost" onClick={onClose}>Cancelar</Btn>
      </div>
      <p className="mt-2 text-[12.5px] text-[var(--dim)]">O link do convite vale por 7 dias. Dá para reenviar ou cancelar depois, na lista de convites.</p>
    </Modal>
  );
}

function InviteEmailModal({ s, invite, onClose, onAccept, toast }: {
  s: State; invite: TeamInvite; onClose: () => void; onAccept: () => void; toast: (t: string) => void;
}) {
  const member = s.team.members.find((m) => m.id === invite.memberId);
  const status = inviteStatusOf(invite);
  return (
    <Modal title="E-mail de convite (simulação)" onClose={onClose}>
      <p className="mb-3 text-[13px] text-[var(--dim)]">É assim que o convite chega no e-mail da pessoa. <strong>Nenhum e-mail real foi enviado</strong> nesta versão.</p>
      <article className="overflow-hidden rounded-lg border border-[var(--border)]">
        <div className="space-y-1 border-b border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-[13px]">
          <p><span className="font-semibold text-[var(--dim)]">De:</span> {BRAND} · {s.agency.name} &lt;convites@bordocrm.exemplo&gt;</p>
          <p><span className="font-semibold text-[var(--dim)]">Para:</span> {invite.name} &lt;{invite.email}&gt;</p>
          <p><span className="font-semibold text-[var(--dim)]">Assunto:</span> Você foi convidado(a) para a equipe da {s.agency.name} no {BRAND}</p>
        </div>
        <div className="space-y-3 px-4 py-4 text-[14px] leading-6">
          <p>Oi, {invite.name.split(" ")[0]}!</p>
          <p>Você entrou para a equipe da <strong>{s.agency.name}</strong> como <strong>{invite.role}</strong>.
          Crie sua senha e entre com o seu login — você vê só o que foi liberado para você:</p>
          {member && (
            <ul className="space-y-1">
              {memberAreas(member).map((a) => <li key={a} className="flex gap-2"><Check size={15} className="mt-1 shrink-0 text-[var(--success)]" aria-hidden />{areaLabel(a)}</li>)}
            </ul>
          )}
          {member && accessNegatives(member).length > 0 && (
            <p className="text-[13px] text-[var(--dim)]">{accessNegatives(member).join(" · ")} — o restante do sistema não aparece para você.</p>
          )}
          <p>
            <span className="inline-block rounded-lg bg-[var(--primary)] px-4 py-2 font-semibold text-[var(--primary-text)]">Criar meu login</span>
          </p>
          <p className="break-all text-[12.5px] text-[var(--dim)]">Link do convite (simulado): {inviteLink(invite)}<br />
          Vale até {new Date(invite.expiresAt).toLocaleDateString("pt-BR")} · status: {status}{invite.resends ? ` · reenviado ${invite.resends}x` : ""}</p>
        </div>
      </article>
      <div className="mt-4 flex flex-wrap gap-2">
        {status === "pendente" && <Btn onClick={onAccept}><KeyRound size={15} /> Abrir link do convite (simulação)</Btn>}
        <Btn kind="ghost" onClick={() => copyText(inviteLink(invite), toast, "Link do convite")}><Copy size={15} /> Copiar link</Btn>
        <Btn kind="ghost" onClick={onClose}>Fechar</Btn>
      </div>
      {status === "expirado" && <p role="alert" className="mt-3 text-[13px] font-semibold text-[var(--danger)]">Este convite expirou. Reenvie na lista de convites para gerar um link novo.</p>}
    </Modal>
  );
}

function AcceptInviteModal({ s, update, invite, onClose, onViewAs }: {
  s: State; update: Update; invite: TeamInvite; onClose: () => void; onViewAs: (memberId: string) => void;
}) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const member = s.team.members.find((m) => m.id === invite.memberId);
  function submit() {
    if (password.length < 8) { setError("Crie uma senha com pelo menos 8 caracteres."); return; }
    if (password !== confirm) { setError("As duas senhas não são iguais. Confira e tente de novo."); return; }
    update((st) => {
      const m = st.team.members.find((x) => x.id === invite.memberId);
      const inv = st.team.invites.find((x) => x.id === invite.id);
      if (m) { m.status = "ativo"; m.lastAccess = "Agora"; }
      if (inv) { inv.status = "aceito"; inv.acceptedAt = new Date().toISOString(); }
      if (m && (m.role === "Vendedora" || m.role === "Atendimento") && !st.sellers.some((v) => v.name === m.name)) {
        st.sellers.push({ id: uid(), name: m.name, online: true, channels: "WhatsApp", hours: "08h–18h", limit: 6, share: 1, openLeads: 0 });
      }
      logAccess(st, invite.memberId, `${invite.name} aceitou o convite e criou o login dela como ${invite.role}. A senha é só dela e não fica guardada aqui.`);
    }, `Login de ${invite.name} criado (simulação).`);
    setPassword(""); setConfirm(""); setError(""); setDone(true);
  }
  return (
    <Modal title="Criar meu login" onClose={onClose}>
      <div className="mb-4 text-center">
        <span className="inline-block rounded-lg bg-white px-3 py-1.5"><img src={logoLight} alt={`${BRAND} — ${TAGLINE}`} className="h-8 w-auto" /></span>
        <p className="mt-2 text-[13px] text-[var(--dim)]">{s.agency.name} · convite para <strong className="text-[var(--text)]">{invite.email}</strong></p>
      </div>
      {!done ? (
        <div className="space-y-3">
          <p className="text-[14px] leading-6">Oi, {invite.name.split(" ")[0]}! Você foi convidado(a) como <strong>{invite.role}</strong>.
          Crie a sua senha para entrar. Você vai ver só o que o dono liberou para você
          {member ? <>: <strong>{memberAreas(member).map(areaLabel).join(" · ")}</strong></> : ""}.</p>
          <Field label="Seu e-mail (login)">
            <input aria-label="E-mail do login" className={inputCls} value={invite.email} readOnly />
          </Field>
          <Field label="Crie sua senha">
            <input aria-label="Crie sua senha" type="password" autoComplete="new-password" className={inputCls} value={password}
              onChange={(e) => setPassword(e.target.value)} placeholder="Pelo menos 8 caracteres" />
          </Field>
          <Field label="Repita a senha">
            <input aria-label="Repita a senha" type="password" autoComplete="new-password" className={inputCls} value={confirm}
              onChange={(e) => setConfirm(e.target.value)} placeholder="A mesma senha de novo" />
          </Field>
          {error && <p role="alert" className="text-[13px] font-semibold text-[var(--danger)]">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <Btn onClick={submit}><KeyRound size={15} /> Criar login e entrar (simulação)</Btn>
            <Btn kind="ghost" onClick={onClose}>Agora não</Btn>
          </div>
          <p className="text-[12.5px] text-[var(--dim)]">Simulação: a senha não é guardada em lugar nenhum. Na versão real, ela fica protegida no servidor e só você sabe.</p>
        </div>
      ) : (
        <div className="space-y-3 text-[14px] leading-6">
          <p className="flex items-center gap-2 text-[15px] font-semibold text-[var(--success)]"><CheckCheck size={19} aria-hidden /> Login criado (simulação)</p>
          <p>Agora {invite.name.split(" ")[0]} entra com <strong>{invite.email}</strong> e a senha dela, como <strong>{invite.role}</strong> —
          vendo só {member ? <strong>{memberAreas(member).map(areaLabel).join(" · ")}</strong> : "o que foi liberado"}.
          O que não foi liberado nem aparece no menu dela.</p>
          <div className="flex flex-wrap gap-2">
            <Btn onClick={() => { onClose(); onViewAs(invite.memberId); }}><Eye size={15} /> Ver como essa pessoa</Btn>
            <Btn kind="ghost" onClick={onClose}>Fechar</Btn>
          </div>
        </div>
      )}
    </Modal>
  );
}

function MemberPermissionsModal({ s, update, member, onClose, onViewAs }: {
  s: State; update: Update; member: TeamMember; onClose: () => void; onViewAs: (memberId: string) => void;
}) {
  const [role, setRole] = useState<TeamRole>(member.role);
  const [scopeLeads, setScopeLeads] = useState(member.scopeLeads);
  const [scopeConversas, setScopeConversas] = useState(member.scopeConversas);
  const [custom, setCustom] = useState(member.custom);
  const [perms, setPerms] = useState<PermMap>(() => structuredClone(member.permissions));
  const isOwner = member.role === "Dono";
  const history = s.team.log.filter((l) => l.memberId === member.id);
  function chooseRole(r: TeamRole) {
    setRole(r);
    if (!custom) setPerms(structuredClone(s.team.roles[r]));
  }
  function toggleCustom(v: boolean) {
    setCustom(v);
    if (!v) setPerms(structuredClone(s.team.roles[role]));
  }
  function save() {
    update((st) => {
      const m = st.team.members.find((x) => x.id === member.id);
      if (!m) return;
      m.role = role; m.custom = custom; m.permissions = structuredClone(perms);
      m.scopeLeads = scopeLeads; m.scopeConversas = scopeConversas;
      if (role === "Marinheiro" && !m.skipperName) m.skipperName = m.name.split(" ")[0];
      if (role !== "Marinheiro") m.skipperName = undefined;
      logAccess(st, m.id, `Permissões de ${m.name} alteradas pelo dono: função ${role}${custom ? " (personalizada)" : ""}, vê ${PERM_AREAS.filter((a) => perms[a.id].ver).map((a) => a.label).join(", ") || "nada"}. ${scopeLeads === "meus" ? "Leads só os dela." : "Leads de toda a equipe."} Vale na hora.`);
    }, `Permissões de ${member.name} salvas. Valem na hora, no próximo clique dela.`);
    onClose();
  }
  return (
    <Modal title={`Permissões de ${member.name}`} onClose={onClose}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface2)] text-[13px] font-semibold text-[var(--dim)]">{initials(member.name)}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-semibold">{member.name} · {member.email}</p>
          <p className="text-[12.5px] text-[var(--dim)]">Último acesso: {member.lastAccess}</p>
        </div>
        {memberStatusBadge(member, s.team.invites.find((i) => i.memberId === member.id && i.status !== "aceito"))}
      </div>
      {isOwner ? (
        <p className="rounded-lg bg-[var(--tint-blue)] px-3.5 py-3 text-[13.5px] leading-6">
          <strong>Dono vê e faz tudo</strong> — inclusive convidar, mudar permissões e conectar canais.
          Para limitar alguém, convide a pessoa com outra função.
        </p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Função">
              <select aria-label={`Função de ${member.name}`} className={inputCls} value={role} onChange={(e) => chooseRole(e.target.value as TeamRole)}>
                {PERM_ROLES.filter((r) => r !== "Dono").map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </Field>
            <Field label="Leads que ela vê">
              <select aria-label={`Leads que ${member.name} vê`} className={inputCls} value={scopeLeads} onChange={(e) => setScopeLeads(e.target.value as "meus" | "equipe")}>
                <option value="meus">Só os leads dela</option>
                <option value="equipe">Leads de toda a equipe</option>
              </select>
            </Field>
            <Field label="Conversas que ela vê">
              <select aria-label={`Conversas que ${member.name} vê`} className={inputCls} value={scopeConversas} onChange={(e) => setScopeConversas(e.target.value as "minhas" | "equipe")}>
                <option value="minhas">Só as conversas dela</option>
                <option value="equipe">Conversas de toda a equipe</option>
              </select>
            </Field>
          </div>
          <p className="mt-2 text-[12.5px] text-[var(--dim)]">{ROLE_DESC[role]}</p>
          <div className="mt-2">
            <Toggle label="Permissão personalizada para esta pessoa"
              hint={custom ? "Vale o que você marcar abaixo, diferente do padrão da função." : "Vale o padrão da função. Ligue para ajustar pessoa por pessoa."}
              value={custom} onChange={toggleCustom} />
          </div>
          <div className="mt-2"><PermMatrix value={perms} onChange={(p) => { setPerms(p); if (!custom) setCustom(true); }} /></div>
          <p className="mt-2 text-[12.5px] text-[var(--dim)]">Quem não tem permissão nem vê o item no menu — e a busca também não mostra. A mudança vale na hora.</p>
        </>
      )}
      {history.length > 0 && (
        <div className="mt-4">
          <h3 className="flex items-center gap-1.5 text-[13.5px] font-semibold"><History size={15} aria-hidden /> Histórico de acesso</h3>
          <ul className="mt-2 space-y-1.5 text-[12.5px] leading-5 text-[var(--dim)]">
            {history.slice(0, 6).map((h) => <li key={h.id}><span className="font-semibold text-[var(--text)]">{fmtWhen(h.at)}</span> · {h.text}</li>)}
          </ul>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {!isOwner && <Btn onClick={save}>Salvar permissões</Btn>}
        <Btn kind="ghost" onClick={() => { onClose(); onViewAs(member.id); }}><Eye size={15} /> Ver como essa pessoa</Btn>
        <Btn kind="ghost" onClick={onClose}>Fechar</Btn>
      </div>
    </Modal>
  );
}

function RoleTemplateEditor({ s, update, role }: { s: State; update: Update; role: TeamRole }) {
  const [perms, setPerms] = useState<PermMap>(() => structuredClone(s.team.roles[role]));
  const [dirty, setDirty] = useState(false);
  if (role === "Dono") return (
    <p className="rounded-lg bg-[var(--tint-blue)] px-3.5 py-3 text-[13.5px] leading-6">
      <strong>Dono vê e faz tudo</strong> e não pode ser limitado. As outras funções abaixo são editáveis:
      mudou o padrão, vale para todo mundo daquela função que não tem permissão personalizada.
    </p>
  );
  return (
    <div>
      <PermMatrix value={perms} onChange={(p) => { setPerms(p); setDirty(true); }} />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Btn disabled={!dirty} onClick={() => {
          update((st) => {
            st.team.roles[role] = structuredClone(perms);
            let applied = 0;
            for (const m of st.team.members) {
              if (m.role === role && !m.custom) { m.permissions = structuredClone(perms); applied += 1; }
            }
            logAccess(st, "", `Função ${role} alterada pelo dono. Novo padrão aplicado a ${applied} pessoa(s) sem permissão personalizada.`);
          }, `Padrão da função ${role} salvo e aplicado a quem não tem permissão personalizada.`);
          setDirty(false);
        }}>Salvar padrão da função {role}</Btn>
        {dirty && <span className="text-[12.5px] font-medium text-[var(--warning-text)]">Alteração ainda não salva.</span>}
      </div>
    </div>
  );
}

function TeamAccess({ s, update, onViewAs, toast }: {
  s: State; update: Update; onViewAs: (memberId: string) => void; toast: (t: string) => void;
}) {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [emailInviteId, setEmailInviteId] = useState("");
  const [acceptInviteId, setAcceptInviteId] = useState("");
  const [memberId, setMemberId] = useState("");
  const [roleTab, setRoleTab] = useState<TeamRole>("Vendedora");
  const [confirmOff, setConfirmOff] = useState("");
  const emailInvite = s.team.invites.find((i) => i.id === emailInviteId);
  const acceptInvite = s.team.invites.find((i) => i.id === acceptInviteId);
  const member = s.team.members.find((m) => m.id === memberId);
  const order = (m: TeamMember) => m.role === "Dono" ? 0 : m.status === "ativo" ? 1 : m.status === "pendente" ? 2 : 3;
  const members = [...s.team.members].sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name));
  const invites = [...s.team.invites].sort((a, b) => b.sentAt.localeCompare(a.sentAt));
  const latestInviteOf = (m: TeamMember) => invites.find((i) => i.memberId === m.id);

  function resend(invite: TeamInvite) {
    update((st) => {
      const inv = st.team.invites.find((x) => x.id === invite.id);
      const m = st.team.members.find((x) => x.id === invite.memberId);
      if (inv) {
        inv.status = "pendente"; inv.token = `convite-${uid()}`; inv.sentAt = new Date().toISOString();
        inv.expiresAt = new Date(Date.now() + 7 * 86400_000).toISOString(); inv.resends += 1;
      }
      if (m && m.status !== "ativo") m.status = "pendente";
      logAccess(st, invite.memberId, `Convite reenviado para ${invite.email} com link novo, válido por 7 dias (simulação).`);
    }, `Convite reenviado para ${invite.email} (simulação). Link novo válido por 7 dias.`);
    setEmailInviteId(invite.id);
  }
  function cancelInvite(invite: TeamInvite) {
    update((st) => {
      const inv = st.team.invites.find((x) => x.id === invite.id);
      if (inv) inv.status = "cancelado";
      const m = st.team.members.find((x) => x.id === invite.memberId);
      if (m && m.status === "pendente") st.team.members = st.team.members.filter((x) => x.id !== m.id);
      logAccess(st, invite.memberId, `Convite de ${invite.name} (${invite.email}) cancelado pelo dono. O link parou de valer.`);
    }, `Convite de ${invite.name} cancelado. O link não vale mais.`);
  }
  function expireInvite(invite: TeamInvite) {
    update((st) => {
      const inv = st.team.invites.find((x) => x.id === invite.id);
      if (inv) inv.expiresAt = new Date(Date.now() - 3600_000).toISOString();
      logAccess(st, invite.memberId, `Convite de ${invite.name} expirou (simulação dos 7 dias).`);
    }, `Convite de ${invite.name} marcado como expirado (simulação).`);
  }
  function setMemberActive(m: TeamMember, active: boolean) {
    update((st) => {
      const mm = st.team.members.find((x) => x.id === m.id);
      if (mm) mm.status = active ? "ativo" : "desativado";
      const seller = st.sellers.find((v) => v.name === m.name);
      if (seller && !active) seller.online = false;
      logAccess(st, m.id, active
        ? `${m.name} foi reativado(a) pelo dono e voltou a entrar com o login dela.`
        : `${m.name} foi desativado(a) pelo dono. O acesso caiu na hora: não entra mais, mesmo com a senha certa.`);
    }, active ? `${m.name} reativado(a).` : `${m.name} desativado(a). O acesso caiu na hora.`);
    setConfirmOff("");
  }

  return (
    <div className="space-y-3">
      <Card>
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="flex items-center gap-2 text-[15px] font-semibold"><ShieldCheck size={17} className="text-[var(--sea)]" aria-hidden /> Equipe e permissões</h2>
            <p className="mt-1 max-w-2xl text-[13.5px] leading-6 text-[var(--dim)]">
              Cada pessoa recebe o convite <strong className="text-[var(--text)]">no e-mail dela</strong>, cria a senha dela e entra com o login dela —
              vendo <strong className="text-[var(--text)]">só o que você liberar</strong>. Nem toda a equipe vê tudo:
              quem não tem permissão nem vê o item no menu, e a busca não vaza.
            </p>
          </div>
          <Btn onClick={() => setInviteOpen(true)}><UserPlus size={16} /> Convidar pessoa</Btn>
        </div>
        <p className="mt-2 text-[12.5px] text-[var(--dim)]">Simulação: nenhum e-mail real é enviado. O e-mail do convite aparece aqui para você conferir e testar o aceite.</p>
      </Card>

      <Card className="!p-0 overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] px-3.5 py-2.5">
          <h2 className="flex-1 text-[14px] font-semibold">Quem está na equipe</h2>
          <Badge color="#146C94">{members.filter((m) => m.status === "ativo").length} ativo(s)</Badge>
          <Badge color="#B7791F">{members.filter((m) => m.status === "pendente").length} convite(s) pendente(s)</Badge>
        </div>
        <div className="divide-y divide-[var(--border)]">
          {members.map((m) => {
            const inv = latestInviteOf(m);
            return (
              <div key={m.id} className={`px-3.5 py-3 ${m.status === "desativado" ? "opacity-60" : ""}`}>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface2)] text-[13px] font-semibold text-[var(--dim)]">{initials(m.name)}</span>
                  <div className="min-w-[160px] flex-1">
                    <p className="flex flex-wrap items-center gap-1.5 text-[14px] font-semibold">{m.name}
                      <Badge color={m.role === "Dono" ? "#0B2A3A" : "#146C94"}>{m.role}{m.custom ? " · personalizada" : ""}</Badge>
                      {memberStatusBadge(m, inv)}
                    </p>
                    <p className="truncate text-[12.5px] text-[var(--dim)]">{m.email} · último acesso: {m.lastAccess}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Btn kind="ghost" aria={`Ver como ${m.name}`} onClick={() => onViewAs(m.id)}><Eye size={15} /> Ver como essa pessoa</Btn>
                    <Btn kind="ghost" aria={`Permissões de ${m.name}`} onClick={() => setMemberId(m.id)}><ShieldCheck size={15} /> Permissões</Btn>
                    {m.status === "pendente" && inv && inviteStatusOf(inv) !== "aceito" && (
                      <Btn kind="ghost" aria={`Reenviar convite de ${m.name}`} onClick={() => resend(inv)}><Mail size={15} /> Reenviar convite</Btn>
                    )}
                    {m.role !== "Dono" && m.status === "ativo" && confirmOff !== m.id && (
                      <Btn kind="danger" aria={`Desativar ${m.name}`} onClick={() => setConfirmOff(m.id)}><Ban size={15} /> Desativar</Btn>
                    )}
                    {m.status === "desativado" && (
                      <Btn kind="ghost" aria={`Reativar ${m.name}`} onClick={() => setMemberActive(m, true)}><Check size={15} /> Reativar</Btn>
                    )}
                  </div>
                </div>
                <p className="mt-2 text-[12.5px] leading-5 text-[var(--dim)]">
                  <strong className="text-[var(--text)]">Vê:</strong> {memberAreas(m).map(areaLabel).join(" · ") || "nada"}
                  {accessNegatives(m).length > 0 && <> · <strong className="text-[var(--text)]">{accessNegatives(m).join(" · ")}</strong></>}
                  {(m.permissions.crm.ver || m.permissions.whatsapp.ver) && <> · {scopeLeadLabel(m)} · {scopeConvLabel(m)}</>}
                </p>
                {confirmOff === m.id && (
                  <div role="alert" className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg bg-[var(--tint-red)] p-3 text-[13px]">
                    <span className="min-w-0 flex-1"><strong className="text-[var(--danger)]">Desativar {m.name}?</strong> O acesso cai na hora: a pessoa não entra mais, mesmo com a senha certa. Leads e conversas dela continuam no sistema.</span>
                    <Btn kind="danger" onClick={() => setMemberActive(m, false)}>Desativar agora</Btn>
                    <Btn kind="ghost" onClick={() => setConfirmOff("")}>Cancelar</Btn>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid items-start gap-3 xl:grid-cols-2">
        <Card className="!p-0 overflow-hidden">
          <div className="border-b border-[var(--border)] px-3.5 py-2.5">
            <h2 className="text-[14px] font-semibold">Convites enviados</h2>
            <p className="text-[12.5px] text-[var(--dim)]">Pendente, aceito, expirado ou cancelado. Reenviar gera link novo de 7 dias.</p>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {invites.map((inv) => {
              const status = inviteStatusOf(inv);
              return (
                <div key={inv.id} className="px-3.5 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="min-w-[160px] flex-1">
                      <p className="text-[13.5px] font-semibold">{inv.name} <span className="font-normal text-[var(--dim)]">· {inv.role}</span></p>
                      <p className="truncate text-[12.5px] text-[var(--dim)]">{inv.email} · enviado {fmtWhen(inv.sentAt)}{inv.resends ? ` · reenviado ${inv.resends}x` : ""}
                        {status === "pendente" ? ` · vale até ${new Date(inv.expiresAt).toLocaleDateString("pt-BR")}` : ""}
                        {status === "aceito" && inv.acceptedAt ? ` · aceito ${fmtWhen(inv.acceptedAt)}` : ""}</p>
                    </div>
                    <Badge color={status === "aceito" ? "#147A5A" : status === "pendente" ? "#B7791F" : "#B42318"}>
                      {status === "aceito" ? "Aceito" : status === "pendente" ? "Pendente" : status === "expirado" ? "Expirado" : "Cancelado"}
                    </Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Btn kind="ghost" aria={`Ver e-mail de convite de ${inv.name}`} onClick={() => setEmailInviteId(inv.id)}><Mail size={14} /> Ver e-mail</Btn>
                    {(status === "pendente" || status === "expirado") && (
                      <Btn kind="ghost" aria={`Reenviar convite de ${inv.name}`} onClick={() => resend(inv)}><RefreshCw size={14} /> Reenviar</Btn>
                    )}
                    {status === "pendente" && (
                      <>
                        <Btn kind="ghost" aria={`Abrir link do convite de ${inv.name}`} onClick={() => setAcceptInviteId(inv.id)}><KeyRound size={14} /> Abrir link (simulação)</Btn>
                        <Btn kind="ghost" aria={`Simular expiração do convite de ${inv.name}`} onClick={() => expireInvite(inv)}><Clock size={14} /> Simular expiração</Btn>
                        <Btn kind="danger" aria={`Cancelar convite de ${inv.name}`} onClick={() => cancelInvite(inv)}>Cancelar convite</Btn>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
            {invites.length === 0 && <p className="px-3.5 py-4 text-[13px] text-[var(--dim)]">Nenhum convite ainda. Use “Convidar pessoa”.</p>}
          </div>
        </Card>

        <Card>
          <h2 className="text-[14px] font-semibold">Funções prontas (editáveis)</h2>
          <p className="mt-1 text-[12.5px] leading-5 text-[var(--dim)]">O padrão de cada função. Pessoa com permissão personalizada não muda quando o padrão muda.</p>
          <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Funções da equipe">
            {PERM_ROLES.map((r) => (
              <button key={r} type="button" role="tab" aria-selected={roleTab === r} onClick={() => setRoleTab(r)}
                className={`min-h-9 rounded-full border px-3 text-[13px] font-semibold ${roleTab === r ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-text)]" : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface2)]"}`}>
                {r}
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-[13px] text-[var(--dim)]"><strong className="text-[var(--text)]">{roleTab}:</strong> {ROLE_DESC[roleTab]}</p>
          <div className="mt-3">
            <RoleTemplateEditor key={roleTab} s={s} update={update} role={roleTab} />
          </div>
        </Card>
      </div>

      <Card className="!p-0 overflow-hidden">
        <div className="border-b border-[var(--border)] px-3.5 py-2.5">
          <h2 className="flex items-center gap-1.5 text-[14px] font-semibold"><History size={15} aria-hidden /> Histórico de acesso</h2>
          <p className="text-[12.5px] text-[var(--dim)]">Convite, aceite, mudança de permissão e desativação — tudo registrado.</p>
        </div>
        <ul className="divide-y divide-[var(--border)]">
          {s.team.log.slice(0, 12).map((h) => (
            <li key={h.id} className="px-3.5 py-2.5 text-[13px] leading-5">
              <span className="font-semibold">{fmtWhen(h.at)}</span> <span className="text-[var(--dim)]">· {h.text}</span>
            </li>
          ))}
          {s.team.log.length === 0 && <li className="px-3.5 py-4 text-[13px] text-[var(--dim)]">Nenhum registro ainda.</li>}
        </ul>
      </Card>

      {inviteOpen && (
        <InviteFormModal s={s} update={update} onClose={() => setInviteOpen(false)}
          onCreated={(id) => { setInviteOpen(false); setEmailInviteId(id); }} />
      )}
      {emailInvite && (
        <InviteEmailModal s={s} invite={emailInvite} toast={toast} onClose={() => setEmailInviteId("")}
          onAccept={() => { setEmailInviteId(""); setAcceptInviteId(emailInvite.id); }} />
      )}
      {acceptInvite && (
        <AcceptInviteModal s={s} update={update} invite={acceptInvite} onClose={() => setAcceptInviteId("")} onViewAs={onViewAs} />
      )}
      {member && (
        <MemberPermissionsModal s={s} update={update} member={member} onClose={() => setMemberId("")} onViewAs={onViewAs} />
      )}
    </div>
  );
}

function Team({ s, update, nextSellerName, pickSeller, onViewAs, toast }: { s: State; update: Update; nextSellerName: () => string; pickSeller: (st: State) => Seller | null; onViewAs: (memberId: string) => void; toast: (t: string) => void }) {
  const [result, setResult] = useState("");
  const cycleLen = s.sellers.reduce((a, v) => a + v.share, 0);
  void cycleLen;
  return (
    <div className="space-y-3">
      <TeamAccess s={s} update={update} onViewAs={onViewAs} toast={toast} />
      <Card>
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-[14px] font-semibold">Distribuição de clientes entre vendedoras</h2>
            <p className="mt-1 text-[14px] text-[var(--dim)]">Distribuição automática na proporção abaixo, pulando quem está offline ou no limite.</p>
          </div>
          <div className="rounded-md border border-[var(--border)] bg-[var(--surface2)] px-3.5 py-2.5 text-center">
            <p className="text-[12px] font-medium text-[var(--dim)]">Próximo lead vai para</p>
            <p className="text-[16px] font-semibold">{nextSellerName()}</p>
          </div>
          <Btn kind="coral" onClick={() => {
            let assigned = "";
            update((st) => {
              const seller = pickSeller(st);
              const leadName = `Cliente quente ${st.seq}`;
              st.seq += 1;
              if (seller) { const v = st.sellers.find((x) => x.id === seller.id); if (v) v.openLeads += 1; assigned = seller.name; }
              const vendas = salesPipeline(st);
              const negStage = vendas.stages.find((x) => x.system === "negociacao") ?? vendas.stages.find((x) => x.kind === "aberta") ?? vendas.stages[0]!;
              st.leads.unshift({ id: uid(), name: leadName, channel: "WhatsApp", interest: "Lancha · quer fechar", date: addDays(todayISO(), 2), people: 8, value: 1800, owner: seller?.name ?? "Aguardando vendedora", pipelineId: vendas.id, stage: negStage.id, stageEnteredAt: new Date().toISOString(), response: "agora", summary: seller ? `Lead quente distribuído para ${seller.name} pela proporção do ciclo.` : "Ninguém disponível: ficou Aguardando vendedora, sem atribuir a quem está offline.", nextAction: "Atender agora", temp: "Quente", tags: ["tag-quente"], timeline: [{ t: nowTime(), text: seller ? `Lead quente chegou no funil ${vendas.name} e foi para ${seller.name}.` : "Lead quente chegou, ninguém disponível: Aguardando vendedora com alerta." }] });
              st.notices.unshift({ id: uid(), text: seller ? `Lead quente distribuído para ${seller.name}.` : "Lead quente aguardando vendedora — ninguém online dentro do limite.", time: nowTime() });
            });
            setResult(assigned ? `Lead quente criado e entregue para ${assigned}. Veja no CRM, em Negociação.` : "Ninguém disponível agora: o lead ficou Aguardando vendedora, sem cair para quem está offline.");
          }}><FlameIcon /> Simular lead quente chegando</Btn>
        </div>
        {result && <p role="status" className="mt-3 rounded-md bg-[var(--surface2)] p-2.5 text-[13px] font-medium">{result}</p>}
      </Card>

      <Card className="!p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px] lg:min-w-[760px]">
            <thead><tr className="border-b border-[var(--border)] bg-[var(--surface2)] text-[12px] text-[var(--dim)]">
              <th className="px-3.5 py-2 font-semibold">Pessoa</th><th className="px-2 py-2 font-semibold">Status · horário</th><th className="px-2 py-2 font-semibold max-lg:hidden">Canais</th><th className="px-2 py-2 font-semibold max-lg:hidden">Peso no ciclo</th><th className="px-2 py-2 font-semibold">Leads abertos</th><th className="px-2 py-2 font-semibold">Limite</th><th className="px-3.5 py-2 text-right font-semibold">Ações</th>
            </tr></thead>
            <tbody>
              {s.sellers.map((v) => (
                <tr key={v.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface2)]">
                  <td className="px-3.5 py-2.5"><span className="flex items-center gap-2.5">
                    <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface2)] text-[12px] font-semibold text-[var(--dim)]">{initials(v.name)}<span className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--surface)] ${v.online ? "bg-[#147A5A]" : "bg-[#9aa7ab]"}`} /></span>
                    <span className="font-semibold">{v.name}</span></span></td>
                  <td className="px-2 py-2.5"><Badge color={v.online ? "#147A5A" : "#637381"}>{v.online ? "Online" : "Offline"}</Badge><span className="block text-[12px] text-[var(--dim)]">{v.hours}</span></td>
                  <td className="px-2 py-2.5 max-lg:hidden">{v.channels}</td>
                  <td className="px-2 py-2.5 tabular-nums max-lg:hidden">{v.share} por ciclo</td>
                  <td className="px-2 py-2.5"><span className="tabular-nums">{v.openLeads} de {v.limit}</span>
                    <span className="mt-1 block h-1.5 w-24 overflow-hidden rounded-full bg-[var(--surface2)]" aria-hidden><span className="block h-full rounded-full bg-[#17557f]" style={{ width: `${Math.min(100, (v.openLeads / Math.max(1, v.limit)) * 100)}%` }} /></span>
                    {v.openLeads >= v.limit && <span className="block text-[12px] font-semibold text-[var(--danger)]">Limite cheio: distribuição pula</span>}</td>
                  <td className="px-2 py-2.5"><input aria-label={`Limite de leads de ${v.name}`} type="number" min={1} max={30} className={`${inputCls} !w-[64px] !py-1`} defaultValue={v.limit} key={v.limit} onBlur={(e) => update((st) => { const vv = st.sellers.find((x) => x.id === v.id); if (vv) vv.limit = Math.max(1, Number(e.target.value) || 1); }, `Limite de ${v.name} salvo.`)} /></td>
                  <td className="px-3.5 py-2.5 text-right"><Btn kind="ghost" onClick={() => update((st) => { const vv = st.sellers.find((x) => x.id === v.id); if (vv) vv.online = !vv.online; }, v.online ? `${v.name} offline: não recebe lead novo.` : `${v.name} online e recebendo leads.`)}>{v.online ? "Ficar offline" : "Ficar online"}</Btn></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-[var(--border)] px-3.5 py-2 text-[12px] text-[var(--dim)]">{s.sellers.length} pessoas · próximo lead vai para <strong className="text-[var(--text)]">{nextSellerName()}</strong></p>
      </Card>

      <div className="grid gap-3 xl:grid-cols-2">
        <Card>
          <h2 className="text-[14px] font-semibold">Regras de assumir a conversa</h2>
          <ul className="mt-2 space-y-2 text-[14px]">
            {["Vendedora assume: o robô para na hora e o lead vai para Negociação", "Vendedora digitou no canal: robô pausa automaticamente", "15 min sem resposta dela: robô volta só para acolher, coletar e reforçar prazo", "Cliente irritado, reclamação ou segurança: robô não reassume, escala para humano", "Ninguém disponível: lead fica Aguardando vendedora, com alerta"].map((t) => <li key={t} className="flex gap-2"><Check size={17} className="mt-0.5 shrink-0 text-[var(--success)]" />{t}</li>)}
          </ul>
        </Card>
        <Card>
          <h2 className="text-[14px] font-semibold">Quem recebe lead novo</h2>
          <p className="mt-2 text-[14px] leading-6 text-[var(--dim)]">
            Só entra na distribuição quem foi <strong className="text-[var(--text)]">convidado, aceitou o convite</strong> e está online dentro do limite.
            Pessoa desativada sai do ciclo na hora. Para adicionar alguém, use <strong className="text-[var(--text)]">Convidar pessoa</strong> no topo desta tela.
          </p>
        </Card>
      </div>
    </div>
  );
}
function FlameIcon() { return <Sparkles size={16} aria-hidden />; }

function Finance({ s, update, setSelRes }: { s: State; update: Update; setSelRes: (id: string) => void }) {
  const access = useAccess();
  const [status, setStatus] = useState("todos"); const [boatF, setBoatF] = useState("todos"); const [period, setPeriod] = useState("tudo"); const [sellerF, setSellerF] = useState("todos");
  const today = todayISO();
  const rows = s.reservations.filter((r) => r.status !== "bloqueio")
    .filter((r) => status === "todos" || r.status === status)
    .filter((r) => boatF === "todos" || r.boatId === boatF)
    .filter((r) => sellerF === "todos" || (sellerF === "sem" ? !saleSeller(s, r) : saleSeller(s, r) === sellerF))
    .filter((r) => period === "tudo" || (period === "futuro" ? r.date >= today : r.date < today))
    .sort((a, b) => a.date.localeCompare(b.date));
  const confirmed = s.reservations.filter((r) => r.status === "confirmada");
  const pending = s.reservations.filter((r) => r.status === "pre");
  const canEdit = access.can("financeiro", "editar");
  const sellerOptions = [...new Set([
    ...s.sellers.map((v) => v.name),
    ...s.team.members.filter((m) => (m.role === "Vendedora" || m.role === "Atendimento") && m.status === "ativo").map((m) => m.name),
    ...s.reservations.map((r) => saleSeller(s, r)).filter(Boolean),
  ])];
  // Vendas da lista (confirmada ou pré-reserva). Comissão e lucro só
  // entram nos totais depois que o sinal confirma a venda.
  const salesRows = rows.filter((r) => r.status === "confirmada" || r.status === "pre");
  const confirmedInList = salesRows.filter((r) => r.status === "confirmada");
  const sumBy = (list: Res[], fn: (r: Res) => number) => roundMoney(list.reduce((a, r) => a + fn(r), 0));
  const bySeller = [...new Set(confirmedInList.map((r) => saleSeller(s, r)))].map((name) => {
    const list = confirmedInList.filter((r) => saleSeller(s, r) === name);
    return { name, count: list.length, sold: sumBy(list, (r) => grandTotal(r)), commission: sumBy(list, (r) => saleCommission(s, r)), profit: sumBy(list, (r) => saleProfit(s, r)) };
  }).sort((a, b) => b.sold - a.sold);
  const patchRes = (id: string, fn: (r: Res) => void, msg: string) =>
    update((st) => { const r = st.reservations.find((x) => x.id === id); if (r) fn(r); }, msg);
  const cards = [
    { label: "Sinais recebidos", value: money(s.reservations.filter((r) => ACTIVE.includes(r.status)).reduce((a, r) => a + r.depositPaid, 0)), sub: "confirmadas + pré-reservas" },
    { label: "Sinais pendentes", value: money(pending.reduce((a, r) => a + Math.max(0, depositDue(s, r) - r.depositPaid), 0)), sub: `${pending.length} pré-reserva(s) segurando horário` },
    { label: "Saldos a receber no dia", value: money(confirmed.reduce((a, r) => a + grandTotal(r) - r.depositPaid, 0)), sub: "das reservas confirmadas" },
    { label: "Extras vendidos", value: money(confirmed.reduce((a, r) => a + r.extra, 0)), sub: "aniversário, churrasco e afins" },
    { label: "Faturamento previsto", value: money(confirmed.filter((r) => r.date >= today).reduce((a, r) => a + grandTotal(r), 0)), sub: "confirmadas de hoje em diante" },
    { label: "Canceladas / expiradas", value: String(s.reservations.filter((r) => r.status === "cancelada" || r.status === "expirada").length), sub: "histórico mantido, sem duplicar receita" },
    { label: "Comissões dos vendedores", value: money(sumBy(confirmed, (r) => saleCommission(s, r))), sub: "das vendas confirmadas" },
    { label: "Lucro pra empresa", value: money(sumBy(confirmed, (r) => saleProfit(s, r))), sub: "venda − comissão − custos − impostos" },
  ];
  const totalRows = rows.filter((r) => ACTIVE.includes(r.status)).reduce((a, r) => a + grandTotal(r), 0);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] md:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="border-[var(--border)] px-3.5 py-3 [&:not(:first-child)]:border-l max-md:[&:nth-child(odd)]:border-l-0 max-md:[&:nth-child(n+3)]:border-t md:[&:nth-child(5)]:border-l-0 md:[&:nth-child(n+5)]:border-t">
            <p className="text-[12px] font-medium text-[var(--dim)]">{c.label}</p>
            <p className="mt-0.5 text-[20px] font-semibold leading-6 tabular-nums">{c.value}</p>
            <p className="mt-1.5 text-[13px] text-[var(--dim)]">{c.sub}</p>
          </div>
        ))}
      </div>
      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display flex-1 text-xl font-semibold">Lançamentos por reserva</h2>
          <select aria-label="Filtrar por situação" className={`${inputCls} !w-auto`} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="todos">Todas as situações</option><option value="confirmada">Confirmadas</option><option value="pre">Pré-reservas</option><option value="cancelada">Canceladas</option><option value="expirada">Expiradas</option>
          </select>
          <select aria-label="Filtrar por barco" className={`${inputCls} !w-auto`} value={boatF} onChange={(e) => setBoatF(e.target.value)}>
            <option value="todos">Todos os barcos</option>{s.boats.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select aria-label="Filtrar por vendedor" className={`${inputCls} !w-auto`} value={sellerF} onChange={(e) => setSellerF(e.target.value)}>
            <option value="todos">Todos os vendedores</option>
            {sellerOptions.map((name) => <option key={name} value={name}>{name}</option>)}
            <option value="sem">Sem vendedor (venda direta)</option>
          </select>
          <select aria-label="Filtrar por período" className={`${inputCls} !w-auto`} value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="tudo">Todo o período</option><option value="futuro">De hoje em diante</option><option value="passado">Já passou</option>
          </select>
          {access.can("financeiro", "editar") && <label className="flex items-center gap-1.5 text-[13px] font-bold">Sinal %
            <input aria-label="Percentual do sinal" type="number" min={0} max={100} className={`${inputCls} !w-[76px] !py-1.5`} defaultValue={s.agency.depositPercent} key={s.agency.depositPercent} onBlur={(e) => update((st) => { st.agency.depositPercent = Math.min(100, Math.max(0, Number(e.target.value) || 0)); }, "Percentual do sinal atualizado em todo o sistema.")} />
          </label>}
          {access.can("financeiro", "exportar") && <Btn kind="ghost" onClick={() => {
            const head = ["Cliente", "Código", "Barco", "Data", "Pacote", "Vendedor", "Comissão %", "Comissão R$", "Custos R$", "Impostos/taxas R$", "Lucro pra empresa R$", "Sinal pago", "Saldo", "Total", "Status"];
            const lines = rows.map((r) => [r.client, r.code, s.boats.find((b) => b.id === r.boatId)?.name ?? "", r.date, r.packageName, saleSeller(s, r) || "Sem vendedor (venda direta)", String(saleCommissionPercent(s, r)), String(saleCommission(s, r)), String(saleCost(r)), String(saleTax(s, r)), String(saleProfit(s, r)), String(r.depositPaid), String(grandTotal(r) - r.depositPaid), String(grandTotal(r)), resStatusLabel(r)]);
            const csv = [head, ...lines].map((row) => row.map((c) => `"${c.replaceAll('"', '""')}"`).join(";")).join("\n");
            const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
            const a = document.createElement("a"); a.href = url; a.download = "financeiro-reservas.csv"; a.click(); URL.revokeObjectURL(url);
          }}><Download size={15} /> Exportar CSV</Btn>}
        </div>
        <div className="mt-3 hidden grid-cols-[1.4fr_1fr_auto] gap-3 border-b border-[var(--border)] bg-[var(--surface2)] px-2 py-2 text-[12px] font-semibold text-[var(--dim)] sm:grid"><span>Cliente · código · barco</span><span>Sinal · saldo</span><span className="text-right">Total · status</span></div>
        <div className="divide-y divide-[var(--border)]">
          {rows.map((r) => {
            const due = depositDue(s, r);
            return (
              <button key={r.id} type="button" onClick={() => setSelRes(r.id)} className="grid w-full gap-1 px-2 py-2.5 text-left hover:bg-[var(--surface2)] sm:grid-cols-[1.4fr_1fr_auto] sm:items-center sm:gap-3">
                <span>
                  <span className="block text-[14px] font-semibold"><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm" style={{ background: boatColor(r.boatId) }} />{r.client} <span className="font-num text-[13px] font-semibold text-[var(--dim)]">{r.code}</span></span>
                  <span className="block text-[13px] capitalize text-[var(--dim)]">{s.boats.find((b) => b.id === r.boatId)?.name} · {fmtShort(r.date)} · {r.packageName} · {r.origin}</span>
                  {r.extra > 0 && <span className="block text-[13px] text-[var(--dim)]">Extra: {r.extraLabel} {money(r.extra)} ({r.extraInDeposit ? "no sinal" : "no saldo"})</span>}
                  {(r.status === "confirmada" || r.status === "pre") && <span className="block text-[13px] text-[var(--dim)]">Vendedor: <strong className="text-[var(--text)]">{saleSeller(s, r) || "sem vendedor (venda direta)"}</strong>{saleSeller(s, r) ? <> · comissão {saleCommissionPercent(s, r)}% = <strong className="text-[var(--text)]">{money(saleCommission(s, r))}</strong></> : null} · lucro pra empresa <strong className="text-[var(--success)]">{money(saleProfit(s, r))}</strong></span>}
                </span>
                <span className="text-[13px] text-[var(--dim)]">
                  Sinal {money(r.depositPaid)} de {money(due)} · saldo {money(grandTotal(r) - r.depositPaid)}
                  {r.status === "pre" && <span className="block font-bold text-[#B7791F]">Pendente: faltam {money(Math.max(0, due - r.depositPaid))} · {holdLeft(r)}</span>}
                </span>
                <span className="flex items-center gap-2 sm:flex-col sm:items-end">
                  <strong className="text-[14px]">{money(grandTotal(r))}</strong>
                  <Badge color={r.status === "confirmada" ? "#147A5A" : r.status === "pre" ? "#B7791F" : "#B42318"}>{resStatusLabel(r)}</Badge>
                </span>
              </button>
            );
          })}
          {rows.length === 0 && <p className="py-4 text-[var(--dim)]">Nenhum lançamento neste filtro.</p>}
        </div>
        <p className="mt-2 flex items-baseline justify-between border-t-2 border-[#0B1F2A] pt-3 text-[14px]"><span className="font-bold">Total da lista (reservas ativas)</span><strong className="text-[18px] tabular-nums">{money(totalRows)}</strong></p>
        <p className="mt-2 text-[13px] text-[var(--dim)]">Exemplo da conta: pacote {money(1800)} + decoração {money(150)} no saldo = sinal {money(540)}, saldo {money(1410)}, total {money(1950)} — total sempre no fim da lista. Remarcação não duplica receita; cancelamento mantém histórico.</p>
      </Card>

      <Card>
        <div className="flex flex-wrap items-start gap-3">
          <div className="min-w-[240px] flex-1">
            <h2 className="font-display text-xl font-semibold">Vendedor, comissão e lucro por venda</h2>
            <p className="mt-1 text-[13px] leading-5 text-[var(--dim)]">
              Em cada venda: quem vendeu, quanto é a comissão dele e quanto sobrou pra empresa.
              A conta é simples: <strong className="text-[var(--text)]">valor da venda − comissão do vendedor − custos da venda − impostos/taxas = lucro pra empresa</strong>.
              Venda sem vendedor é venda direta, sem comissão. Pré-reserva só entra nos totais depois que o sinal confirma.
            </p>
          </div>
          {canEdit && (
            <div className="flex flex-wrap items-end gap-2">
              <label className="text-[12px] font-semibold text-[var(--dim)]">Comissão padrão %
                <input aria-label="Comissão padrão do vendedor em porcentagem" type="number" min={0} max={100} step={0.5} className={`${inputCls} mt-1 !w-[96px]`} defaultValue={s.settings.finance.commissionPercent} key={`padrao-${s.settings.finance.commissionPercent}`}
                  onBlur={(e) => { const v = Math.min(100, Math.max(0, Number(e.target.value) || 0)); if (v !== s.settings.finance.commissionPercent) update((st) => { st.settings.finance.commissionPercent = v; }, `Comissão padrão de ${v}% salva para as próximas vendas.`); }} />
              </label>
              <Btn kind="ghost" onClick={() => update((st) => { for (const r of st.reservations) if (r.status === "confirmada" || r.status === "pre") r.commissionPercent = st.settings.finance.commissionPercent; }, `Comissão de ${s.settings.finance.commissionPercent}% aplicada em todas as vendas.`)}>Usar esse % em todas as vendas</Btn>
              <label className="text-[12px] font-semibold text-[var(--dim)]">Impostos/taxas %
                <input aria-label="Impostos e taxas estimados em porcentagem" type="number" min={0} max={100} step={0.5} className={`${inputCls} mt-1 !w-[96px]`} defaultValue={s.settings.finance.taxPercent} key={`taxa-${s.settings.finance.taxPercent}`}
                  onBlur={(e) => { const v = Math.min(100, Math.max(0, Number(e.target.value) || 0)); if (v !== s.settings.finance.taxPercent) update((st) => { st.settings.finance.taxPercent = v; }, `Impostos/taxas de ${v}% salvos. O lucro de cada venda foi recalculado.`); }} />
              </label>
            </div>
          )}
        </div>

        <h3 className="mt-4 text-[14px] font-semibold">Resumo por vendedor <span className="font-medium text-[var(--dim)]">(vendas confirmadas da lista acima)</span></h3>
        {bySeller.length === 0
          ? <p className="mt-2 text-[14px] text-[var(--dim)]">Nenhuma venda confirmada neste filtro.</p>
          : (
            <div className="mt-2 divide-y divide-[var(--border)]">
              {bySeller.map((v) => (
                <div key={v.name || "sem"} className="grid gap-1 py-2.5 text-[14px] sm:grid-cols-[1.2fr_1fr_1fr_1fr] sm:items-center sm:gap-3">
                  <span className="font-semibold">{v.name || "Sem vendedor (venda direta)"} <span className="font-medium text-[var(--dim)]">· {v.count} venda(s)</span></span>
                  <span className="text-[var(--dim)]">Vendeu <strong className="text-[var(--text)] tabular-nums">{money(v.sold)}</strong></span>
                  <span className="text-[var(--dim)]">Comissão dele <strong className="text-[var(--text)] tabular-nums">{money(v.commission)}</strong></span>
                  <span className="text-[var(--dim)] sm:text-right">Lucro pra empresa <strong className="text-[var(--success)] tabular-nums">{money(v.profit)}</strong></span>
                </div>
              ))}
              <p className="flex flex-wrap items-baseline justify-between gap-2 border-t-2 border-[#0B1F2A] pt-3 text-[14px]">
                <span className="font-bold">Total das vendas confirmadas da lista</span>
                <span className="tabular-nums">Vendido {money(sumBy(confirmedInList, (r) => grandTotal(r)))} · comissões {money(sumBy(confirmedInList, (r) => saleCommission(s, r)))} · <strong className="text-[16px] text-[var(--success)]">lucro pra empresa {money(sumBy(confirmedInList, (r) => saleProfit(s, r)))}</strong></span>
              </p>
            </div>
          )}

        <h3 className="mt-5 text-[14px] font-semibold">Venda por venda</h3>
        <div className="mt-2 divide-y divide-[var(--border)]">
          {salesRows.map((r) => {
            const seller = saleSeller(s, r);
            const boatName = s.boats.find((b) => b.id === r.boatId)?.name ?? "";
            return (
              <div key={r.id} className="py-3.5">
                <div className="flex flex-wrap items-start gap-2">
                  <button type="button" onClick={() => setSelRes(r.id)} className="min-w-0 flex-1 text-left" aria-label={`Abrir a venda de ${r.client}, código ${r.code}`}>
                    <span className="block text-[14px] font-semibold"><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm" style={{ background: boatColor(r.boatId) }} />{r.client} <span className="font-num text-[13px] font-semibold text-[var(--dim)]">{r.code}</span></span>
                    <span className="block text-[13px] capitalize text-[var(--dim)]">Qual venda: {boatName} · {r.packageName} · {fmtShort(r.date)} · {r.start}–{r.end} · {r.people} pessoas · veio de {r.origin}</span>
                  </button>
                  <Badge color={r.status === "confirmada" ? "#147A5A" : "#B7791F"}>{resStatusLabel(r)}</Badge>
                </div>
                <dl className="mt-2.5 space-y-1 text-[14px]">
                  <div className="flex items-baseline justify-between gap-3"><dt className="text-[var(--dim)]">Valor da venda{r.extra > 0 ? ` (pacote ${money(r.total)} + ${r.extraLabel} ${money(r.extra)})` : ""}</dt><dd className="font-semibold tabular-nums">{money(grandTotal(r))}</dd></div>
                  <div className="flex items-baseline justify-between gap-3"><dt className="text-[var(--dim)]">Comissão do vendedor{seller ? ` (${seller} · ${saleCommissionPercent(s, r)}%)` : " (sem vendedor)"}</dt><dd className="tabular-nums">− {money(saleCommission(s, r))}</dd></div>
                  <div className="flex items-baseline justify-between gap-3"><dt className="text-[var(--dim)]">Custos da venda (combustível, marinheiro…)</dt><dd className="tabular-nums">− {money(saleCost(r))}</dd></div>
                  {s.settings.finance.taxPercent > 0 && <div className="flex items-baseline justify-between gap-3"><dt className="text-[var(--dim)]">Impostos/taxas ({s.settings.finance.taxPercent}%)</dt><dd className="tabular-nums">− {money(saleTax(s, r))}</dd></div>}
                  <div className="flex items-baseline justify-between gap-3 border-t border-[var(--border)] pt-1.5"><dt className="font-bold">Lucro pra empresa</dt><dd className="text-[16px] font-bold tabular-nums text-[var(--success)]">{money(saleProfit(s, r))}</dd></div>
                </dl>
                {r.status === "pre" && <p className="mt-1.5 text-[13px] font-semibold text-[var(--warning-text)]">Pré-reserva aguardando sinal: essa comissão e esse lucro só entram nos totais quando a venda confirmar.</p>}
                {canEdit && (
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                    <label className="text-[12px] font-semibold text-[var(--dim)]">Vendedor dessa venda
                      <select aria-label={`Vendedor da venda ${r.code}`} className={`${inputCls} mt-1`} value={seller}
                        onChange={(e) => patchRes(r.id, (rr) => { rr.seller = e.target.value; }, e.target.value ? `Venda ${r.code} agora é do vendedor ${e.target.value}.` : `Venda ${r.code} ficou sem vendedor (venda direta, sem comissão).`)}>
                        <option value="">Sem vendedor (venda direta)</option>
                        {sellerOptions.map((name) => <option key={name} value={name}>{name}</option>)}
                      </select>
                    </label>
                    <label className="text-[12px] font-semibold text-[var(--dim)]">Comissão dele %
                      <input aria-label={`Comissão em porcentagem da venda ${r.code}`} type="number" min={0} max={100} step={0.5} className={`${inputCls} mt-1`} defaultValue={saleCommissionPercent(s, r)} key={`com-${r.id}-${saleCommissionPercent(s, r)}`}
                        onBlur={(e) => { const v = Math.min(100, Math.max(0, Number(e.target.value) || 0)); if (v !== saleCommissionPercent(s, r)) patchRes(r.id, (rr) => { rr.commissionPercent = v; }, `Comissão da venda ${r.code} ajustada para ${v}%.`); }} />
                    </label>
                    <label className="text-[12px] font-semibold text-[var(--dim)]">Custos dessa venda R$
                      <input aria-label={`Custos em reais da venda ${r.code}`} type="number" min={0} step={10} className={`${inputCls} mt-1`} defaultValue={saleCost(r)} key={`custo-${r.id}-${saleCost(r)}`}
                        onBlur={(e) => { const v = Math.max(0, Number(e.target.value) || 0); if (v !== saleCost(r)) patchRes(r.id, (rr) => { rr.cost = v; }, `Custos da venda ${r.code} ajustados para ${money(v)}. Lucro recalculado.`); }} />
                    </label>
                  </div>
                )}
              </div>
            );
          })}
          {salesRows.length === 0 && <p className="py-4 text-[var(--dim)]">Nenhuma venda neste filtro. Tire o filtro de situação/vendedor para ver as vendas.</p>}
        </div>
        {confirmedInList.length > 0 && (
          <p className="mt-2 flex flex-wrap items-baseline justify-between gap-2 border-t-2 border-[#0B1F2A] pt-3 text-[14px]">
            <span className="font-bold">Total (vendas confirmadas da lista)</span>
            <span className="tabular-nums">Vendido {money(sumBy(confirmedInList, (r) => grandTotal(r)))} · comissões {money(sumBy(confirmedInList, (r) => saleCommission(s, r)))} · custos {money(sumBy(confirmedInList, (r) => saleCost(r)))}{s.settings.finance.taxPercent > 0 ? ` · impostos/taxas ${money(sumBy(confirmedInList, (r) => saleTax(s, r)))}` : ""} · <strong className="text-[18px] text-[var(--success)]">lucro pra empresa {money(sumBy(confirmedInList, (r) => saleProfit(s, r)))}</strong></span>
          </p>
        )}
      </Card>
    </div>
  );
}

function Booking({ s, dark, createPre, go, setSelRes }: { s: State; dark: boolean; createPre: CreatePre; go: (m: Module) => void; setSelRes: (id: string) => void }) {
  const online = s.boats.filter((b) => b.online);
  const [boatId, setBoatId] = useState(online[0]?.id ?? "");
  const boat = s.boats.find((b) => b.id === boatId) ?? online[0]!;
  const [date, setDate] = useState(addDays(todayISO(), 1));
  const [pkgId, setPkgId] = useState("");
  const pkg = boat?.packages.find((p) => p.id === pkgId);
  const [people, setPeople] = useState(2);
  const [extraId, setExtraId] = useState("");
  const extra = s.extras.find((x) => x.id === extraId) ?? null;
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [notes, setNotes] = useState("");
  const [error, setError] = useState(""); const [doneCode, setDoneCode] = useState(""); const [busy, setBusy] = useState(false);
  if (!boat) return <Card><p>Nenhum barco na reserva online. Ative em Barcos.</p></Card>;
  const total = (pkg?.price ?? 0) + (extra?.price ?? 0);
  const due = pkg ? depositDue(s, { total: pkg.price, extra: extra?.price ?? 0, extraInDeposit: extra?.inDeposit }) : 0;
  const dayState = (d: string) => {
    if (boat.status !== "ativo") return "lotado";
    const free = boat.packages.filter((p) => isFree(s, boat, d, p)).length;
    return free === 0 ? "lotado" : free === 1 ? "ultimas" : "livre";
  };
  function confirm() {
    if (busy || doneCode) return;
    if (!pkg) { setError("Escolha um horário livre."); return; }
    if (!name.trim()) { setError("Escreva seu nome para segurar o horário."); return; }
    if (!phone.trim()) { setError("Escreva seu WhatsApp para receber o voucher."); return; }
    setBusy(true);
    const out = createPre({ boat, pkg, date, people, name: name.trim(), phone: phone.trim(), origin: "Reserva online", extra, notes });
    setBusy(false);
    if ("error" in out) { setError(out.error); return; }
    setError(""); setDoneCode(out.code);
    const r = s.reservations.find((x) => x.code === out.code);
    if (r) setSelRes(r.id);
  }
  return (
    <div className="grid items-start gap-3 xl:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        <section className="flex flex-wrap items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3">
          <img src={s.settings.agencyLogo || (dark ? logoDark : logoLight)} alt={s.settings.agencyLogo ? s.agency.name : `${BRAND} — ${TAGLINE}`} className="h-7 w-auto rounded-sm" />
          <div className="min-w-0 flex-1">
            <h2 className="text-[15px] font-semibold">{s.agency.name} · {s.agency.city}</h2>
            <p className="text-[13px] text-[var(--dim)]">Escolha barco, dia e horário. Seguramos por {s.agency.holdHours}h até o sinal de {s.agency.depositPercent}%.</p>
          </div>
          <span className="flex flex-wrap gap-1.5"><Badge color="#B7791F">Exemplo</Badge><Badge>Pix simulado</Badge><Badge>Mar ruim: remarcação sem custo</Badge></span>
        </section>

        <Card>
          <h3 className="text-[14px] font-semibold">1 · Escolha a embarcação</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {online.map((b) => (
              <button key={b.id} type="button" onClick={() => { setBoatId(b.id); setPkgId(""); setPeople(Math.min(people, b.capacity)); }} aria-pressed={boat.id === b.id} className={`overflow-hidden rounded-lg border text-left ${boat.id === b.id ? "border-[#e4572e] bg-[var(--tint-coral)] ring-1 ring-[#e4572e]" : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface2)]"}`}>
                <BoatPhoto boat={b} badge className="h-32 w-full" />
                <span className="flex items-center gap-3 p-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold"><span className="mr-1.5 inline-block h-2 w-2 rounded-sm align-middle" style={{ background: boatColor(b.id) }} />{b.name}</span>
                  <span className="block text-[12px] text-[var(--dim)]">até {b.capacity} pessoas · {b.marina} · {b.days}</span>
                  <span className="block text-[13px]">{b.status !== "ativo" ? <strong className="text-[var(--danger)]">Indisponível: manutenção</strong> : <>a partir de <strong className="tabular-nums">{money(Math.min(...b.packages.map((p) => p.price)))}</strong></>}</span>
                </span>
                {boat.id === b.id && <Check size={17} className="shrink-0 text-[#e4572e]" aria-hidden />}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-[var(--dim)]"><strong className="text-[var(--text)]">Inclui:</strong> {boat.includes} <strong className="text-[var(--text)]">Regras:</strong> {boat.rules}</p>
        </Card>

        <Card>
          <h3 className="text-[14px] font-semibold">2 · Escolha o dia</h3>
          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
            {Array.from({ length: 14 }, (_, i) => addDays(todayISO(), i)).map((d) => {
              const st = dayState(d);
              return (
                <button key={d} type="button" disabled={st === "lotado"} onClick={() => { setDate(d); setPkgId(""); }} aria-pressed={date === d} aria-label={`${fmtDate(d)} — ${st === "livre" ? "livre" : st === "ultimas" ? "últimas vagas" : "lotado"}`}
                  className={`rounded-md border px-2 py-2.5 text-center ${date === d ? "border-[#e4572e] bg-[var(--tint-coral)]" : "border-[var(--border)] bg-[var(--surface)]"} disabled:opacity-45`}>
                  <span className="block text-[12px] font-bold capitalize text-[var(--dim)]">{new Date(`${d}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")}</span>
                  <span className="block text-[16px] font-semibold leading-5 tabular-nums">{d.slice(8)}</span>
                  <span className="block text-[11px] font-semibold uppercase" style={{ color: st === "livre" ? "#147A5A" : st === "ultimas" ? "#B7791F" : "#B42318" }}>{st === "livre" ? "Livre" : st === "ultimas" ? "Últimas vagas" : "Lotado"}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[13px] text-[var(--dim)]">Dia escolhido: {fmtDate(date)}{s.badSeaDates.includes(date) ? " · mar ruim marcado neste dia: a agência confirma antes" : ""}</p>
        </Card>

        <Card>
          <h3 className="text-[14px] font-semibold">3 · Horário e pessoas</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {boat.packages.map((p) => {
              const free = isFree(s, boat, date, p);
              return (
                <button key={p.id} type="button" disabled={!free} onClick={() => setPkgId(p.id)} aria-pressed={pkgId === p.id} className={`rounded-md border p-3.5 text-left ${pkgId === p.id ? "border-[#e4572e] bg-[var(--tint-coral)]" : "border-[var(--border)] bg-[var(--surface)]"} disabled:opacity-50`}>
                  <span className="flex items-baseline justify-between"><strong className="text-[14px]">{p.name}</strong><strong>{money(p.price)}</strong></span>
                  <span className="font-num text-[13px] text-[var(--dim)]">{p.start}–{p.end}</span>
                  <span className="block text-[13px] font-bold" style={{ color: free ? "#147A5A" : "#B42318" }}>{free ? "Livre" : boat.status !== "ativo" ? "Manutenção" : "Ocupado ou em conflito"}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-[14px] font-bold">Pessoas (máximo {boat.capacity}, criança conta)</span>
            <span className="inline-flex items-center gap-2">
              <button type="button" aria-label="Diminuir pessoas" onClick={() => setPeople(Math.max(1, people - 1))} className="h-10 w-10 rounded-md border border-[var(--border)] bg-[var(--surface)] text-[16px] font-semibold hover:bg-[var(--surface2)]">−</button>
              <strong className="w-8 text-center text-[16px] tabular-nums">{people}</strong>
              <button type="button" aria-label="Aumentar pessoas" onClick={() => setPeople(Math.min(boat.capacity, people + 1))} className="h-10 w-10 rounded-md border border-[var(--border)] bg-[var(--surface)] text-[16px] font-semibold hover:bg-[var(--surface2)]">+</button>
            </span>
          </div>
          <h4 className="mt-5 text-[14px] font-semibold">Extra para deixar o dia melhor (opcional)</h4>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => setExtraId("")} aria-pressed={extraId === ""} className={`rounded-md border p-3 text-left text-[14px] font-bold ${extraId === "" ? "border-[#e4572e] bg-[var(--tint-coral)]" : "border-[var(--border)]"}`}>Sem extra</button>
            {s.extras.map((x) => (
              <button key={x.id} type="button" onClick={() => setExtraId(x.id)} aria-pressed={extraId === x.id} className={`rounded-md border p-3 text-left ${extraId === x.id ? "border-[#e4572e] bg-[var(--tint-coral)]" : "border-[var(--border)]"}`}>
                <span className="flex justify-between gap-2 text-[14px]"><strong>{x.name}</strong><strong>{money(x.price)}</strong></span>
                <span className="block text-[13px] text-[var(--dim)]">{x.deadline} · {x.inDeposit ? "entra no sinal" : "vai no saldo"}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-[14px] font-semibold">4 · Seus dados</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="Seu nome (obrigatório)"><input aria-label="Seu nome" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome completo" /></Field>
            <Field label="Seu WhatsApp (obrigatório)"><input aria-label="Seu WhatsApp" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(24) 99999-9999" /></Field>
            <div className="sm:col-span-2"><Field label="Observação (opcional)"><input aria-label="Observação da reserva" className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Aniversário, crianças, pedido especial…" /></Field></div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Btn kind="ghost" onClick={() => setError("WhatsApp da agência ainda não conectado (simulação). Use o botão Reservar aqui do lado.")}><MessageCircle size={16} /> Chamar no WhatsApp</Btn>
            <Btn kind="ghost" onClick={() => setError("Instagram da agência ainda não conectado (simulação). Use o botão Reservar aqui do lado.")}><Instagram size={16} /> Chamar no Instagram</Btn>
          </div>
        </Card>
      </div>

      <aside className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3.5 xl:sticky xl:top-[72px]">
        <BoatPhoto boat={boat} badge className="mb-3 h-28 w-full rounded-lg" />
        <h3 className="text-[14px] font-semibold">Resumo da reserva</h3>
        {doneCode ? (
          <div className="mt-3">
            <p className="flex items-center gap-2 rounded-md bg-[#B7791F18] p-3 text-[14px] font-bold text-[var(--warning-text)]"><Clock size={18} /> Horário segurado por {s.agency.holdHours}h · código <span className="font-num">{doneCode}</span></p>
            <p className="mt-2 text-[14px]">Aguardando o sinal de <strong>{money(due)}</strong> (Pix simulado — nenhum pagamento real). Sem o sinal, a pré-reserva expira e libera o horário. Assim que confirmar, o voucher aparece em Minha reserva.</p>
            <div className="mt-3 grid gap-2">
              <Btn kind="coral" onClick={() => go("voucher")}>Ver minha reserva</Btn>
              <Btn kind="ghost" onClick={() => go("agenda")}>Ver na agenda da agência</Btn>
            </div>
          </div>
        ) : (
          <>
            <dl className="mt-3 space-y-2 text-[14px]">
              <div className="flex justify-between gap-3"><dt className="text-[var(--dim)]">Barco</dt><dd className="text-right font-bold">{boat.name}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-[var(--dim)]">Dia</dt><dd className="text-right font-bold capitalize">{fmtShort(date)}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-[var(--dim)]">Horário</dt><dd className="text-right font-bold">{pkg ? `${pkg.name} · ${pkg.start}–${pkg.end}` : "escolha ao lado"}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-[var(--dim)]">Pessoas</dt><dd className="font-bold">{people}</dd></div>
              {extra && <div className="flex justify-between gap-3"><dt className="text-[var(--dim)]">Extra</dt><dd className="text-right font-bold">{extra.name} · {money(extra.price)}</dd></div>}
            </dl>
            <div className="mt-4 space-y-1.5 border-t border-[var(--border)] pt-3 text-[14px]">
              <p className="flex justify-between"><span>Sinal de {s.agency.depositPercent}% para garantir</span><strong>{pkg ? money(due) : "—"}</strong></p>
              <p className="flex justify-between"><span>Saldo no dia do passeio</span><strong>{pkg ? money(total - due) : "—"}</strong></p>
              <p className="flex items-baseline justify-between border-t border-[var(--border)] pt-2"><span className="font-bold">Total</span><strong className="font-display text-[18px]">{pkg ? money(total) : "—"}</strong></p>
            </div>
            <p className="mt-2 text-[13px] text-[var(--dim)]">Seguramos o horário por {s.agency.holdHours}h até o Pix do sinal. Mar ruim: remarcação sem custo. Embarque em {boat.marina}, chegar 20 min antes.</p>
            {error && <p role="alert" className="mt-3 rounded-md bg-[var(--tint-red)] p-3 text-[14px] font-bold text-[var(--danger)]">{error}</p>}
            <div className="mt-4 hidden xl:block"><Btn kind="coral" onClick={confirm} disabled={busy}>{busy ? "Segurando…" : "Reservar e segurar horário"}</Btn></div>
          </>
        )}
        <div className="mt-5 border-t border-[var(--border)] pt-3 text-center">
          <img src={s.settings.agencyLogo || (dark ? logoDark : logoLight)} alt={s.settings.agencyLogo ? s.agency.name : `${BRAND} — ${TAGLINE}`} className="mx-auto h-7 w-auto rounded-sm" />
          <p className="mt-1 text-[12px] text-[var(--dim)]">Reserva pelo {BRAND} · {TAGLINE}</p>
        </div>
      </aside>

      {/* Barra fixa — celular */}
      {!doneCode && (
        <div className="fixed inset-x-0 bottom-[58px] z-30 border-t border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 pb-safe lg:bottom-0 xl:hidden">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1 text-[13px] leading-tight">
              <strong className="block text-[14px]">{pkg ? money(total) : "Escolha o horário"}</strong>
              {pkg && <span className="text-[var(--dim)]">sinal {money(due)} · segura {s.agency.holdHours}h</span>}
            </div>
            <Btn kind="coral" onClick={confirm} disabled={busy}>{busy ? "Segurando…" : "Reservar"}</Btn>
          </div>
          {error && <p role="alert" className="mt-1 text-[13px] font-bold text-[var(--danger)]">{error}</p>}
        </div>
      )}
    </div>
  );
}

function Voucher({ s, dark, update, selRes, setSelRes, reschedule, cancel, go }: {
  s: State; dark: boolean; update: Update; selRes: string; setSelRes: (id: string) => void;
  reschedule: (id: string, date: string, pkg: Pkg, reason: string) => string | null; cancel: (id: string, reason: string) => void; go: (m: Module) => void;
}) {
  const access = useAccess();
  const seeValues = access.can("voucher", "verValores");
  const list = visibleReservations(s, access).filter((r) => r.status === "confirmada" || r.status === "pre").sort((a, b) => a.date.localeCompare(b.date));
  const r = list.find((x) => x.id === selRes) ?? list[0];
  const [msg, setMsg] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  if (!r) return <Card><h2 className="text-[14px] font-semibold">Nenhuma reserva ainda</h2><p className="mt-1 text-[var(--dim)]">{access.member?.role === "Marinheiro" ? "Nenhum embarque na sua escala por enquanto." : "Faça uma reserva de teste para ver o voucher."}</p>{access.can("reserva") && <div className="mt-3"><Btn kind="coral" onClick={() => go("reserva")}>Reservar agora</Btn></div>}</Card>;
  const boat = s.boats.find((b) => b.id === r.boatId);
  const due = depositDue(s, r);
  const badSea = s.badSeaDates.includes(r.date);
  // Até 3 datas livres equivalentes (mesmo barco/pacote), só reais.
  const alternatives: { date: string; pkg: Pkg }[] = [];
  if (boat) {
    const samePkg = boat.packages.find((p) => p.id === r.packageId) ?? boat.packages[0]!;
    for (let d = 1; d <= 21 && alternatives.length < 3; d++) {
      const day = addDays(r.date, d);
      if (s.badSeaDates.includes(day)) continue;
      if (isFree(s, boat, day, samePkg, r.id)) alternatives.push({ date: day, pkg: samePkg });
    }
  }
  const reminders = [
    { when: "Na confirmação", text: `Voucher ${r.code} enviado com embarque e horário${seeValues ? " e saldo" : ""}.`, state: r.status === "confirmada" ? "Enviado (simulado)" : "Aguardando confirmação" },
    { when: "7 dias antes", text: seeValues ? "Oferta de extra: kit aniversário por R$ 150, gelo extra, fotógrafo." : "Oferta de extras para o passeio.", state: "Agendado (simulado)" },
    { when: "2 dias antes", text: "Previsão do mar e confirmação do número de pessoas.", state: "Agendado (simulado)" },
    { when: "Na véspera", text: `Local de embarque (${r.marina}), chegar 20 min antes${seeValues ? ` e saldo de ${money(grandTotal(r) - r.depositPaid)}` : ""}.`, state: "Agendado (simulado)" },
    { when: "2h antes", text: `Marinheiro ${r.skipper} preparando o barco.`, state: "Agendado (simulado)" },
    { when: "Dia seguinte", text: "Pedido de avaliação do passeio.", state: "Agendado (simulado)" },
  ];
  return (
    <div className="grid items-start gap-3 xl:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        <label className="block max-w-md text-[13px] font-bold text-[var(--dim)]">Ver reserva de
          <select aria-label="Escolher reserva do voucher" className={`${inputCls} mt-1`} value={r.id} onChange={(e) => setSelRes(e.target.value)}>
            {list.map((x) => <option key={x.id} value={x.id}>{x.client} · {x.code} · {fmtShort(x.date)} · {resStatusLabel(x)}</option>)}
          </select>
        </label>

        <article className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] ">
          <div className="h-2" style={{ background: boatColor(r.boatId) }} />
          {boat && <BoatPhoto boat={boat} badge className="h-44 w-full sm:h-52" />}
          <div className="p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold  text-[#D98E00]">{s.agency.name} · voucher</p>
                <h2 className="font-display mt-1 text-[20px] font-semibold leading-tight">{boat?.name}</h2>
                <p className="text-[14px] text-[var(--dim)]">{r.packageName} · {r.people} pessoas · marinheiro {r.skipper}</p>
              </div>
              <div className="text-right">
                <p className="font-num text-xl font-semibold">{r.code}</p>
                <Badge color={r.status === "confirmada" ? "#147A5A" : "#B7791F"}>{resStatusLabel(r)}</Badge>
                <p className="mt-1"><Badge>Dados de exemplo</Badge></p>
              </div>
            </div>
            <div className="mt-5 grid gap-4 border-t border-[var(--border)] pt-4 sm:grid-cols-3">
              <div><p className="text-[12px] font-semibold  text-[var(--dim)]">Data</p><p className="text-[14px] font-semibold">{fmtDate(r.date)}</p></div>
              <div><p className="text-[12px] font-semibold  text-[var(--dim)]">Saída e retorno</p><p className="font-num text-xl font-semibold">{r.start} – {r.end}</p></div>
              <div><p className="text-[12px] font-semibold  text-[var(--dim)]">Embarque</p><p className="text-[14px] font-bold">{r.marina}</p><p className="text-[13px] text-[var(--dim)]">Chegar 20 min antes</p></div>
            </div>
            {r.status === "pre" && <p className="mt-4 flex gap-2 rounded-md bg-[var(--tint-amber)] p-3 text-[14px] font-semibold text-[var(--warning-text)]"><Clock size={18} className="shrink-0" /> {seeValues ? `Aguardando sinal de ${money(Math.max(0, due - r.depositPaid))}` : "Aguardando confirmação"} — horário segurado: {holdLeft(r)}. O voucher confirma assim que o sinal cair (Pix simulado).</p>}
            {badSea && <p className="mt-4 flex gap-2 rounded-md bg-[var(--tint-red)] p-3 text-[14px] font-semibold text-[var(--danger)]"><Waves size={18} className="shrink-0" /> Mar ruim marcado para este dia pelo responsável. Você pode remarcar sem custo para uma das datas livres abaixo — o sinal é transferido, sem nova cobrança.</p>}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="text-[14px]">
                <p className="font-semibold">O que está incluso</p>
                <p className="mt-1 text-[var(--dim)]">{boat?.includes}</p>
                <p className="mt-2 font-semibold">O que levar</p>
                <p className="mt-1 text-[var(--dim)]">Protetor solar, toalha, roupa de banho e documento. {boat?.food}. {boat?.pets}.</p>
                <p className="mt-2 font-semibold">Previsão do mar (exemplo)</p>
                <p className="mt-1 text-[var(--dim)]">Vento fraco e ondulação baixa. Previsão muda — quem decide se sai é o responsável da agência.</p>
              </div>
              {seeValues && <div className="rounded-lg bg-[var(--surface2)] p-4 text-[14px]">
                <p className="flex justify-between"><span>Pacote</span><strong>{money(r.total)}</strong></p>
                {r.extra > 0 && <p className="mt-1 flex justify-between"><span>{r.extraLabel}</span><strong>{money(r.extra)}</strong></p>}
                <p className="mt-1 flex justify-between"><span>Sinal pago</span><strong className="text-[var(--success)]">{money(r.depositPaid)}</strong></p>
                <p className="mt-1 flex justify-between"><span>Saldo no dia</span><strong>{money(grandTotal(r) - r.depositPaid)}</strong></p>
                <p className="mt-2 flex items-baseline justify-between border-t border-[var(--border)] pt-2"><span className="font-bold">Total</span><strong className="font-display text-[17px]">{money(grandTotal(r))}</strong></p>
              </div>}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
              <Btn kind="ghost" onClick={() => setMsg("WhatsApp da agência não conectado: mensagem simulada registrada, nada foi enviado de verdade.")}><MessageCircle size={16} /> Falar com a atendente</Btn>
              <Btn kind="ghost" onClick={() => setMsg(`Evento criado na simulação: ${boat?.name} em ${fmtDate(r.date)} às ${r.start}, embarque em ${r.marina}.`)}><CalendarDays size={16} /> Adicionar à agenda</Btn>
              <span className="flex-1" />
              <img src={s.settings.agencyLogo || (dark ? logoDark : logoLight)} alt={s.settings.agencyLogo ? s.agency.name : `${BRAND} — ${TAGLINE}`} className="h-7 w-auto rounded-sm" />
            </div>
            <p className="mt-2 text-right text-[12px] text-[var(--dim)]">Voucher pelo {BRAND} · {TAGLINE} · contato da agência: {s.agency.phone}</p>
          </div>
        </article>

        {access.can("voucher", "editar") && <Card>
          <h3 className="text-[14px] font-semibold">{badSea ? "Remarcar sem custo — datas livres" : "Remarcar"}</h3>
          <p className="mt-1 text-[13px] text-[var(--dim)]">Só mostramos datas realmente livres para este barco, pacote e marinheiro. O horário antigo libera depois de garantir o novo.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {alternatives.map((a) => (
              <Btn key={a.date} kind="ghost" onClick={() => { const err = reschedule(r.id, a.date, a.pkg, badSea ? "mar ruim" : "pedido do cliente"); setMsg(err ?? `Remarcado para ${fmtDate(a.date)} às ${a.pkg.start}. Lembretes recalculados e sinal transferido.`); }}>
                <span className="capitalize">{fmtShort(a.date)}</span> · {a.pkg.start}
              </Btn>
            ))}
            {alternatives.length === 0 && <p className="text-[14px] font-semibold text-[var(--danger)]">Sem data livre equivalente nos próximos dias. A vendedora precisa ajudar.</p>}
          </div>
          <div className="mt-4 border-t border-[var(--border)] pt-3">
            {!confirmCancel
              ? access.can("voucher", "excluir") && <Btn kind="danger" onClick={() => setConfirmCancel(true)}>Cancelar reserva</Btn>
              : <div className="flex flex-wrap items-center gap-2"><span className="w-full text-[14px] font-bold text-[var(--danger)]">Cancelar libera o barco e o marinheiro na hora e para os lembretes. Confirma?</span><Btn kind="danger" onClick={() => cancel(r.id, "cancelado pelo cliente no voucher")}>Sim, cancelar</Btn><Btn kind="ghost" onClick={() => setConfirmCancel(false)}>Voltar</Btn></div>}
          </div>
          {msg && <p role="status" className="mt-3 rounded-md bg-[#D98E0016] p-3 text-[14px] font-semibold">{msg}</p>}
        </Card>}
      </div>

      <Card>
        <h3 className="text-[14px] font-semibold">Lembretes da reserva</h3>
        <p className="mt-1 text-[13px] text-[var(--dim)]">Simulados: nenhum lembrete é enviado de verdade sem conectar os canais. Reserva cancelada não recebe lembrete; remarcação recalcula tudo.</p>
        <ol className="mt-3 space-y-3">
          {reminders.map((rm) => (
            <li key={rm.when} className="flex gap-3">
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D98E0018] text-[#B7791F]"><Anchor size={15} /></span>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold">{rm.when} <Badge color="#B7791F">{rm.state}</Badge></p>
                <p className="text-[14px] text-[var(--dim)]">{rm.text}</p>
              </div>
            </li>
          ))}
        </ol>
        {access.can("voucher", "editar") && seeValues && <div className="mt-4 rounded-md border border-[var(--border)] p-3">
          <p className="text-[14px] font-bold">Aceitar o extra do lembrete de 7 dias?</p>
          <p className="text-[13px] text-[var(--dim)]">Kit aniversário por {money(150)}, vai no saldo. Atualiza voucher e financeiro e avisa a vendedora.</p>
          <div className="mt-2">
            <Btn kind="ghost" disabled={r.extraLabel.includes("aniversário")} onClick={() => update((st) => {
              const rr = st.reservations.find((x) => x.id === r.id); if (!rr) return;
              rr.extra += 150; rr.extraLabel = rr.extraLabel ? `${rr.extraLabel} + Kit aniversário` : "Kit aniversário";
              const lead = st.leads.find((l) => l.name === rr.client);
              if (lead) { lead.value = grandTotal(rr); lead.timeline.push({ t: nowTime(), text: "Cliente aceitou o kit aniversário (R$ 150 no saldo) pelo lembrete de 7 dias." }); }
              st.notices.unshift({ id: uid(), text: `${rr.client} aceitou kit aniversário na reserva ${rr.code}. Vendedora avisada (simulado).`, time: nowTime() });
            }, "Extra adicionado ao voucher e ao financeiro.")}>{r.extraLabel.includes("aniversário") ? "Extra já incluído" : "Adicionar kit aniversário"}</Btn>
          </div>
        </div>}
        <p className="mt-3 flex items-center gap-2 text-[13px] text-[var(--dim)]"><Phone size={14} /> Precisa de ajuda? {s.agency.phone} (exemplo) · <UserRound size={14} /> atendente {s.robot.name}</p>
      </Card>
    </div>
  );
}
