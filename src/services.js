import axios from "axios";

const API_KEY = "6f8a4648-1f50-4731-81d8-7a319ba45810";
const BASE_URL = "https://api.harvardartmuseums.org";

// prendi tutti gli oggetti filtrati per division con paginazione
export async function fetchObjectsByDivision(division) {
  const allObjects = [];
  let page = 1;
  let hasMorePages = true;
  const size = 100; // Massimo consentito dall'API

  while (hasMorePages) {
    try {
      const response = await axios.get(`${BASE_URL}/object`, {
        params: {
          apikey: API_KEY,
          size,
          page,
          q: `division:"${division}"`,
          classification: "Paintings",
          fields: "id,title,division,people,primaryimageurl",
        },
      });

      const { records, info } = response.data;
      allObjects.push(...records);

      // Controlla se ci sono altre pagine
      hasMorePages = info.next !== null && records.length === size;
      page++;

      // Limite di sicurezza per evitare loop infiniti
      if (page > 50) {
        console.warn(
          `Raggiunto limite di sicurezza di 50 pagine per la divisione ${division}`
        );
        break;
      }
    } catch (error) {
      console.error(
        `Errore nel recuperare la pagina ${page} per la divisione ${division}:`,
        error
      );
      break;
    }
  }

  return {
    data: {
      records: allObjects,
      info: {
        totalrecords: allObjects.length,
      },
    },
  };
}

// Chiamata per dettaglio singolo oggetto
export function fetchObjectById(id) {
  return axios.get(`${BASE_URL}/object/${id}`, {
    params: { apikey: API_KEY },
  });
}

// Lista divisioni ufficiali
// Estrai le divisioni dagli oggetti, deduplicando i valori
let divisionsCache = null;
export async function fetchDivisions(size = 100) {
  if (divisionsCache) {
    return divisionsCache;
  }
  const maxPages = 100;
  const requests = [];
  for (let page = 1; page <= maxPages; page++) {
    requests.push(
      axios.get(`${BASE_URL}/object`, {
        params: {
          apikey: API_KEY,
          size,
          page,
          classification: "Paintings",
          fields: "division",
        },
      })
    );
  }
  const responses = await Promise.all(requests);
  const allDivisions = new Set();
  responses.forEach((response) => {
    const divisionNames = response.data.records
      .map((obj) => obj.division)
      .filter(Boolean);
    divisionNames.forEach((name) => allDivisions.add(name));
  });

  // Mappa divisione -> percorso immagine
  const divisionImages = {
    "Modern and Contemporary Art": "/modern-contemporary.jpg",
    "Asian and Mediterranean Art": "/asian-mediterranean.jpg",
    "European and American Art": "/european-american.jpg",
  };

  divisionsCache = Array.from(allDivisions).map((name) => ({
    name,
    id: name,
    imageUrl: divisionImages[name] || "/default.jpg",
    objectcount: "", // Placeholder
  }));
  return divisionsCache;
}
