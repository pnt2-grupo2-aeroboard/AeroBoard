import api from './api'

export async function sugerirLugares(aeropuerto) {
  const { data } = await api.post('/functions/v1/lugares', { aeropuerto })
  return data.texto
}