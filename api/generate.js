export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Only POST' });
  try {
    const { image } = req.body;
    if (!image) return res.status(400).json({ error: 'No image' });
    const key = process.env.GEMINI_API_KEY;
    if (!key) return res.status(500).json({ error: 'API Key missing in Vercel' });
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-preview-image-generation:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [
          { text: "Convert this selfie into a professional corporate headshot. Person in navy blazer, white shirt, grey studio background, studio lighting, keep same face, same person, photorealistic, high quality." },
          { inlineData: { mimeType: "image/jpeg", data: image } }
        ]}],
        generationConfig: { responseModalities: ["TEXT", "IMAGE"] }
      })
    });
    const data = await r.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    for (let p of parts) {
      if (p.inlineData && p.inlineData.data) {
        return res.status(200).json({ result: "data:image/jpeg;base64," + p.inlineData.data });
      }
    }
    return res.status(500).json({ error: 'AI ne image nahi di: ' + JSON.stringify(data).slice(0,300) });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
