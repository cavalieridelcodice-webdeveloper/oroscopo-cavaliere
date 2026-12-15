/**
 * date.js
 * Unica fonte per la data "di oggi": quella italiana (Europe/Rome),
 * non quella UTC. Tra mezzanotte e l'01:00 in Italia (le 02:00 d'estate)
 * in UTC è ancora il giorno prima: usare toISOString() faceva servire
 * l'oroscopo di ieri come se fosse di oggi.
 */

/**
 * Data di oggi in Italia, formato YYYY-MM-DD (es. "2026-12-15").
 */
export function oggiItalia() {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/Rome',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date());
}

/**
 * Ora corrente in Italia, 0-23. Serve alla guardia del cron:
 * Vercel chiama in UTC (22:05 e 23:05), ma la generazione deve
 * partire solo quando a Roma è passata da poco la mezzanotte (ora 0),
 * così copre sia l'ora solare sia l'ora legale.
 */
export function oraItalia() {
    return Number(new Intl.DateTimeFormat('it-IT', {
        timeZone: 'Europe/Rome',
        hour: '2-digit',
        hour12: false
    }).format(new Date())) % 24;
}

/**
 * Data italiana leggibile (es. "15 dicembre 2026") a partire da
 * una stringa YYYY-MM-DD. Mezzogiorno UTC evita slittamenti di giorno.
 */
export function dataEstesaItalia(dateStr) {
    const base = dateStr ? new Date(`${dateStr}T12:00:00Z`) : new Date();
    return base.toLocaleDateString('it-IT', {
        timeZone: 'Europe/Rome',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}
