const test = require('node:test');
const assert = require('node:assert/strict');
const { configuredServer } = require('../lib/comfyui');

test('blank ComfyUI host preserves auto-detection', () => {
    assert.equal(configuredServer({}), null);
    assert.equal(configuredServer({ comfyuiHost: ' ', comfyuiPort: 8000 }), null);
});

test('ComfyUI host and port compose HTTP, HTTPS and IPv6 endpoints', () => {
    assert.equal(configuredServer({ comfyuiHost: 'comfyui.internal' }), 'http://comfyui.internal:8000');
    assert.equal(configuredServer({ comfyuiHost: '10.8.30.23', comfyuiPort: 8123 }), 'http://10.8.30.23:8123');
    assert.equal(configuredServer({ comfyuiHost: 'https://comfyui.lab.spiralfrenzy.com', comfyuiPort: 443 }), 'https://comfyui.lab.spiralfrenzy.com');
    assert.equal(configuredServer({ comfyuiHost: '::1', comfyuiPort: 8000 }), 'http://[::1]:8000');
    assert.equal(configuredServer({ comfyuiHost: 'https://::1', comfyuiPort: 443 }), 'https://[::1]');
});

test('invalid ComfyUI hosts and ports are refused rather than guessed', () => {
    for (const comfyuiHost of ['host:8000', 'http://user:pass@host', 'host/path', 'host?x=1', 'host#x', 'ftp://host', 'a b', 'a\nb', 'http://host:80']) {
        assert.throws(() => configuredServer({ comfyuiHost }), /host/i, comfyuiHost);
    }
    for (const comfyuiPort of [0, -1, 65536, 12.5, 'abc', '8000/path']) {
        assert.throws(() => configuredServer({ comfyuiHost: 'host', comfyuiPort }), /port/i);
    }
});
