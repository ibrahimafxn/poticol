import {
  makeCounterProvider,
  makeHistogramProvider,
} from '@willsoto/nestjs-prometheus';

export const metricsProviders = [
  makeCounterProvider({
    name: 'http_requests_total',
    help: 'Nombre total de requêtes HTTP',
    labelNames: ['method', 'route', 'status'],
  }),
  makeHistogramProvider({
    name: 'http_request_duration_seconds',
    help: 'Durée des requêtes HTTP en secondes',
    labelNames: ['method', 'route'],
    buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5],
  }),
  makeCounterProvider({
    name: 'auth_login_total',
    help: 'Tentatives de connexion (succès/échec)',
    labelNames: ['success'],
  }),
  makeCounterProvider({
    name: 'rgpd_export_total',
    help: 'Exports RGPD Art.20 déclenchés',
  }),
  makeCounterProvider({
    name: 'rgpd_effacement_total',
    help: 'Effacements RGPD Art.17 déclenchés',
  }),
];
