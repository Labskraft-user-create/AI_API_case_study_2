const { request: playwrightRequest } = require('playwright');

function _buildQuery(params = {}) {
  const keys = Object.keys(params || {}).filter(k => params[k] !== undefined && params[k] !== null);
  if (!keys.length) return '';
  return '?' + keys.map(k => encodeURIComponent(k) + '=' + encodeURIComponent(String(params[k]))).join('&');
}

class BaseApiClient {
  constructor({ baseURL = '', headers = {}, timeout = 30000 } = {}) {
    this.baseURL = baseURL;
    this.defaultHeaders = Object.assign({}, headers);
    this.timeout = timeout;
    this.requestContext = null;
  }

  async _ensureContext() {
    if (!this.requestContext) {
      this.requestContext = await playwrightRequest.newContext({
        baseURL: this.baseURL || undefined,
        extraHTTPHeaders: this.defaultHeaders,
        timeout: this.timeout
      });
    }
  }

  async request(method, path, { headers = {}, params = {}, body = undefined } = {}) {
    await this._ensureContext();
    const query = _buildQuery(params);
    const url = `${path}${query}`;

    const mergedHeaders = Object.assign({}, this.defaultHeaders, headers);
    let data = undefined;
    if (body !== undefined) {
      if (typeof body === 'string' || Buffer.isBuffer(body)) data = body;
      else {
        try {
          data = JSON.stringify(body);
          mergedHeaders['content-type'] = mergedHeaders['content-type'] || 'application/json';
        } catch (e) {
          data = String(body);
        }
      }
    }

    const response = await this.requestContext.fetch(url, {
      method: method.toUpperCase(),
      headers: mergedHeaders,
      data
    });

    const resHeaders = {};
    for (const [k, v] of Object.entries(response.headers())) resHeaders[k.toLowerCase()] = v;

    let parsedBody = null;
    try {
      parsedBody = await response.json();
    } catch (e) {
      try {
        parsedBody = await response.text();
      } catch (e2) {
        parsedBody = null;
      }
    }

    return {
      status: response.status(),
      headers: resHeaders,
      body: parsedBody,
      raw: response
    };
  }

  async get(path, opts) {
    return this.request('GET', path, opts);
  }

  async post(path, opts) {
    return this.request('POST', path, opts);
  }

  async put(path, opts) {
    return this.request('PUT', path, opts);
  }

  async del(path, opts) {
    return this.request('DELETE', path, opts);
  }

  async dispose() {
    if (this.requestContext) {
      await this.requestContext.dispose();
      this.requestContext = null;
    }
  }
}

module.exports = BaseApiClient;
