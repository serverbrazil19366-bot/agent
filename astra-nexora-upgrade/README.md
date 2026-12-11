# Astra Nexora: upgraded build

Fixed and upgraded version of the ChatGPT-made site (`source/` = untouched originals).
`python3 build.py` writes `site/` (clean URLs, shared header/footer, one JS file, local WebP images, SEO files).

- Set `SITE_URL` in build.py when the domain is final.
- Forms: no backend yet; they hand the message to WhatsApp/email honestly. To go live, put an endpoint (e.g. Google Apps Script) in `<meta name="form-endpoint">` (build.py `head()`).
- Legal pages, About timeline and Solutions service list are original ChatGPT text: review before launch.
- Not deployed anywhere.
