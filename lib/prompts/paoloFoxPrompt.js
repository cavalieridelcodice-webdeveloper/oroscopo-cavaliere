/**
 * paoloFoxPrompt.js
 * Prompt per gli oroscopi giornalieri: testi diversi per ogni segno,
 * semplici e concreti, come gli oroscopi più seguiti.
 *
 * Prima: stesso prompt tecnico per tutti, Gemini inventava gli stessi
 * transiti per ogni segno e i testi risultavano uguali, formali e
 * difficili. Ora ogni segno ha carattere e tema propri, un seme
 * data+segno per variare, tono "tu" e sezioni chiare.
 */

// Carattere e tema di fondo per segno: è ciò che rende i testi diversi.
const CARATTERE_SEGNO = {
    'Ariete': 'diretto e impulsivo: decisioni, inizi, energia da sfogare bene',
    'Toro': 'concreto e paziente: soldi, casa, cibo e sicurezze',
    'Gemelli': 'curioso e veloce: messaggi, incontri, idee e piccoli spostamenti',
    'Cancro': 'sensibile e protettivo: famiglia, casa, ricordi e umore',
    'Leone': 'orgoglioso e luminoso: visibilità, complimenti, voglia di emergere',
    'Vergine': 'preciso e pratico: ordine, lavoro di dettaglio, salute e abitudini',
    'Bilancia': 'diplomatico e attento agli altri: coppia, accordi, bellezza e armonia',
    'Scorpione': 'intenso e riservato: fiducia, segreti, passione e soldi condivisi',
    'Sagittario': 'ottimista e libero: viaggi, progetti grandi, sincerità',
    'Capricorno': 'ambizioso e costante: carriera, responsabilità, risultati concreti',
    'Acquario': 'originale e indipendente: amici, idee nuove, tecnologia',
    'Pesci': 'sognante e empatico: creatività, riposo, emozioni e intuizioni'
};

/**
 * Prompt principale.
 * @param {string} signName - Nome del segno in italiano (es. "Ariete")
 * @param {string} date - Data leggibile (es. "15 dicembre 2026")
 * @param {string} [seedDate] - Data YYYY-MM-DD per il seme di variazione
 */
export function generatePaoloFoxPrompt(signName, date, seedDate = '') {
  const carattere = CARATTERE_SEGNO[signName] || 'equilibrato e attento alla giornata';
  const seme = `${seedDate || date}-${signName}`;

  return `Sei un astrologo italiano molto seguito. Scrivi l'oroscopo di oggi per il segno ${signName}, data ${date}.

IL SEGNO DI OGGI
${signName} è ${carattere}. Il testo deve parlare di questo segno e di nessun altro: esempi, consigli e situazioni devono calzare con il suo carattere.
Seme di variazione del giorno: "${seme}". Usalo per scegliere tema, voto, numero e colore: segni diversi e giorni diversi devono dare risultati diversi.

COME SCRIVERE
- Dai del tu a chi legge. Frasi corte e parole semplici, come si parla ogni giorno.
- Ogni sezione: 2-3 frasi concrete, con un esempio o un consiglio pratico (un messaggio da mandare, una spesa da rimandare, una passeggiata, un orario buono).
- Vietato iniziare una sezione con "La Luna in", "Venere in", "Marte in" o simili. Niente elenchi di transiti tecnici: al massimo un riferimento leggero al cielo, spiegato in parole semplici.
- Non promettere miracoli e non dare diagnosi: per la salute solo consigli di benessere generale (sonno, movimento, cibo, riposo).
- Voto da 2 a 5, coerente con il testo: se la giornata è mista dai 3, se è faticosa 2, se è bella 4 o 5. Non dare 5 a tutti.

SEZIONI (JSON)
- "love": Amore. Coppia e single, in modo concreto.
- "work": Lavoro e soldi. Lavoro, spese, guadagni, colleghi.
- "health": Salute e benessere. Energia, sonno, movimento, umore.
- "luck": Fortuna. Occasioni, incontri, piccole sorprese.
- "tip": Consiglio del giorno, una frase breve e diretta (max 12 parole).
- "avoid": Da evitare oggi, una frase breve (max 12 parole).
- "rating": voto intero da 2 a 5.
- "luckyNumber": numero fortunato intero da 1 a 90, diverso in base al seme.
- "color": colore del giorno, una o due parole (es. "blu elettrico").
- "luckyTime": ora fortunata, formato "HH:MM" tra le 07:00 e le 23:00.

FORMATO RISPOSTA (JSON PURO, nessun testo fuori dal JSON):
{
  "rating": 3,
  "love": "...",
  "work": "...",
  "health": "...",
  "luck": "...",
  "tip": "...",
  "avoid": "...",
  "luckyNumber": 7,
  "color": "...",
  "luckyTime": "18:30"
}`;
}

/**
 * Alternative shorter prompt for faster generation
 */
export function generateCompactPrompt(signName, date) {
  return `Oroscopo ${signName} del ${date}, tono semplice e diretto, dai del tu.
  Frasi corte, consigli concreti, niente transiti tecnici.
  Rispondi SOLO con JSON:
  {
    "rating": [2-5],
    "love": "[2 frasi]",
    "work": "[2 frasi]",
    "health": "[2 frasi]",
    "luck": "[2 frasi]",
    "tip": "[consiglio breve]",
    "avoid": "[da evitare, breve]",
    "luckyNumber": [1-90],
    "color": "[colore del giorno]",
    "luckyTime": "[HH:MM]"
  }`;
}
