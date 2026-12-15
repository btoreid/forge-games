"""Turn the single-file game (as published in the Claude artifact) into the PWA index.html.
Usage: python3 tools/pwa.py path/to/artifact-index.html
Replaces Google Fonts with self-hosted fonts, adds manifest/icons, registers the
service worker, and stamps sw.js with a cache version derived from the content."""
import hashlib, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
html = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')
html = re.sub(r'\s*<link rel="preconnect"[^>]*>', '', html)
html = re.sub(r'<link href="https://fonts\.googleapis\.com/[^"]*" rel="stylesheet">',
              '<link rel="stylesheet" href="fonts.css">', html)
head = '''<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icons/favicon-64.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
'''
html = html.replace('</head>', head + '</head>', 1)
sw = '''<script>
if ('serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
</script>
'''
html = html.replace('</body>', sw + '</body>', 1)
assert 'fonts.googleapis' not in html, 'font link not replaced'
(root / 'index.html').write_text(html, encoding='utf-8')
ver = hashlib.sha256(html.encode()).hexdigest()[:10]
sw_path = root / 'sw.js'
sw_path.write_text(re.sub(r"const VERSION = '[^']*'", f"const VERSION = '{ver}'", sw_path.read_text()), encoding='utf-8')
print('built index.html, cache version', ver)
