import { ref } from 'vue'
import { sugerirLugares } from '../services/ia'
import { extraerMsg } from '../services/api'

export function useLugaresIA() {
  const texto = ref('')
  const loading = ref(false)
  const error = ref(null)

  async function pedir(aeropuerto) {
    loading.value = true
    error.value = null
    try {
      texto.value = await sugerirLugares(aeropuerto)
    } catch (err) {
      error.value = extraerMsg(err)
    } finally {
      loading.value = false
    }
  }

  return { texto, loading, error, pedir }
}