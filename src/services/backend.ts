import { isDemoMode } from '@/lib/config';
import { demoApi } from '@/demo/store';
import { firebaseApi } from '@/services/firebaseApi';
import type { DataApi } from '@/services/api';

export const api: DataApi = isDemoMode ? demoApi : firebaseApi;
