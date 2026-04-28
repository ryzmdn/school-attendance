import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { token, functionsVersion } = appParams;

export const base44 = createClient({
  appId: import.meta.env.APP_ID,
  token,
  functionsVersion,
  serverUrl: '',
  requiresAuth: false,
  headers: {
    "api_key": import.meta.env.API_KEY
  }
});
