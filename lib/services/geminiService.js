/**
 * geminiService.js
 * Service for generating horoscope content using Google Gemini AI
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { generatePaoloFoxPrompt } from '../prompts/paoloFoxPrompt.js';
import { oggiItalia } from '../date.js';

// Seme deterministico data+segno: stesso giorno e segno danno sempre
// lo stesso fallback (voto, numero, colore), giorni/segni diversi
// danno risultati diversi. Niente più voto sempre 3 e numero casuale.
function semeGiorno(signName, dateStr) {
    const s = `${dateStr || oggiItalia()}-${signName}`;
    let h = 0;
    for (let i = 0; i < s.length; i++) {
        h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
}

const COLORI = ['blu elettrico', 'rosso corallo', 'verde salvia', 'giallo sole', 'viola profondo', 'arancione caldo', 'bianco perla', 'oro', 'turchese', 'rosa cipria', 'nero elegante', 'argento'];

export async function generateHoroscopeForSign(signName, signIndex, planetaryData = {}) {
    const dateStr = planetaryData.date || oggiItalia();
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({
            model: 'gemini-3.5-flash-lite',
            // Temperatura più alta per testi variati + JSON garantito.
            generationConfig: {
                temperature: 0.9,
                responseMimeType: 'application/json'
            }
        });

        const dateContext = planetaryData.fullDate || dateStr;
        const prompt = generatePaoloFoxPrompt(signName, dateContext, dateStr);

        console.log(`🤖 Generating horoscope for ${signName} (${dateContext}) with Gemini AI...`);

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        const horoscope = parseGeminiResponse(text);

        if (!horoscope.rating || !horoscope.love || !horoscope.work || !horoscope.luck) {
            throw new Error('Invalid horoscope format from Gemini');
        }

        console.log(`✅ Horoscope generated for ${signName} (${horoscope.rating} stars)`);

        return {
            ...horoscope,
            type: 'premium',
            generatedAt: new Date().toISOString()
        };
    } catch (error) {
        console.error(`❌ Error generating horoscope for ${signName}:`, error.message);

        // Return fallback horoscope if generation fails
        return getFallbackHoroscope(signName, signIndex, dateStr);
    }
}

/**
 * Parse Gemini response and extract JSON
 */
function parseGeminiResponse(text) {
    try {
        let cleaned = text.trim();
        if (cleaned.startsWith('```json')) {
            cleaned = cleaned.replace(/```json\n?/g, '').replace(/```\n?/g, '');
        } else if (cleaned.startsWith('```')) {
            cleaned = cleaned.replace(/```\n?/g, '');
        }

        const parsed = JSON.parse(cleaned);

        if (parsed.rating) {
            // Voto 2-5 come da prompt: niente 1 punitivi, niente 5 a tutti.
            parsed.rating = Math.max(2, Math.min(5, parseInt(parsed.rating)));
        }
        if (parsed.luckyNumber) {
            parsed.luckyNumber = Math.max(1, Math.min(90, parseInt(parsed.luckyNumber)));
        }

        return parsed;
    } catch (error) {
        console.error('❌ Error parsing Gemini response:', error.message);
        throw new Error('Failed to parse Gemini response as JSON');
    }
}

/**
 * Generate fallback horoscope if AI fails.
 * Tono "tu", più template, voto/numero/colore/ora dal seme data+segno
 * e template scelto anche in base all'indice vero del segno.
 */
function getFallbackHoroscope(signName, signIndex, dateStr) {
    const seme = semeGiorno(signName, dateStr);
    const template = fallbackTemplates[(seme + (signIndex || 0)) % fallbackTemplates.length];

    return {
        rating: 2 + (seme % 4), // 2-5
        love: template.love(signName),
        work: template.work(signName),
        health: template.health(signName),
        luck: template.luck(signName),
        tip: template.tip(signName),
        avoid: template.avoid(signName),
        luckyNumber: 1 + (seme % 90),
        color: COLORI[seme % COLORI.length],
        luckyTime: `${String(7 + (seme % 16)).padStart(2, '0')}:${seme % 2 ? '30' : '00'}`,
        type: 'fallback'
    };
}

/**
 * Generate horoscopes for all 12 zodiac signs
 */
export async function generateAllHoroscopes(planetaryData) {
    const signs = [
        { id: 'aries', name: 'Ariete' },
        { id: 'taurus', name: 'Toro' },
        { id: 'gemini', name: 'Gemelli' },
        { id: 'cancer', name: 'Cancro' },
        { id: 'leo', name: 'Leone' },
        { id: 'virgo', name: 'Vergine' },
        { id: 'libra', name: 'Bilancia' },
        { id: 'scorpio', name: 'Scorpione' },
        { id: 'sagittarius', name: 'Sagittario' },
        { id: 'capricorn', name: 'Capricorno' },
        { id: 'aquarius', name: 'Acquario' },
        { id: 'pisces', name: 'Pesci' }
    ];

    const horoscopes = {};
    const batchSize = 4;

    // Genera in piccoli blocchi paralleli per rispettare i limiti di tempo del cron
    for (let i = 0; i < signs.length; i += batchSize) {
        const batch = signs.slice(i, i + batchSize);
        const results = await Promise.all(
            batch.map((sign, offset) =>
                generateHoroscopeForSign(sign.name, i + offset, planetaryData)
                    .then((data) => [sign.id, data])
            )
        );

        for (const [id, data] of results) {
            horoscopes[id] = data;
        }

        if (i + batchSize < signs.length) {
            await new Promise(resolve => setTimeout(resolve, 300));
        }
    }

    console.log('✅ All horoscopes generated successfully');
    return horoscopes;
}

const fallbackTemplates = [
    {
        love: (sign) => `Oggi in amore ti conviene ascoltare più che parlare, ${sign}. Un messaggio sincero vale più di mille giri di parole.`,
        work: (sign) => `Nel lavoro vai con calma: finisci una cosa alla volta e rimanda le spese non urgenti a domani.`,
        health: (sign) => `Energia a metà: una passeggiata di venti minuti ti rimette in carreggiata più di un caffè in più.`,
        luck: (sign) => `Una piccola occasione può arrivare nel pomeriggio, magari da una persona che non senti da un po'.`,
        tip: (sign) => `Parla chiaro, ma con dolcezza.`,
        avoid: (sign) => `Evita decisioni prese di fretta.`
    },
    {
        love: (sign) => `Giornata buona per farti sentire, ${sign}: in coppia un gesto semplice riaccende la complicità, da single un incontro leggero promette bene.`,
        work: (sign) => `Hai l'energia giusta per iniziare quel progetto rimandato. Parti dal primo passo, piccolo ma concreto.`,
        health: (sign) => `Il corpo risponde bene se lo muovi: sport leggero o scale invece dell'ascensore.`,
        luck: (sign) => `La fortuna premia chi si espone: dì di sì a un invito anche se sei stanco.`,
        tip: (sign) => `Osa un po' di più, senza paura.`,
        avoid: (sign) => `Evita di dire sempre di no.`
    },
    {
        love: (sign) => `Un po' di confusione in amore, ${sign}: non interpretare ogni silenzio. La chiarezza arriva se chiedi con calma.`,
        work: (sign) => `Concentrazione a tratti: metti il telefono in silenzioso per un'ora e chiudi la pratica più importante.`,
        health: (sign) => `Testa piena e sonno leggero: stasera schermi spenti un po' prima del solito.`,
        luck: (sign) => `Oggi la fortuna è discreta: un piccolo risparmio o uno sconto inaspettato.`,
        tip: (sign) => `Ascolta il cuore, poi decidi.`,
        avoid: (sign) => `Evita discussioni la sera tardi.`
    },
    {
        love: (sign) => `In amore conta la presenza, ${sign}: anche solo un caffè insieme, senza telefoni, fa la differenza.`,
        work: (sign) => `Soldi da gestire con testa: controlla un abbonamento o una spesa ricorrente, potresti risparmiare.`,
        health: (sign) => `Bevi più acqua e non saltare i pasti: la stanchezza di oggi è più fame che sonno.`,
        luck: (sign) => `Un numero o una data che ritorna può essere un buon segnale per una piccola scelta.`,
        tip: (sign) => `Fai una cosa alla volta, bene.`,
        avoid: (sign) => `Evita acquisti d'impulso online.`
    },
    {
        love: (sign) => `Sei più dolce del solito, ${sign}, e si nota. In coppia è il giorno giusto per un programma insieme; da single, guarda chi ti fa ridere.`,
        work: (sign) => `Un collega o un cliente può darti una mano: chiedi, non fare tutto da solo.`,
        health: (sign) => `Umore in salita se stai un po' all'aria aperta. Anche dieci minuti bastano.`,
        luck: (sign) => `Giornata fortunata per i piccoli giochi e le scommesse con la vita, senza esagerare.`,
        tip: (sign) => `Sorridi: oggi ti apre porte.`,
        avoid: (sign) => `Evita di isolarti tutto il giorno.`
    },
    {
        love: (sign) => `In amore serve pazienza, ${sign}: l'altra persona ha la testa altrove. Non è un rifiuto, è solo una giornata piena.`,
        work: (sign) => `Lavoro impegnativo ma produttivo: a fine giornata vedrai un risultato concreto del tuo impegno.`,
        health: (sign) => `Schiena e spalle chiedono tregua: alzati e muoviti ogni ora, anche solo due minuti.`,
        luck: (sign) => `La fortuna arriva da una cosa vecchia: un contatto, un'idea o un oggetto che ritrovi.`,
        tip: (sign) => `La costanza oggi vince sul talento.`,
        avoid: (sign) => `Evita di rimandare a domani.`
    }
];
