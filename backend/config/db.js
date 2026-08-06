const mongoose = require('mongoose');

let memoryServer = null;

// falls back to an in-memory mongo instance if MONGO_URI isn't set,
// mostly so i don't have to spin up atlas every time i want to test something
const connectDB = async () => {
  let uri = process.env.MONGO_URI;

  if (!uri) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('MONGO_URI is required in production');
    }
    // eslint-disable-next-line global-require
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('no MONGO_URI set, using in-memory db (data wont persist across restarts)');
  }

  await mongoose.connect(uri);
  console.log(`mongo connected: ${mongoose.connection.host}`);
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
};

module.exports = { connectDB, disconnectDB };
