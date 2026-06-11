import { ApiReport, CreateUserPayload, Report, ReportEntities, ReportStats, ReportStatus, UpdateUserPayload, UserAccount, UserRole } from '../types';

const RAW_API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:3000/api/v1';
const API_ROOT_URL = RAW_API_BASE_URL.replace(/\/+$/, '');
const REPORTS_URL = `${API_ROOT_URL}/reports`;
const AUTH_URL = `${API_ROOT_URL}/auth`;
const USERS_URL = `${API_ROOT_URL}/users`;

export const AUTH_TOKEN_KEY = 'siagateks_token';
export const AUTH_USER_KEY = 'siagateks_user';

const parseEntities = (entities: ApiReport['entities']): ReportEntities => {
  if (typeof entities === 'string') {
    try {
      return JSON.parse(entities || '{}') as ReportEntities;
    } catch {
      return {};
    }
  }

  return entities ?? {};
};

const mapReport = (report: ApiReport): Report => ({
  ...report,
  entities: parseEntities(report.entities),
});

const readErrorMessage = async (res: Response, fallback: string): Promise<string> => {
  try {
    const body = await res.json() as { error?: string; message?: string };
    return body.error || body.message || fallback;
  } catch {
    return fallback;
  }
};

interface ApiSuccessResponse<T> {
  status?: string;
  data?: T;
}

interface LoginResponse {
  token: string;
  user: {
    id: string;
    name: string;
    phone: string;
    role: string;
  };
}

interface UpdateUserRolePayload {
  role: UserRole;
}

const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  return localStorage.getItem(AUTH_TOKEN_KEY);
};

const buildHeaders = (base: Record<string, string> = {}, withAuth = false): Record<string, string> => {
  if (!withAuth) {
    return base;
  }

  const token = getAuthToken();
  if (!token) {
    return base;
  }

  return {
    ...base,
    Authorization: `Bearer ${token}`,
  };
};

export const loginAPI = async (phone: string, password: string): Promise<LoginResponse> => {
  const res = await fetch(`${AUTH_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, password }),
  });

  if (!res.ok) {
    const message = await readErrorMessage(res, `Gagal login: ${res.status}`);
    throw new Error(message);
  }

  const result = await res.json() as ApiSuccessResponse<LoginResponse>;
  if (result.status !== 'success' || !result.data?.token) {
    throw new Error('Respons login tidak valid dari server');
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(AUTH_TOKEN_KEY, result.data.token);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.data.user));
  }

  return result.data;
};

export const logoutAPI = (): void => {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
};

export const hasStoredAuthToken = (): boolean => {
  return Boolean(getAuthToken());
};

export const validateSessionAPI = async (): Promise<boolean> => {
  const token = getAuthToken();
  if (!token) {
    return false;
  }

  try {
    const res = await fetch(`${REPORTS_URL}/stats`, {
      headers: buildHeaders({}, true),
    });

    if (!res.ok) {
      if (res.status === 401) {
        logoutAPI();
      }
      return false;
    }

    return true;
  } catch {
    return false;
  }
};

export const fetchReportsAPI = async (): Promise<Report[]> => {
  const res = await fetch(REPORTS_URL, {
    headers: buildHeaders({}, true),
  });

  if (!res.ok) {
    const message = await readErrorMessage(res, `Gagal mengambil data laporan: ${res.status}`);
    throw new Error(message);
  }

  const result = await res.json() as ApiSuccessResponse<ApiReport[]>;

  if (result.status !== 'success' || !Array.isArray(result.data)) {
    return [];
  }

  return result.data.map(mapReport);
};

interface CreateReportPayload {
  text: string;
  location: string;
  reporterContact: string;
  userId?: string;
}

export const createReportAPI = async ({
  text,
  location,
  reporterContact,
  userId,
}: CreateReportPayload): Promise<Report> => {
  const payload = JSON.stringify({
    text,
    location,
    reporter_contact: reporterContact,
    ...(userId ? { user_id: userId } : {}),
  });

  const sendCreateRequest = async (withAuth: boolean): Promise<Response> => {
    return fetch(REPORTS_URL, {
      method: 'POST',
      headers: buildHeaders({ 'Content-Type': 'application/json' }, withAuth),
      body: payload,
    });
  };

  let res = await sendCreateRequest(true);

  // If stored token is stale/invalid, backend rejects when Authorization is present.
  // Retry as guest so report creation still works.
  if (res.status === 401 || res.status === 403) {
    res = await sendCreateRequest(false);
  }

  if (!res.ok) {
    const message = await readErrorMessage(res, `Gagal membuat laporan: ${res.status}`);
    throw new Error(message);
  }

  const result = await res.json() as ApiSuccessResponse<ApiReport>;
  if (!result.data) {
    throw new Error('Server tidak mengembalikan data laporan baru');
  }

  return mapReport(result.data);
};

export const createReportSimulationAPI = async ({
  text,
  location,
  reporterContact,
  userId,
}: CreateReportPayload): Promise<Report> => {
  return createReportAPI({
    text,
    location,
    reporterContact,
    userId,
  });
};

export const updateReportStatusAPI = async (id: string, status: ReportStatus): Promise<Report> => {
  const res = await fetch(`${REPORTS_URL}/${id}/status`, {
    method: 'PUT',
    headers: buildHeaders({ 'Content-Type': 'application/json' }, true),
    body: JSON.stringify({ status }),
  });

  if (!res.ok) {
    const message = await readErrorMessage(res, `Gagal memperbarui status laporan: ${res.status}`);
    throw new Error(message);
  }

  const result = await res.json() as ApiSuccessResponse<ApiReport>;
  if (!result.data) {
    throw new Error('Server tidak mengembalikan data laporan yang diperbarui');
  }

  return mapReport(result.data);
};

export const fetchReportStatsAPI = async (): Promise<ReportStats> => {
  const res = await fetch(`${REPORTS_URL}/stats`, {
    headers: buildHeaders({}, true),
  });

  if (!res.ok) {
    const message = await readErrorMessage(res, `Gagal mengambil statistik laporan: ${res.status}`);
    throw new Error(message);
  }

  const result = await res.json() as ApiSuccessResponse<ReportStats>;
  if (result.status !== 'success' || !result.data) {
    return { total: 0, kritis: 0, selesai: 0 };
  }

  return result.data;
};

export const fetchUsersAPI = async (): Promise<UserAccount[]> => {
  const res = await fetch(USERS_URL, {
    headers: buildHeaders({}, true),
  });

  if (!res.ok) {
    const message = await readErrorMessage(res, `Gagal mengambil data user: ${res.status}`);
    throw new Error(message);
  }

  const result = await res.json() as ApiSuccessResponse<UserAccount[]>;
  return Array.isArray(result.data) ? result.data : [];
};

export const createUserAPI = async (payload: CreateUserPayload): Promise<UserAccount> => {
  const res = await fetch(USERS_URL, {
    method: 'POST',
    headers: buildHeaders({ 'Content-Type': 'application/json' }, true),
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const message = await readErrorMessage(res, `Gagal membuat user: ${res.status}`);
    throw new Error(message);
  }

  const result = await res.json() as ApiSuccessResponse<UserAccount>;
  if (!result.data) {
    throw new Error('Server tidak mengembalikan data user baru');
  }

  return result.data;
};

export const updateUserAPI = async (id: string, payload: UpdateUserPayload): Promise<UserAccount> => {
  const res = await fetch(`${USERS_URL}/${id}`, {
    method: 'PUT',
    headers: buildHeaders({ 'Content-Type': 'application/json' }, true),
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const message = await readErrorMessage(res, `Gagal memperbarui user: ${res.status}`);
    throw new Error(message);
  }

  const result = await res.json() as ApiSuccessResponse<UserAccount>;
  if (!result.data) {
    throw new Error('Server tidak mengembalikan data user yang diperbarui');
  }

  return result.data;
};

export const updateUserRoleAPI = async (id: string, role: UserRole): Promise<UserAccount> => {
  const payload: UpdateUserRolePayload = { role };

  const res = await fetch(`${USERS_URL}/${id}/role`, {
    method: 'PATCH',
    headers: buildHeaders({ 'Content-Type': 'application/json' }, true),
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const message = await readErrorMessage(res, `Gagal memperbarui role user: ${res.status}`);
    throw new Error(message);
  }

  const result = await res.json() as ApiSuccessResponse<UserAccount>;
  if (!result.data) {
    throw new Error('Server tidak mengembalikan data role user');
  }

  return result.data;
};

export const deleteUserAPI = async (id: string): Promise<void> => {
  const res = await fetch(`${USERS_URL}/${id}`, {
    method: 'DELETE',
    headers: buildHeaders({}, true),
  });

  if (!res.ok) {
    const message = await readErrorMessage(res, `Gagal menghapus user: ${res.status}`);
    throw new Error(message);
  }
};
