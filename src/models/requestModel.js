// Simple POJO builders for request payloads

function createUserPayload({ name, username, email, address, phone, website, company } = {}) {
  return {
    name: name || '',
    username: username || '',
    email: email || '',
    address: address || null,
    phone: phone || '',
    website: website || '',
    company: company || null
  };
}

module.exports = {
  createUserPayload
};
