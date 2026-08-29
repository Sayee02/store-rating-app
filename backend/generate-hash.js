const bcrypt = require('bcrypt');

const password = 'Admin@1234';
const hash = bcrypt.hashSync(password, 10);
console.log(hash);
