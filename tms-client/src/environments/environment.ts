// Sprint 4 deployment (Clifford Smith, 12/20/2026): this is the production file (the default build).
// apiBaseUrl now points at the Render web service for the API instead of localhost.
// The development file (environment.development.ts, used by "npm start") still points at localhost:3000.
export const environment = {
  production: true,
  apiBaseUrl: 'https://smith-tms-server.onrender.com'
};
