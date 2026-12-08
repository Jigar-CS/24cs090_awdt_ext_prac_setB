const NodeCache = require('node-cache');

// 60-second TTL in-memory cache for frequently requested doctor data
const cache = new NodeCache({ stdTTL: 60 });

const DOCTORS_CACHE_KEY = 'doctors:all';

module.exports = {
  cache,
  DOCTORS_CACHE_KEY,
};
