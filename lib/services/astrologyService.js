/**
 * astrologyService.js
 * Service for providing date context for Gemini-driven astrological calculations.
 * External API dependencies have been removed to use direct Gemini reasoning.
 */

import { oggiItalia, dataEstesaItalia } from '../date.js';

/**
 * Get current date for planetary transit context.
 * La data è quella italiana (Europe/Rome), non UTC: dopo mezzanotte
 * in Italia il giorno deve essere già quello nuovo.
 * @returns {Object} Basic date information
 */
export async function getPlanetaryTransits() {
    const date = oggiItalia();

    console.log('📅 Using internal date context for Gemini transits:', date);

    return {
        date,
        fullDate: dataEstesaItalia(date),
        timestamp: new Date().toISOString()
    };
}

/**
 * Get basic astrological interpretation placeholders
 * These are now largely handled directly by Gemini reasoning.
 */
export function getBasicInterpretation(planetaryData) {
    return {
        generalMood: 'variabile',
        loveEnergy: 'in evoluzione',
        workEnergy: 'dinamico',
        luckFactor: 3 // Default value
    };
}
