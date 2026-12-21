export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Only POST' });
  try {
    const { image } = req.body;
    const key = process.env.GEMINI_API_KEY;
    const prompt = "Transform this selfie into a professional Fortune 500 corporate headshot. Studio lighting, grey background, blazer, sharp face, high quality, keep same person, same face, photorealistic.";
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [
          { text: prompt },
          { inlineData: { mimeType: 'image/jpeg', data: image } }
        ]}]
      })
    });
    const data = await r.json();
    const part = data.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (!part) return res.status(500).json({ error: 'AI se photo nahi aayi', raw: data });
    res.status(200).json({ result: `data:image/png;base64,${part.inlineData.data}` });
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
}
