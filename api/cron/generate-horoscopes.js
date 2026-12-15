/**
 * Vercel Cron Job API Route
 * Genera gli oroscopi del giorno poco dopo la mezzanotte italiana.
 * Path: /api/cron/generate-horoscopes
 *
 * Vercel Cron chiama l'endpoint con GET (non POST) e l'orario in
 * vercel.json è UTC. Piano Hobby (gratuito): una sola esecuzione al
 * giorno, "5 23 * * *" = 00:05 in Italia d'inverno e 01:05 d'estate.
 * In estate, tra mezzanotte e l'una, gli oroscopi nascono al primo
 * click di un visitatore (generazione on-demand dell'API) e il cron
 * delle 01:05 trova il documento già completo (idempotenza).
 * Per una prova manuale fuori orario: ?force=true (con CRON_SECRET).
 */

import { getPlanetaryTransits, getBasicInterpretation } from '../../lib/services/astrologyService.js';
import { generateAllHoroscopes } from '../../lib/services/geminiService.js';
import { initializeFirebase, saveHoroscopes } from '../../lib/services/firebaseService.js';
import { oggiItalia, oraItalia, dataEstesaItalia } from '../../lib/date.js';

export const config = {
    runtime: 'nodejs',
    maxDuration: 300 // 5 minutes max for cron job
};

export default async function handler(req, res) {
    // Vercel Cron usa GET; POST resta accettato per le prove manuali.
    if (req.method !== 'GET' && req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    // Verify this is a cron job request (security check)
    if (process.env.CRON_SECRET) {
        const authHeader = req.headers.authorization;
        if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
            console.error('❌ Unauthorized cron job attempt');
            return res.status(401).json({ error: 'Unauthorized' });
        }
    }

    const force = req.query?.force === 'true';

    // Guardia oraria Hobby: l'unica chiamata UTC delle 23:05 cade a
    // Roma alle 00:05 d'inverno e alle 01:05 d'estate, quindi sono
    // valide entrambe le ore. Fuori da questa fascia (chiamate manuali
    // o accidentali) si salta, salvo ?force=true.
    if (!force && oraItalia() !== 0 && oraItalia() !== 1) {
        console.log('⏭️ Cron chiamato fuori dalla mezzanotte italiana, salto.');
        return res.status(200).json({ success: true, skipped: true, reason: 'not-midnight-italy' });
    }

    try {
        const date = oggiItalia();
        console.log(`🚀 Starting daily horoscope generation for ${date}...`);
        const startTime = Date.now();

        // Idempotenza: se il documento di oggi è già completo, non rigenerare.
        if (!force) {
            const db = initializeFirebase();
            const existing = await db.collection('horoscopes').doc(date).get();
            const signs = existing.exists ? existing.data()?.signs : null;
            const complete = signs
                && Object.keys(signs).length >= 12
                && Object.values(signs).every((s) => s && s.type === 'premium' && s.love);
            if (complete) {
                console.log(`✅ Oroscopi del ${date} già completi, nessuna rigenerazione.`);
                return res.status(200).json({ success: true, skipped: true, reason: 'already-generated', date });
            }
        }

        // Step 1: Fetch planetary transits (contesto data italiana)
        console.log('📡 Step 1: Fetching planetary transits...');
        const planetaryData = {
            ...(await getPlanetaryTransits()),
            date,
            fullDate: dataEstesaItalia(date)
        };
        const interpretation = getBasicInterpretation(planetaryData);

        // Step 2: Generate horoscopes with Gemini AI
        console.log('🤖 Step 2: Generating horoscopes with AI...');
        const horoscopes = await generateAllHoroscopes(planetaryData, interpretation);

        // Step 3: Save to Firebase con la data italiana
        console.log('💾 Step 3: Saving to Firebase...');
        await saveHoroscopes(date, horoscopes);

        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log(`✅ Horoscope generation completed in ${duration}s`);

        return res.status(200).json({
            success: true,
            message: 'Horoscopes generated successfully',
            date,
            duration: `${duration}s`,
            signsGenerated: Object.keys(horoscopes).length
        });

    } catch (error) {
        console.error('❌ Error generating horoscopes:', error);

        return res.status(500).json({
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
}
