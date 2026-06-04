const express = require('express');
const fetch   = require('node-fetch');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, '../public')));

/**
 * GET /api/restaurants/:postcode
 * Proxies the Just Eat public API.
 * Just Eat blocks direct browser calls (CORS) but allows server-side requests
 * from residential/datacenter IPs when correct Accept headers are sent.
 */
app.get('/api/restaurants/:postcode', async (req, res) => {
  const raw     = req.params.postcode.replace(/\s+/g, '').toUpperCase();
  // Just Eat uses the outcode (the first half of the postcode) for lookups
  // e.g. "SW1A1AA" → "SW1A", but also accepts the full postcode string
  const JE_URL  = `https://uk.api.just-eat.io/restaurants/bypostcode/${encodeURIComponent(raw)}`;

  try {
    const response = await fetch(JE_URL, {
      headers: {
        'Accept':          'application/json, text/plain, */*',
        'Accept-Language': 'en-GB,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'User-Agent':      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Origin':          'https://www.just-eat.co.uk',
        'Referer':         'https://www.just-eat.co.uk/',
        'sec-ch-ua':       '"Chromium";v="124", "Google Chrome";v="124"',
        'sec-fetch-mode':  'cors',
        'sec-fetch-site':  'same-site',
      },
    });

    if (!response.ok) {
      const body = await response.text();
      console.error(`Just Eat API ${response.status}:`, body.slice(0, 200));
      return res.status(response.status).json({
        error:  `Just Eat responded with ${response.status}`,
        detail: body.slice(0, 200),
      });
    }

    const data = await response.json();
    // Cache for 5 minutes to be kind to Just Eat's servers
    res.set('Cache-Control', 'public, max-age=300');
    res.json(data);

  } catch (err) {
    console.error('Proxy error:', err.message);
    res.status(500).json({ error: 'Failed to reach Just Eat', detail: err.message });
  }
});

// SPA fallback
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`🎰 Takeaway Roulette → http://localhost:${PORT}`);
});
