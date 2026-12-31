export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
  }

  const url = typeof body?.url === 'string' ? body.url.trim() : '';
  if (!url || (!url.startsWith('http://') && !url.startsWith('https://'))) {
    return res.status(400).json({ error: 'A valid http:// or https:// URL is required' });
  }

  // 1. Try TinyURL first
  try {
    const tinyRes = await fetch(
      `https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`
    );
    if (tinyRes.ok) {
      const text = (await tinyRes.text()).trim();
      if (text.startsWith('https://')) {
        return res.status(200).json({ shortUrl: text });
      }
    }
  } catch {
    // Fall through to is.gd
  }

  // 2. Fall back to is.gd
  try {
    const isgdRes = await fetch(
      `https://is.gd/create.php?format=simple&url=${encodeURIComponent(url)}`
    );
    if (isgdRes.ok) {
      const text = (await isgdRes.text()).trim();
      if (text.startsWith('https://')) {
        return res.status(200).json({ shortUrl: text });
      }
    }
  } catch {
    // Handled below
  }

  return res.status(502).json({ error: 'Unable to shorten URL right now' });
}
