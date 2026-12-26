export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Only POST' });
  try {
    const { image, style } = req.body;
    if (!image) return res.status(400).json({ error: 'No image' });
    const key = process.env.GEMINI_API_KEY;
    if (!key) return res.status(500).json({ error: 'API Key missing in Vercel' });

    const styles = {
      1: "professional corporate headshot, navy blazer, white shirt, grey studio background",
      2: "professional corporate headshot, black suit, black tie, dark grey studio background",
      3: "professional headshot, white shirt, plain white background, bright studio lighting",
      4: "professional headshot, grey blazer, light grey background, soft lighting",
      5: "professional outdoor headshot, blurred office building background, natural light",
      6: "professional headshot, light blue casual shirt, office background",
      7: "CEO executive headshot, dark charcoal suit, premium studio, confident look",
      8: "LinkedIn profile headshot, smart casual, clean light background, friendly smile"
    };

    const prompt = `Convert this selfie into a ${styles[style] || styles[1]}. Keep same face, same person, photorealistic, high quality.`;

    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-preview-image-generation:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [
          { text: prompt },
          { inlineData: { mimeType: "image/jpeg", data: image } }
        ]}],
        generationConfig: { responseModalities: ["TEXT", "IMAGE"] }
      })
    });
    const data = await r.json();
    if (data.error) return res.status(500).json({ error: 'AI Error: ' + data.error.message });
    const parts = data?.candidates?.[0]?.content?.parts || [];
    for (let p of parts) {
      if (p.inlineData && p.inlineData.data) {
        return res.status(200).json({ result: "data:image/jpeg;base64," + p.inlineData.data });
      }
    }
    return res.status(500).json({ error: 'AI ne image nahi di' });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
