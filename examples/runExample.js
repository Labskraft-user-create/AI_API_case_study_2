const BaseApiClient = require('../src/baseApiClient');
const UsersApi = require('../src/api/usersApi');
const { sampleUser } = require('../src/testData/users');

async function main() {
  const client = new BaseApiClient({
    baseURL: 'https://jsonplaceholder.typicode.com',
    headers: { 'Accept': 'application/json' }
  });

  const users = new UsersApi(client);

  console.log('Listing users (short):');
  const listRes = await users.list();
  console.log('status:', listRes.status);
  console.log('body length:', Array.isArray(listRes.body) ? listRes.body.length : 'n/a');

  console.log('\nCreating a user (demo):');
  const createRes = await users.create(sampleUser);
  console.log('status:', createRes.status);
  console.log('body:', createRes.body);

  await client.dispose();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
