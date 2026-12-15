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
    'Ariete': 'diretto e decisionista: decisioni rapide, inizi, energia da incanalare bene',
    'Toro': 'concreto su soldi e casa: spese, bollette, cucina, calma e sicurezze',
    'Gemelli': 'curioso e comunicativo: messaggi, telefonate, idee veloci e piccoli spostamenti',
    'Cancro': 'sensibile e legato alla famiglia: casa, affetti, ricordi e umore',
    'Leone': 'orgoglioso e visibile: complimenti, presenza, voglia di emergere',
    'Vergine': 'preciso e organizzato: ordine, dettagli, scadenze, salute e abitudini',
    'Bilancia': 'attento a relazioni ed equilibrio: coppia, accordi, diplomazia e armonia',
    'Scorpione': 'intenso e riservato: fiducia, segreti, passione e soldi condivisi',
    'Sagittario': 'libero e in movimento: spostamenti, progetti ampi, sincerità',
    'Capricorno': 'ambizioso e paziente: carriera, responsabilità, risultati concreti',
    'Acquario': 'originale e pieno di idee nuove: amici, soluzioni furbe, tecnologia',
    'Pesci': 'sognatore ed emotivo: creatività, riposo, sensibilità e intuizioni'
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
Seme di variazione del giorno: "${seme}". Usalo per variare tema, apertura, voto, numero, colore e ora: due segni non devono mai sembrare lo stesso testo con il nome cambiato.

COME SCRIVERE
- Dai sempre del tu. Frasi corte e parole di tutti i giorni, come si parla davvero.
- Parla di cose concrete: lavoro, soldi, una telefonata, un messaggio, la stanchezza, una spesa, una persona vicina, una decisione rimandata, un piccolo imprevisto.
- Vietato il gergo astrologico: niente transiti, congiunzioni, quadrature, case, aspetti, energie cosmiche.
- Vietato iniziare una sezione con "La Luna in...", "Il Sole in...", "Venere in...", "Marte in...", "Le stelle dicono...", "Oggi le energie...". Varia sempre le aperture.
- Niente promesse mediche o finanziarie, niente diagnosi: per salute e soldi dai solo consigli generali di buon senso.
- Voto intero da 2 a 5, coerente con il testo: se la giornata è storta o faticosa dai 2, se è mista dai 3, se è bella dai 4 o 5. Non dare 5 a tutti.

SEZIONI (JSON)
- "love": Amore. 2-3 frasi corte, una scena concreta per coppia o single.
- "work": Lavoro e soldi. 2-3 frasi pratiche su lavoro, spese, colleghi o guadagni.
- "health": Salute e benessere. 2 frasi su sonno, movimento, cibo o stress.
- "luck": Fortuna. 1-2 frasi su un'occasione piccola e reale.
- "tip": Consiglio del giorno, una sola azione concreta da fare oggi (max 14 parole).
- "avoid": Da evitare oggi, una sola cosa concreta da non fare (max 14 parole).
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
