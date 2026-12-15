const ITALY_TIMEZONE = 'Europe/Rome';

const getTodayItaly = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: ITALY_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);

const formattaDataItalia = (isoDate) => {
  const base = isoDate ? new Date(`${isoDate}T12:00:00Z`) : new Date();
  return base.toLocaleDateString('it-IT', {
    timeZone: ITALY_TIMEZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

// Servizio Client-side per recuperare l'oroscopo dal nostro database attraverso le API Vercel
export const getOroscopoDelGiorno = async (sign) => {
  const todayItaly = getTodayItaly();

  // Cache v2: la v1 poteva contenere il testo di ieri etichettato con
  // la data di oggi (bug data UTC lato server), quindi va ignorata.
  const cacheKey = `horoscope_cache_premium_v2_${sign.id}_${todayItaly}`;

  try {
    const cachedData = localStorage.getItem(cacheKey);
    if (cachedData) {
      const parsed = JSON.parse(cachedData);
      // In cache v2 salviamo solo contenuti di oggi, ma ricontrolliamo:
      // se la data del contenuto non è oggi, la cache non vale.
      if (parsed.apiDate === todayItaly) {
        return parsed;
      }
      localStorage.removeItem(cacheKey);
    }

    console.log(`📡 Recupero oroscopo da API per ${sign.name}...`);

    // Chiamata alla nostra API Route (che gestisce la generazione via Gemini sul server)
    const response = await fetch(`/api/horoscopes/today?sign=${sign.id}`);

    if (!response.ok) {
      throw new Error(`Errore API: ${response.status}`);
    }

    const data = await response.json();

    if (data.success) {
      // La data mostrata è quella reale del contenuto (data.date dell'API),
      // mai sovrascritta con oggi: un testo di ieri deve sembrare di ieri.
      const apiDate = data.date || null;
      const isStale = data.isStale === true || (apiDate !== null && apiDate !== todayItaly);
      const result = {
        ...data,
        apiDate,
        isStale,
        date: formattaDataItalia(apiDate)
      };

      // Salviamo in cache solo se il contenuto è davvero di oggi:
      // altrimenti al prossimo accesso riproviamo a prendere quello nuovo.
      if (apiDate === todayItaly && !isStale) {
        localStorage.setItem(cacheKey, JSON.stringify(result));
      }
      return result;
    }

    throw new Error('Dati non validi dalla API');

  } catch (error) {
    console.error("Errore fetch oroscopo:", error);

    // Fallback di emergenza
    return {
      date: formattaDataItalia(),
      apiDate: null,
      isStale: true,
      love: "Al momento non è possibile caricare i dettagli astrali. Riprova più tardi.",
      work: "La connessione con le stelle è disturbata. Torna presto per l'aggiornamento.",
      health: "Riposa e ricarica le energie: domani è un altro giorno.",
      luck: "La fortuna ti sorriderà non appena il cielo si sarà rischiarato.",
      rating: 3,
      luckyNumber: 7,
      tip: "Verifica la tua connessione internet."
    };
  }
};
