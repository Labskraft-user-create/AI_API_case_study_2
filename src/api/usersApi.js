const BaseApiClient = require('../baseApiClient');

class UsersApi {
  constructor(client) {
    if (!client || !(client instanceof BaseApiClient)) {
      throw new Error('UsersApi requires a BaseApiClient instance');
    }
    this.client = client;
  }

  async list(params = {}) {
    return this.client.get('/users', { params });
  }

  async getById(id) {
    return this.client.get(`/users/${id}`);
  }

  async create(userPayload) {
    return this.client.post('/users', { body: userPayload });
  }

  async update(id, userPayload) {
    return this.client.put(`/users/${id}`, { body: userPayload });
  }

  async delete(id) {
    return this.client.del(`/users/${id}`);
  }
}

module.exports = UsersApi;
