const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  const { aeropuerto } = await req.json();
  const prompt = `Usá Google para buscar los destinos más concurridos desde ${aeropuerto}
  (Buenos Aires) usando los datos más recientes que encuentres: estadísticas de ANAC,
  Aeropuertos Argentina, rutas con más vuelos u ocupación, temporada actual y noticias de turismo.
  Si no hay datos del último mes exacto, usá los últimos meses o la temporada actual y aclaralo.
  Siempre nombrá 5 ciudades reales. Respondé SOLO con este formato, sin introducción:

  En el último mes, los destinos más concurridos desde ${aeropuerto} fueron:
  1° Ciudad: dato concreto
  2° Ciudad: dato concreto
  3° Ciudad: dato concreto
  4° Ciudad: dato concreto
  5° Ciudad: dato concreto

  Recomendado: Ciudad, porque ...`;

  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent",
    {
      method: "POST",
      headers: {
        "x-goog-api-key": Deno.env.get("GEMINI_API_KEY"),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
      }),
    }
  );

  const data = await res.json();

  // si Gemini falla, devolvemos su error para verlo en pantalla
  if (!res.ok) return json({ message: "Gemini: " + (data.error?.message ?? res.status) }, 502);

  const candidato = data.candidates?.[0];
  const texto = candidato?.content?.parts?.map((p) => p.text).join("") ?? "Sin respuesta";

  // las páginas donde buscó Gemini, para mostrar que los datos son reales
  const fuentes = (candidato?.groundingMetadata?.groundingChunks ?? [])
    .map((c) => c.web)
    .filter(Boolean)
    .map((w) => ({ titulo: w.title, url: w.uri }))
    .filter((f, i, lista) => lista.findIndex((x) => x.titulo === f.titulo) === i);

  return json({ texto, fuentes });
});