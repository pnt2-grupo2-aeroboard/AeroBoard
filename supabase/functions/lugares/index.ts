const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  const { aeropuerto } = await req.json();
  const prompt = `Buscá en internet cuáles son los destinos más concurridos
  saliendo de ${aeropuerto} (Buenos Aires) este mes. Dame 5, con una frase
  cada uno, y al final decí cuál recomendás y por qué. Respondé corto.`;

  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent",
    {
      method: "POST",
      headers: {
        "x-goog-api-key": Deno.env.get("GEMINI_API_KEY")!,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
      }),
    }
  );

  const data = await res.json();
  const texto = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") ?? "Sin respuesta";

  return new Response(JSON.stringify({ texto }), {
    headers: { ...cors, "Content-Type": "application/json" },
  });
});