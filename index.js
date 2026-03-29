const app = require('./src/app');

// The server is already started in src/app.js, but typically it is started here in index.js
// If we want to start it here, we should remove app.listen from src/app.js
// For now, simply requiring app is fine since app.js starts the server.
