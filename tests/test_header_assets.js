const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { fileURLToPath, pathToFileURL } = require('node:url');
const { test } = require('node:test');
const vm = require('node:vm');

const root = join(__dirname, '..');
const localRoot = pathToFileURL(root + '/').href;

function element(tag) {
    return {
        tag, children: [], attributes: {}, listeners: {},
        append(...items) { this.children.push(...items); },
        setAttribute(key, value) { this.attributes[key] = value; },
        addEventListener(name, callback) { this.listeners[name] = callback; }
    };
}

for (const scriptFile of ['script.js', 'zh/script.js']) {
    for (const siteRoot of [localRoot, 'https://example.com/preview/']) {
        test(`${scriptFile}: header assets resolve from the script at ${siteRoot}`, () => {
            const source = readFileSync(join(root, scriptFile), 'utf8');
            const scripts = [];
            const document = {
                currentScript: { src: new URL(scriptFile + '?v=test', siteRoot).href },
                querySelector: () => null,
                createElement: () => element('script'),
                head: { appendChild: script => scripts.push(script) }
            };
            const context = vm.createContext({ URL, document });
            vm.runInContext(source.slice(source.indexOf('function loadScriptOnce('), source.indexOf('function enableAnalytics(')), context);
            vm.runInContext(source.slice(source.indexOf('const SITE_ASSET_BASE_URL'), source.indexOf("if (document.readyState === 'loading')", source.indexOf('const SITE_ASSET_BASE_URL'))), context);
            vm.runInContext(source.slice(source.indexOf('// TTL language-selector loader')), context);
            assert.deepEqual(scripts.map(script => script.src), [
                new URL('header-navigation.js', siteRoot).href,
                new URL('language-selector.js?v=20261023', siteRoot).href
            ]);
            if (siteRoot.startsWith('file:')) {
                for (const script of scripts) assert.ok(existsSync(fileURLToPath(script.src)));
            }
        });
    }
}

for (const siteRoot of [localRoot, 'https://example.com/']) {
    for (const page of ['index.html', 'kvkk-data-breach-response-turkey-guide.html', 'glossary/patent-protection.html']) {
        for (const chinese of [false, true]) {
            test(`language selector: ${chinese ? 'Chinese' : 'English'} ${page} at ${siteRoot}`, () => {
                const menu = element('ul');
                const head = element('head');
                let destination;
                const location = new URL((chinese ? 'zh/' : '') + page + '?preview=1#section', siteRoot);
                location.assign = value => { destination = value; };
                const document = {
                    currentScript: { src: new URL('language-selector.js?v=test', siteRoot).href },
                    readyState: 'complete',
                    documentElement: { lang: chinese ? 'zh-CN' : 'en' },
                    querySelector: selector => selector === '.nav-menu, .nav-links' ? menu : null,
                    querySelectorAll: () => [],
                    createElement: element, head
                };
                vm.runInNewContext(readFileSync(join(root, 'language-selector.js'), 'utf8'), { URL, document, location });
                const select = menu.children[0].children[0];
                const stylesheet = head.children.find(item => item.rel === 'stylesheet');
                assert.equal(stylesheet.href, new URL('language-selector.css', siteRoot).href);
                const local = siteRoot.startsWith('file:');
                const enPath = page === 'index.html' && !local ? './' : page;
                const zhPath = 'zh/' + (page === 'index.html' && !local ? '' : page);
                assert.equal(select.children[0].value, new URL(enPath, siteRoot).href + location.search + location.hash);
                assert.equal(select.children[1].value, new URL(zhPath, siteRoot).href + location.search + location.hash);
                select.selectedIndex = chinese ? 0 : 1;
                select.listeners.change();
                assert.equal(destination, select.children[select.selectedIndex].value);
                const alternates = head.children.filter(item => item.rel === 'alternate');
                assert.equal(alternates.length, 2);
                assert.ok(alternates.every(item => item.href.startsWith('https://www.turkishtradelawyers.com/')));
                if (local) {
                    assert.ok(existsSync(fileURLToPath(stylesheet.href)));
                    assert.ok(existsSync(fileURLToPath(destination)));
                }
            });
        }
    }
}
