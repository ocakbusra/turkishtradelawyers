const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function harness(file) {
    const html = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    const source = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
        .map(match => match[1]).find(script => script.includes("var PDF ="));
    const listeners = {};
    const requests = [], events = [], downloads = [];
    let resolve, reject;
    const element = () => ({ hidden: true, style: {}, classList: { add() {}, remove() {} },
        addEventListener() {}, focus() {} });
    const button = { disabled: false, innerHTML: 'Download the PDF' };
    const form = Object.assign(element(), {
        action: 'https://formspree.io/f/mnneobaw',
        dataset: { formId: 'advance-payment-recovery-guide-download' },
        querySelector: () => button,
        addEventListener: (name, listener) => { listeners[name] = listener; }
    });
    const email = Object.assign(element(), { value: 'buyer@example.com' });
    const error = element(), success = element();
    const nodes = { 'advance-payment-guide-modal': element(), openAdvancePaymentGuideBtn: element(),
        advancePaymentGuideClose: element(), 'advance-payment-guide-form': form,
        'advance-payment-guide-email': email, advancePaymentGuideError: error, advancePaymentGuideSuccess: success };
    const document = { getElementById: id => nodes[id], addEventListener() {},
        body: { style: {}, appendChild() {}, removeChild() {} },
        createElement: () => ({ click() { downloads.push(this.href); } }) };
    const context = { document, window: { location: { pathname: '/' + file }, gtag: true },
        gtag: (...args) => events.push(args), setTimeout() {},
        fetch: (url, options) => { requests.push({ url, options }); return new Promise((res, rej) => { resolve = res; reject = rej; }); } };
    vm.runInNewContext(source, context);
    return { requests, events, downloads, button, form, email, error, success,
        submit: () => listeners.submit({ preventDefault() {} }),
        resolve: response => resolve(response), reject: () => reject(new Error('Network error')) };
}

for (const file of ['turkish-supplier-advance-payment-recovery.html', 'zh/turkish-supplier-advance-payment-recovery.html']) {
    test(file + ': waits for acceptance, prevents duplicate submits, then downloads', async () => {
        const h = harness(file);
        const pending = h.submit();
        await h.submit();
        assert.equal(h.requests.length, 1);
        assert.equal(h.button.disabled, true);
        assert.equal(h.downloads.length, 0);
        assert.equal(h.success.hidden, true);
        assert.equal(h.events.length, 0);
        h.resolve({ ok: true });
        await pending;
        assert.equal(h.success.hidden, false);
        assert.equal(h.downloads.length, 1);
        assert.equal(h.button.disabled, false);
        const body = JSON.parse(h.requests[0].options.body);
        assert.equal(body.email, 'buyer@example.com');
        assert.equal(body.form_id, h.form.dataset.formId);
        assert.equal(body.source, '/' + file);
        assert.equal(h.events.filter(event => event[1] === 'pdf_download').length, 1);
        assert(!JSON.stringify(h.events).includes(body.email));
    });
    for (const failure of ['http', 'network']) {
        test(file + ': ' + failure + ' failure keeps email, blocks download and allows retry', async () => {
            const h = harness(file);
            const pending = h.submit();
            if (failure === 'http') h.resolve({ ok: false, status: 429 }); else h.reject();
            await pending;
            assert.equal(h.success.hidden, true);
            assert.equal(h.downloads.length, 0);
            assert.equal(h.events.filter(event => event[1] === 'pdf_download').length, 0);
            assert.equal(h.email.value, 'buyer@example.com');
            assert.notEqual(h.form.style.display, 'none');
            assert.equal(h.button.disabled, false);
            assert(h.error.textContent.includes('hi@turkishtradelawyers.com'));
            const retry = h.submit();
            h.resolve({ ok: true });
            await retry;
            assert.equal(h.downloads.length, 1);
        });
    }
    test(file + ': invalid email does not send or download', async () => {
        const h = harness(file);
        h.email.value = 'invalid';
        await h.submit();
        assert.equal(h.requests.length, 0);
        assert.equal(h.downloads.length, 0);
    });
}
