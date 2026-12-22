const fs = require('node:fs');
const path = require('node:path');

/** Dev-only: Vite serve does not always expose robots/sitemap from `angular.json` assets. */
function serveRootSeoArtifact(req, res) {
  const name = req.url === '/robots.txt' ? 'robots.txt' : 'sitemap.xml';
  const filePath = path.join(__dirname, 'src', name);
  if (!fs.existsSync(filePath)) {
    res.statusCode = 404;
    res.end('Not found');
    return true;
  }
  res.setHeader(
    'Content-Type',
    name.endsWith('.xml') ? 'application/xml; charset=utf-8' : 'text/plain; charset=utf-8',
  );
  res.end(fs.readFileSync(filePath, 'utf8'));
  return true;
}

module.exports = [
  {
    context: ['/robots.txt', '/sitemap.xml'],
    bypass(req, res) {
      return serveRootSeoArtifact(req, res);
    },
  },
  {
    context: ['/api'],
    target: 'http://localhost:3000',
    secure: false,
    changeOrigin: true,
    logLevel: 'debug',
  },
];