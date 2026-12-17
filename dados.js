// ===== EDITAR AQUI: contactos e textos =====
const CONFIG = {
  whatsapp: "447470583999"    // só números, com indicativo
};

const AREAS = [
  { problema: "Decisões sem evidência", nome: "Política Social e Investigação", texto: "Estudo de problemas sociais para apoiar decisões informadas.", itens: ["Revisão de evidências", "Análise de políticas públicas", "Relatórios e recomendações"] },
  { problema: "Falhas na justiça", nome: "Criminologia e Justiça Criminal", texto: "Análise do crime e do funcionamento do sistema de justiça.", itens: ["Estudos criminológicos", "Avaliação de práticas de justiça", "Pareceres temáticos"] },
  { problema: "Reincidência no crime", nome: "Prevenção do Crime e Reabilitação", texto: "Estratégias para prevenir o crime e apoiar a reintegração.", itens: ["Desenho de programas de prevenção", "Apoio à reintegração", "Avaliação de resultados"] },
  { problema: "Exclusão social", nome: "Desigualdade Social e Desenvolvimento Comunitário", texto: "Trabalho com comunidades para reduzir desigualdades.", itens: ["Diagnóstico comunitário", "Planos de inclusão", "Envolvimento de parceiros locais"] },
  { problema: "Falta de parceiros", nome: "Consultoria Internacional e Parcerias", texto: "Cooperação entre organizações de diferentes países.", itens: ["Parcerias institucionais", "Projetos internacionais", "Partilha de conhecimento"] }
];

const SERVICOS = ["Serviços de Consultoria", "Investigação e Análise de Políticas Públicas", "Formação e Desenvolvimento de Competências", "Parcerias Estratégicas"];

// [país, cidade, fuso horário]
const PAISES = [["Reino Unido", "Londres", "Europe/London"], ["Angola", "Luanda", "Africa/Luanda"], ["Turquia", "Istambul", "Europe/Istanbul"]];

const HORAS = ["09:00", "10:30", "14:00", "15:30", "17:00"];

const FAQ = [
  ["Como marco uma consulta?", "Escolha o serviço, a data e a hora preferidas e envie o pedido. A marcação só fica confirmada depois da nossa resposta."],
  ["Trabalham com organizações de outros países?", "Sim. Atuamos no Reino Unido, em Angola, na Turquia e em projetos internacionais."],
  ["Onde ficam os meus dados?", "O histórico de pedidos fica guardado apenas no seu navegador. Os dados só nos chegam quando envia o pedido por WhatsApp."]
];
