import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

// Estado completo do sistema (modo de teste, sem conexões externas).
// Os dados iniciais são os exemplos do projeto, editáveis na tela.
function iso(offsetDays: number): string {
  const now = new Date(Date.now() - 3 * 3600_000); // America/Sao_Paulo (UTC-3)
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offsetDays));
  return d.toISOString().slice(0, 10);
}

// Van de translado cadastrada na frota, junto dos barcos: aparece na agenda
// e nas opções de reserva como qualquer embarcação. Valores de exemplo,
// editáveis no cadastro.
function vanBoat() {
  return { id: "van", name: "Van de translado", model: "Sprinter · ar-condicionado", type: "Van", capacity: 15, skipper: "Motorista da van", skipperReserve: "", marina: "Marina Verolme", status: "ativo", online: true, robot: true, days: "Todos os dias", includes: "Motorista, combustível do trajeto combinado e ar-condicionado.", rules: "Criança conta na capacidade. Bagagem no porta-malas. Combinar ponto de encontro e horário na reserva.", childCounts: true, pets: "Cachorro pequeno na caixa de transporte, avisando antes", food: "Pode levar bebida fechada", minAge: "Criança com adulto responsável", photo: "", packages: [
    { id: "v-ida", name: "Translado · ida", start: "07:00", end: "08:00", price: 250 },
    { id: "v-volta", name: "Translado · volta", start: "17:00", end: "18:00", price: 250 },
    { id: "v-dia", name: "Van à disposição · dia inteiro", start: "08:00", end: "18:00", price: 800 },
  ] };
}

function seedState() {
  const hoje = iso(0), amanha = iso(1), d2 = iso(2), d3 = iso(3), d5 = iso(5), d7 = iso(7), d10 = iso(10);
  const hold = new Date(Date.now() + 95 * 60_000).toISOString();
  return {
    version: 1,
    agency: { name: "Passeios.com", city: "Angra dos Reis · RJ", coords: "23°00′S 44°19′W", phone: "(24) 99999-0000", depositPercent: 30, holdHours: 2, prepMinutes: 30, freeRescheduleHours: 48 },
    boats: [
      { id: "sereia", name: "Lancha Sereia", model: "Focker 33", type: "Lancha", capacity: 12, skipper: "Jorge", skipperReserve: "Paulo", marina: "Marina Verolme", status: "ativo", online: true, robot: true, days: "Todos os dias", includes: "Marinheiro, combustível do roteiro padrão, gelo, água, coletes, som Bluetooth e flutuadores.", rules: "Criança conta na capacidade. Cachorro pequeno pode, avisando antes. Pode levar comida e bebida. Churrasco a bordo é extra. Idade mínima: criança acompanhada de adulto.", childCounts: true, pets: "Cachorro pequeno, avisando antes", food: "Pode levar comida e bebida; gelo incluso", minAge: "Criança com adulto responsável", photo: "", packages: [
        { id: "s-manha", name: "Manhã", start: "08:00", end: "12:00", price: 1800 },
        { id: "s-tarde", name: "Tarde", start: "13:00", end: "17:00", price: 1800 },
        { id: "s-dia", name: "Dia inteiro", start: "08:00", end: "16:00", price: 2800 },
        { id: "s-sol", name: "Pôr do sol", start: "16:00", end: "18:00", price: 900 },
      ] },
      { id: "netuno", name: "Lancha Netuno", model: "26 pés", type: "Lancha", capacity: 8, skipper: "Paulo", skipperReserve: "Jorge", marina: "Marina Verolme", status: "ativo", online: true, robot: true, days: "Todos os dias", includes: "Marinheiro, combustível do roteiro padrão, gelo, água e coletes.", rules: "Criança conta na capacidade. Não leva animal. Pode levar comida e bebida. Idade mínima: criança acompanhada de adulto.", childCounts: true, pets: "Não leva animal", food: "Pode levar comida e bebida; gelo incluso", minAge: "Criança com adulto responsável", photo: "", packages: [
        { id: "n-manha", name: "Manhã", start: "08:00", end: "12:00", price: 1300 },
        { id: "n-tarde", name: "Tarde", start: "13:00", end: "17:00", price: 1300 },
        { id: "n-dia", name: "Dia inteiro", start: "08:00", end: "16:00", price: 2100 },
        { id: "n-sol", name: "Pôr do sol", start: "16:00", end: "18:00", price: 700 },
      ] },
      { id: "jetski", name: "Jet Ski Yamaha VX", model: "Yamaha VX", type: "Jet ski", capacity: 2, skipper: "Instrutor Rafa", skipperReserve: "Instrutor Leo", marina: "Marina Verolme", status: "ativo", online: true, robot: true, days: "Todos os dias", includes: "Instrutor, colete e combustível.", rules: "Idade mínima 18 anos para pilotar, com habilitação ou acompanhado do instrutor. Criança conta na capacidade.", childCounts: true, pets: "Não leva animal", food: "Não se aplica", minAge: "18 anos para pilotar", photo: "", packages: [
        { id: "j-30", name: "30 minutos", start: "09:00", end: "09:30", price: 350 },
        { id: "j-30b", name: "30 minutos · tarde", start: "14:00", end: "14:30", price: 350 },
      ] },
      { id: "fly", name: "Flyboard", model: "Equipamento completo", type: "Flyboard", capacity: 1, skipper: "Instrutor Rafa", skipperReserve: "Instrutor Leo", marina: "Marina Verolme", status: "ativo", online: true, robot: true, days: "Sexta a domingo", includes: "Instrutor, equipamento e colete.", rules: "Idade mínima 16 anos. Peso máximo 110 kg. Não leva animal.", childCounts: true, pets: "Não leva animal", food: "Não se aplica", minAge: "16 anos", photo: "", packages: [
        { id: "f-20", name: "20 minutos", start: "10:00", end: "10:20", price: 390 },
        { id: "f-20b", name: "20 minutos · tarde", start: "15:00", end: "15:20", price: 390 },
      ] },
      vanBoat(),
    ],
    vanTranslado: true,
    reservations: [
      { id: "r1", code: "MA-1042", boatId: "sereia", packageId: "s-manha", packageName: "Manhã", date: hoje, start: "08:00", end: "12:00", client: "Família Ribeiro", phone: "(11) 98888-1042", people: 9, total: 1800, extra: 150, extraLabel: "Kit aniversário", depositPaid: 540, extraInDeposit: false, manualRelease: false, status: "confirmada", origin: "WhatsApp", skipper: "Jorge", marina: "Marina Verolme", holdUntil: "", notes: "Aniversário da mãe. Chegar com bolo." },
      { id: "r2", code: "MA-1043", boatId: "netuno", packageId: "n-tarde", packageName: "Tarde", date: hoje, start: "13:00", end: "17:00", client: "Casal Almeida", phone: "(21) 97777-1043", people: 4, total: 1300, extra: 0, extraLabel: "", depositPaid: 390, manualRelease: false, status: "confirmada", origin: "Reserva online", skipper: "Paulo", marina: "Marina Verolme", holdUntil: "", notes: "Lua de mel." },
      { id: "r3", code: "MA-1044", boatId: "sereia", packageId: "s-sol", packageName: "Pôr do sol", date: hoje, start: "16:00", end: "18:00", client: "Grupo da Carol", phone: "(31) 96666-1044", people: 11, total: 900, extra: 0, extraLabel: "", depositPaid: 0, manualRelease: false, status: "pre", origin: "Robô Muse", skipper: "Jorge", marina: "Marina Verolme", holdUntil: hold, notes: "Aguardando sinal no Pix (simulado)." },
      { id: "r4", code: "MA-1045", boatId: "sereia", packageId: "s-dia", packageName: "Dia inteiro", date: d3, start: "08:00", end: "16:00", client: "Empresa Vetor", phone: "(11) 95555-1045", people: 12, total: 2800, extra: 400, extraLabel: "Churrasco a bordo", extraInDeposit: true, depositPaid: 960, manualRelease: false, status: "confirmada", origin: "Anúncio Meta", skipper: "Jorge", marina: "Marina Verolme", holdUntil: "", notes: "Confraternização. Nota para empresa." },
      { id: "r5", code: "MA-1046", boatId: "netuno", packageId: "n-manha", packageName: "Manhã", date: amanha, start: "08:00", end: "12:00", client: "Família Prado", phone: "(19) 94444-1046", people: 7, total: 1300, extra: 0, extraLabel: "", depositPaid: 390, manualRelease: false, status: "confirmada", origin: "WhatsApp", skipper: "Paulo", marina: "Marina Verolme", holdUntil: "", notes: "2 crianças." },
      { id: "r6", code: "MA-1047", boatId: "jetski", packageId: "j-30", packageName: "30 minutos", date: amanha, start: "09:00", end: "09:30", client: "Lucas M.", phone: "(24) 93333-1047", people: 2, total: 350, extra: 0, extraLabel: "", depositPaid: 105, manualRelease: false, status: "confirmada", origin: "Instagram Direct", skipper: "Instrutor Rafa", marina: "Marina Verolme", holdUntil: "", notes: "" },
      { id: "r7", code: "MA-1048", boatId: "netuno", packageId: "", packageName: "Manutenção programada", date: d2, start: "08:00", end: "18:00", client: "Bloqueio interno", phone: "", people: 0, total: 0, extra: 0, extraLabel: "", depositPaid: 0, manualRelease: false, status: "bloqueio", origin: "Manual", skipper: "Paulo", marina: "Marina Verolme", holdUntil: "", notes: "Troca de hélice." },
      { id: "r8", code: "MA-1049", boatId: "sereia", packageId: "s-tarde", packageName: "Tarde", date: d5, start: "13:00", end: "17:00", client: "Turma do André", phone: "(41) 92222-1049", people: 10, total: 1800, extra: 0, extraLabel: "", depositPaid: 200, manualRelease: false, status: "pre", origin: "WhatsApp", skipper: "Jorge", marina: "Marina Verolme", holdUntil: new Date(Date.now() + 70 * 60_000).toISOString(), notes: "Pagou parte do sinal. Falta completar." },
      { id: "r9", code: "MA-1050", boatId: "fly", packageId: "f-20b", packageName: "20 minutos · tarde", date: d7, start: "15:00", end: "15:20", client: "Beatriz S.", phone: "(11) 91111-1050", people: 1, total: 390, extra: 0, extraLabel: "", depositPaid: 117, manualRelease: false, status: "confirmada", origin: "Reserva online", skipper: "Instrutor Rafa", marina: "Marina Verolme", holdUntil: "", notes: "" },
      { id: "r10", code: "MA-1051", boatId: "netuno", packageId: "n-sol", packageName: "Pôr do sol", date: d10, start: "16:00", end: "18:00", client: "Casal Nogueira", phone: "(21) 90000-1051", people: 2, total: 700, extra: 150, extraLabel: "Kit aniversário", extraInDeposit: true, depositPaid: 255, manualRelease: false, status: "confirmada", origin: "Comentário Instagram", skipper: "Paulo", marina: "Marina Verolme", holdUntil: "", notes: "Pedido de casamento surpresa." },
    ],
    leads: [
      { id: "l1", name: "Mariana Costa", channel: "WhatsApp", interest: "Lancha Sereia · manhã", date: d3, people: 10, value: 1800, owner: "Camila", stage: "orcamento", tags: ["tag-retorno"], response: "2 min", summary: "Robô mandou fotos, preço e 2 horários livres. Ela pediu pra segurar até falar com o marido.", nextAction: "Cobrar retorno hoje à tarde", timeline: [{ t: "09:12", text: "Chamou no WhatsApp pedindo lancha para 10 pessoas." }, { t: "09:13", text: "Robô respondeu com Sereia e Netuno e os preços." }, { t: "09:20", text: "Orçamento enviado: manhã R$ 1.800, sinal R$ 540." }] },
      { id: "l2", name: "Grupo da Carol", channel: "WhatsApp", interest: "Pôr do sol · Sereia", date: hoje, people: 11, value: 900, owner: "Camila", stage: "pre", tags: ["tag-grupo"], response: "1 min", summary: "Pré-reserva criada pelo robô. Aguardando sinal de R$ 270.", nextAction: "Confirmar sinal quando cair", timeline: [{ t: "10:02", text: "Pediu pôr do sol para hoje, 11 pessoas." }, { t: "10:04", text: "Robô segurou o horário por 2h e mandou o link de reserva." }] },
      { id: "l3", name: "Felipe Duarte", channel: "Instagram Direct", interest: "Jet ski", date: amanha, people: 2, value: 350, owner: "Priscila", stage: "atendimento", response: "3 min", summary: "Perguntou idade mínima e se precisa de habilitação.", nextAction: "Robô aguardando resposta dele", timeline: [{ t: "08:40", text: "Chamou no Direct vindo do Reels do jet ski." }] },
      { id: "l4", name: "Empresa Vetor", channel: "Anúncio Meta", interest: "Dia inteiro · 12 pessoas", date: d3, people: 12, value: 3200, owner: "Camila", stage: "confirmada", tags: ["tag-grupo"], response: "5 min", summary: "Fechou dia inteiro com churrasco. Sinal pago.", nextAction: "Mandar voucher e lista do que levar", timeline: [{ t: "Ontem", text: "Lead do anúncio. Robô qualificou e passou pra Camila." }, { t: "Ontem", text: "Sinal de R$ 960 confirmado. Reserva MA-1045." }] },
      { id: "l5", name: "Juliana Pires", channel: "Comentário Instagram", interest: "Lancha para aniversário", date: d7, people: 14, value: 0, owner: "Priscila", stage: "negociacao", tags: ["tag-quente", "tag-aniversario", "tag-grupo"], response: "4 min", summary: "Grupo de 14, acima da capacidade da Sereia. Robô passou pra vendedora.", nextAction: "Oferecer 2 lanchas ou reduzir grupo", timeline: [{ t: "11:05", text: "Comentou “quanto custa?” no post do pôr do sol." }, { t: "11:09", text: "Robô chamou no Direct, viu 14 pessoas e passou pra Priscila." }] },
      { id: "l6", name: "Roberto Sales", channel: "WhatsApp", interest: "Flyboard", date: d5, people: 1, value: 390, owner: "Rafael", stage: "novo", response: "—", summary: "Acabou de chamar. Robô ainda não respondeu (simulação).", nextAction: "Robô acolher e perguntar a data", timeline: [{ t: "Agora", text: "Primeira mensagem recebida." }] },
      { id: "l7", name: "Turma do André", channel: "WhatsApp", interest: "Sereia · tarde", date: d5, people: 10, value: 1800, owner: "Rafael", stage: "pre", tags: ["tag-grupo"], response: "2 min", summary: "Pagou R$ 200 de R$ 540 do sinal. Não confirma sem completar ou liberação manual.", nextAction: "Cobrar restante do sinal", timeline: [{ t: "Ontem", text: "Pré-reserva criada. Pagamento parcial registrado." }] },
      { id: "l8", name: "Casal Nogueira", channel: "Comentário Instagram", interest: "Pôr do sol romântico", date: d10, people: 2, value: 850, owner: "Priscila", stage: "confirmada", tags: ["tag-aniversario"], response: "6 min", summary: "Pedido de casamento surpresa com kit aniversário.", nextAction: "Combinar a surpresa 2 dias antes", timeline: [{ t: "2 dias atrás", text: "Veio de comentário, robô levou pro Direct e fechou com a Priscila." }] },
      { id: "l9", name: "Família Ribeiro", channel: "WhatsApp", interest: "Sereia · manhã", date: hoje, people: 9, value: 1950, owner: "Camila", stage: "confirmada", tags: ["tag-aniversario", "tag-grupo"], response: "2 min", summary: "Saiu hoje de manhã com kit aniversário.", nextAction: "Pedir avaliação amanhã", timeline: [{ t: "Semana passada", text: "Reserva confirmada MA-1042." }] },
    ],
    crmTags: [
      { id: "tag-quente", name: "Quente", color: "#E4572E" },
      { id: "tag-aniversario", name: "Aniversário", color: "#D62976" },
      { id: "tag-grupo", name: "Grupo grande", color: "#7A4E9E" },
      { id: "tag-navegou", name: "Já navegou", color: "#147A5A" },
      { id: "tag-desconto", name: "Pediu desconto", color: "#B7791F" },
      { id: "tag-retorno", name: "Retorno", color: "#146C94" },
    ],
    conversations: [
      { id: "c1", leadId: "l2", name: "Grupo da Carol", channel: "WhatsApp", handler: "robo", owner: "Camila", unread: 1, messages: [
        { from: "cliente", text: "Oi! Vocês têm lancha pra hoje no pôr do sol? Somos 11 pessoas.", time: "10:02" },
        { from: "robo", text: "Oi, Carol! Sou a Marina, da Passeios.com. Pra hoje tenho a Lancha Sereia (até 12 pessoas) no pôr do sol, 16h às 18h, por R$ 900. Quer que eu segure esse horário pra você?", time: "10:02" },
        { from: "cliente", text: "Quero! Como faço pra garantir?", time: "10:04" },
        { from: "robo", text: "Segurei pra você por 2 horas. O sinal é 30%: R$ 270. Assim que o Pix cair, sua reserva confirma e eu mando o voucher. Link da reserva: passeios.exemplo/reserva/MA-1044", time: "10:04" },
      ] },
      { id: "c2", leadId: "l5", name: "Juliana Pires", channel: "Instagram Direct", handler: "vendedora", owner: "Priscila", unread: 0, messages: [
        { from: "cliente", text: "Quero comemorar meu aniversário na lancha, somos 14 pessoas.", time: "11:05" },
        { from: "robo", text: "Que legal, Juliana! Nossa maior lancha leva 12 pessoas, então vou chamar a Priscila, nossa vendedora, pra montar a melhor opção pro seu grupo. Já passo seu caso pra ela.", time: "11:06" },
        { from: "vendedora", text: "Oi, Juliana! Sou a Priscila. Pra 14 pessoas eu consigo duas lanchas andando juntas ou a Sereia com 12 a bordo. Qual data você pensou?", time: "11:09" },
      ] },
      { id: "c3", leadId: "l3", name: "Felipe Duarte", channel: "Instagram Direct", handler: "robo", owner: "Priscila", unread: 0, messages: [
        { from: "cliente", text: "Precisa de habilitação pra andar de jet ski?", time: "08:40" },
        { from: "robo", text: "Oi, Felipe! Sem habilitação você anda com nosso instrutor junto. São 30 minutos por R$ 350, colete e combustível inclusos. Quer ver os horários de amanhã?", time: "08:41" },
      ] },
      { id: "c4", leadId: "l1", name: "Mariana Costa", channel: "WhatsApp", handler: "robo", owner: "Camila", unread: 2, messages: [
        { from: "cliente", text: "Bom dia, quanto fica uma lancha pra 10 pessoas no fim de semana?", time: "09:12" },
        { from: "robo", text: "Bom dia, Mariana! Pra 10 pessoas indico a Lancha Sereia (até 12). Manhã ou tarde, 4 horas, R$ 1.800. O sinal pra garantir é R$ 540. Quer que eu veja os horários livres?", time: "09:13" },
        { from: "cliente", text: "Vou falar com meu marido e já te retorno.", time: "09:20" },
      ] },
    ],
    sellers: [
      { id: "v1", name: "Camila", online: true, channels: "WhatsApp · Anúncio Meta", hours: "08h–18h", limit: 8, share: 4, openLeads: 3 },
      { id: "v2", name: "Priscila", online: true, channels: "Instagram Direct · Comentários", hours: "09h–19h", limit: 6, share: 3, openLeads: 3 },
      { id: "v3", name: "Rafael", online: false, channels: "WhatsApp", hours: "Fins de semana · 08h–18h", limit: 5, share: 1, openLeads: 2 },
    ],
    robot: {
      name: "Marina · Passeios.com", on: true, brain: "automático",
      script: "Você é a {atendente}, atendente da {agencia}, agência de passeios de lancha em Angra dos Reis. Fale em português simples, curto e acolhedor, como uma pessoa de verdade no WhatsApp.\n\nSeu trabalho: acolher, perguntar data e quantas pessoas, consultar {barcos} e {agenda_livre}, mandar foto e preço, segurar o horário por 2 horas com sinal de 30% e mandar {link_reserva}. Chame o cliente de {nome_cliente} quando souber o nome.\n\nNunca invente horário, preço ou barco. Só ofereça o que estiver livre na agenda.",
      channels: { whatsapp: true, direct: true, comments: true },
      handoff: { pay: true, bigGroup: true, complaint: true, human: true },
      never: { noDeposit: true, noDiscount: true, noBusy: true, noBadSea: true },
      faq: "Roteiro padrão: Ilhas Botinas, Praia do Dentista e Lagoa Azul (muda com o mar). Criança conta na capacidade. Gelo e água inclusos. Churrasco é extra. Embarque na Marina Verolme, chegar 20 min antes.",
    },
    badSeaDates: [] as string[],
    extras: [
      { id: "x1", name: "Kit aniversário (decoração + bolo)", price: 150, inDeposit: false, deadline: "Pedir até 2 dias antes" },
      { id: "x2", name: "Churrasco a bordo", price: 400, inDeposit: true, deadline: "Pedir até 3 dias antes" },
      { id: "x3", name: "Gelo extra + caixa térmica", price: 60, inDeposit: false, deadline: "Pedir até a véspera" },
      { id: "x4", name: "Fotógrafo a bordo (1h)", price: 350, inDeposit: true, deadline: "Pedir até 5 dias antes" },
    ],
    notices: [] as { id: string; text: string; time: string }[],
    cycleIndex: 0,
    seq: 1052,
    // Configurações do sistema (aparência dia/noite, agência, canais, regras).
    // O cliente completa os padrões que faltarem sem apagar edições.
    settings: { theme: "automatico", scheduleNight: false, density: "confortavel", accent: "marinho", reduceMotion: false, showCounters: true },
  };
}

const stateResponse = z.object({ state: z.record(z.string(), z.unknown()) });

// Acesso: o dono (verificado pela plataforma) vê e salva o estado guardado.
// Quem abre pelo link público, sem ser o dono, vê só a demonstração de
// exemplo gerada na hora — nunca os dados guardados — e não consegue salvar
// nem restaurar nada. Esconder menu na tela não é trava; a trava é aqui.
function isOwner(ctx: { viewer?: { isOwner: boolean } }): boolean {
  return ctx.viewer?.isOwner === true;
}
function requireOwner(ctx: { viewer?: { isOwner: boolean } }): void {
  if (!isOwner(ctx)) {
    throw new Error("Só o dono do sistema pode salvar alterações. No link público, o Bordo abre em modo de demonstração.");
  }
}

export const Actions = {
  getState: defineAction({
    description: "Carrega o estado completo do FlowCRM Náutico (barcos, agenda, CRM, equipe e robô), criando os dados de exemplo editáveis na primeira vez.",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx) {
      // Link público (não é o dono): demonstração de exemplo, sem tocar nos
      // dados guardados.
      if (!isOwner(ctx)) return { state: seedState() as unknown as Record<string, unknown> };
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.appState).where(eq(schema.appState.id, 1));
      const row = rows[0];
      if (row) {
        // Renomeação pedida pelo dono (2026-12-23): a agência de exemplo
        // "Mar Azul Passeios" passa a se chamar "Passeios.com". Só troca os
        // textos exatos do exemplo, e só se o nome ainda for o de exemplo —
        // se o dono já tiver posto outro nome, nada é mexido.
        let parsed = JSON.parse(row.data) as Record<string, unknown>;
        let changed = false;
        const agency = parsed.agency as { name?: unknown } | undefined;
        if (agency?.name === "Mar Azul Passeios") {
          const renamed = row.data
            .replaceAll("Mar Azul Passeios", "Passeios.com")
            .replaceAll("Marina · Mar Azul", "Marina · Passeios.com")
            .replaceAll("Sou a Marina, da Mar Azul.", "Sou a Marina, da Passeios.com.")
            .replaceAll("marazul.exemplo", "passeios.exemplo")
            .replaceAll("@marazul.passeios", "@passeios.com");
          parsed = JSON.parse(renamed) as Record<string, unknown>;
          changed = true;
        }
        // Van de translado na frota (pedido do dono, 2026-12-23): entra uma
        // vez nos dados já salvos. O marcador impede recriar se for excluída.
        const boats = Array.isArray(parsed.boats) ? (parsed.boats as { id?: unknown }[]) : null;
        if (boats && parsed.vanTranslado !== true) {
          if (!boats.some((b) => b?.id === "van")) boats.push(vanBoat());
          parsed.vanTranslado = true;
          changed = true;
        }
        if (changed) {
          await db.update(schema.appState).set({ data: JSON.stringify(parsed), updatedAt: new Date() }).where(eq(schema.appState.id, 1));
        }
        return { state: parsed };
      }
      const state = seedState();
      await db.insert(schema.appState).values({ id: 1, data: JSON.stringify(state) });
      return { state: state as unknown as Record<string, unknown> };
    },
  }),
  saveState: defineAction({
    description: "Salva o estado completo do sistema após qualquer edição feita na tela.",
    request: z.object({ state: z.record(z.string(), z.unknown()) }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      const db = ctx.db<typeof schema>();
      const data = JSON.stringify(args.state);
      const rows = await db.select().from(schema.appState).where(eq(schema.appState.id, 1));
      if (rows[0]) await db.update(schema.appState).set({ data, updatedAt: new Date() }).where(eq(schema.appState.id, 1));
      else await db.insert(schema.appState).values({ id: 1, data });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
  resetExample: defineAction({
    description: "Restaura os dados de exemplo do projeto, apagando as edições de teste.",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx) {
      requireOwner(ctx);
      const db = ctx.db<typeof schema>();
      const state = seedState();
      const data = JSON.stringify(state);
      const rows = await db.select().from(schema.appState).where(eq(schema.appState.id, 1));
      if (rows[0]) await db.update(schema.appState).set({ data, updatedAt: new Date() }).where(eq(schema.appState.id, 1));
      else await db.insert(schema.appState).values({ id: 1, data });
      ctx.invalidateQueries();
      return { state: state as unknown as Record<string, unknown> };
    },
  }),
} satisfies ActionsModule;
