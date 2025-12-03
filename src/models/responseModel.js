// Simple normalizer to produce consistent POJO responses

function normalizeResponse({ status, headers, body } = {}) {
  return {
    status: status || 0,
    headers: headers || {},
    body: body === undefined ? null : body
  };
}

module.exports = {
  normalizeResponse
};
