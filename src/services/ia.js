import api from './api'

// Gemini busca en Google antes de responder: puede tardar más que los 5 s de api.js
export async function sugerirLugares(aeropuerto) {
  const { data } = await api.post('/functions/v1/lugares', { aeropuerto }, { timeout: 60000 })
  return data
}
