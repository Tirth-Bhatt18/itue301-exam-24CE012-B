const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

if (!process.env.MONGO_URI && process.env.DB_STRING) {
  process.env.MONGO_URI = process.env.DB_STRING;
}

if (!process.env.PORT && process.env.BACK_PORT) {
  process.env.PORT = process.env.BACK_PORT;
}
