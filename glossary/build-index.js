// Static links for crawlers and visitors without JavaScript. The existing app
// enhances this list with definitions, search and filters when available.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

for (const language of ['', 'zh']) {
    const folder = path.join(root, language);
    const file = path.join(folder, 'glossary.html');
    const entries = require(path.join(folder, 'glossary', 'glossary-data.js'));
    const term = item => item.sourceTerm || item.term;
    const links = [...entries].sort((a, b) => term(a).localeCompare(term(b), 'en')).map(item => {
        const href = item.customUrl || 'glossary/' + item.id + '.html';
        if (!fs.existsSync(path.join(folder, href))) throw new Error('Missing term: ' + href);
        return '                    <li><a href="' + escape(href) + '">' + escape(item.term) + '</a></li>';
    });
    const markup = ['                <!-- Static terms -->', '                <ul class="glossary-index-links">',
        ...links, '                </ul>', '                <!-- End static terms -->'].join('\n');
    const old = fs.readFileSync(file, 'utf8');
    const marker = /^                <!-- Static terms -->[\s\S]*?<!-- End static terms -->/m;
    if (!marker.test(old)) throw new Error('Missing static links section in ' + file);
    const updated = old.replace(marker, () => markup);
    if (old === updated) continue;
    if (process.argv.includes('--check')) throw new Error('Run node glossary/build-index.js for ' + file);
    fs.writeFileSync(file, updated);
}
