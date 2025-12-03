function buildQuery(params = {}) {
  const keys = Object.keys(params).filter(k => params[k] !== undefined && params[k] !== null);
  if (!keys.length) return '';
  return '?' + keys.map(k => encodeURIComponent(k) + '=' + encodeURIComponent(String(params[k]))).join('&');
}

function authHeader(token) {
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

module.exports = {
  buildQuery,
  authHeader
};
