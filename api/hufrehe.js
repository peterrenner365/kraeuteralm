export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, contact, description, consent, photos } = req.body;

    if (!name || !contact || !description || consent !== true) {
      return res.status(400).json({ error: 'Angaben unvollständig' });
    }
    if (!process.env.RESEND_API_KEY) {
      return res.status(500).json({ error: 'E-Mail-Versand nicht eingerichtet' });
    }

    const attachments = (Array.isArray(photos) ? photos : [])
      .slice(0, 3)
      .filter((p) => typeof p === 'string')
      .map((content, i) => ({ filename: `huf-${i + 1}.jpg`, content }));

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`
      },
      body: JSON.stringify({
        from: 'Kräuteralm <onboarding@resend.dev>',
        to: ['peterrenner10@t-online.de'],
        subject: `Hufrehe-Anfrage für Moritz – ${String(name).slice(0, 80)}`,
        text: `Neue Hufrehe-Anfrage (bitte an Moritz weiterleiten)\n\nName: ${name}\nKontakt: ${contact}\nFotos: ${attachments.length}\nEinwilligung zur Weitergabe an Moritz Straub (Ägypten): ja\n\nBeschreibung:\n${description}`,
        attachments
      })
    });

    if (!response.ok) {
      return res.status(502).json({ error: 'E-Mail konnte nicht gesendet werden' });
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
