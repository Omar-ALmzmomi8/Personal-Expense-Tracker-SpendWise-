/*
 * config.js — front-end settings.
 *
 * USE_MOCK = true  -> the pages talk to a fake back end (js/mock-api.js) that
 *                     stores data in the browser. Use it while the Java API is
 *                     not ready yet.
 * USE_MOCK = false -> the pages call the real Java REST API at API_BASE_URL.
 */
const CONFIG = {
  USE_MOCK: false,
  API_BASE_URL: 'http://localhost:8080/api',
  CURRENCY: 'SAR',
  WARNING_PERCENT: 80,   // US5: first warning
  DANGER_PERCENT: 100,   // US5: stronger warning
  REMINDER_HOUR: 20      // US9: evening reminder after 8 PM
};
