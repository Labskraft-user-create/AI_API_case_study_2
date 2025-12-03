const sampleUser = {
  name: 'Jane Doe',
  username: 'janedoe',
  email: 'jane.doe@example.com',
  address: {
    street: 'Main St',
    suite: 'Apt. 1',
    city: 'Metropolis',
    zipcode: '12345'
  },
  phone: '555-1234',
  website: 'example.com',
  company: {
    name: 'Example Co',
    catchPhrase: 'Testing made easy',
    bs: 'test-driven'
  }
};

const updatedUser = Object.assign({}, sampleUser, { name: 'Jane Q. Doe' });

module.exports = {
  sampleUser,
  updatedUser
};
