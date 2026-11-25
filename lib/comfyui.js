const { isIP } = require('node:net');

/** Operator-configured creation endpoint; null preserves generator discovery. */
function configuredServer(config) {
    const value = config.comfyuiHost;
    if (value === undefined || value === null || value === '') return null;
    if (typeof value !== 'string') throw new Error('ComfyUI host must be a hostname or IP address');
    const host = value.trim();
    if (!host) return null;
    const hostError = () => new Error('ComfyUI host must be a hostname or IP address, optionally prefixed with http:// or https://; enter the port separately');
    if (/\s/.test(host)) throw hostError();
    const authority = host.replace(/^https?:\/\//i, '').replace(/\/$/, '');
    const ipv6 = isIP(authority) === 6;
    // Check before URL parsing, which would hide an explicitly supplied :80/:443.
    if (!ipv6 && (authority.startsWith('[') ? !/^\[[^\]]+\]$/.test(authority) : authority.includes(':'))) throw hostError();
    let url;
    try {
        const protocol = /^https:/i.test(host) ? 'https' : 'http';
        url = new URL(ipv6 ? `${protocol}://[${authority}]` : /^https?:\/\//i.test(host) ? host : `http://${host}`);
    } catch { throw hostError(); }
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw hostError();
    const hostname = url.hostname;
    if (!hostname.startsWith('[') && (hostname.length > 253 || !hostname.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)))) throw hostError();
    const port = config.comfyuiPort === undefined || config.comfyuiPort === null || config.comfyuiPort === '' ? 8000 : config.comfyuiPort;
    if (!/^\d+$/.test(String(port)) || Number(port) < 1 || Number(port) > 65535) throw new Error('ComfyUI port must be a whole number from 1 to 65535');
    url.port = String(Number(port));
    return url.origin;
}

module.exports = { configuredServer };
