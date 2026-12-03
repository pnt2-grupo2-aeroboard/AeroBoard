import { ref } from 'vue'
import { sugerirLugares } from '../services/ia'
import { extraerMsg } from '../services/api'

// guarda la respuesta por aeropuerto para no llamar a Gemini cada vez
const cache = {}

export function useLugaresIA() {
  const texto = ref('')
  const fuentes = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function pedir(aeropuerto) {
    if (cache[aeropuerto]) {
      texto.value = cache[aeropuerto].texto
      fuentes.value = cache[aeropuerto].fuentes
      return
    }
    loading.value = true
    error.value = null
    try {
      const r = await sugerirLugares(aeropuerto)
      texto.value = r.texto
      fuentes.value = r.fuentes ?? []
      cache[aeropuerto] = { texto: texto.value, fuentes: fuentes.value }
    } catch (err) {
      error.value = extraerMsg(err)
    } finally {
      loading.value = false
    }
  }

  return { texto, fuentes, loading, error, pedir }
}