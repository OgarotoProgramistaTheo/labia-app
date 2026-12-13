import { env } from '@/config/env';
import { criarClienteApi } from './apiClient';

/** Cliente único do app. Padrão: /api do próprio site (o Worker em src/servidor/worker.ts). */
export const api = criarClienteApi({ baseUrl: env.VITE_API_URL ?? '/api' });
