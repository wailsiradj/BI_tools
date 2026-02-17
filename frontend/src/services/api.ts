import axios from 'axios';

const API_URL = 'http://localhost:8000/api/v1';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add interceptor to add JWT token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export interface RegisterParams {
    email: string;
    password: string;
    full_name: string;
    company_name: string;
    workspace_name: string;
    logo_url?: string;
    industry?: string;
    website?: string;
    invitations?: string[];
}

export const authApi = {
    login: (data: any) => api.post('/login/access-token', data, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    }),
    register: (data: RegisterParams) => api.post('/register', data),
    me: () => api.get('/me'),
    getUsers: () => api.get('/users/'),
    bulkRegister: (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        return api.post('/users/bulk', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    getRoles: () => api.get('/users/roles'),
    getPermissions: () => api.get('/users/permissions'),
    createRole: (data: { name: string, permission_ids: string[] }) => api.post('/users/roles', data),
};

export const workspaceApi = {
    list: () => api.get('/workspaces/'),
    create: (data: { name: string, company_id: string }) => api.post('/workspaces/', data),
};

export const invitationApi = {
    create: (data: { emails: string[], workspace_id?: string }) => api.post('/invitations/', data),
};

export const fileApi = {
    upload: (formData: FormData) => api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    createFolder: (data: { folder_name: string, workspace_id: string, parent_id?: string | null }) =>
        api.post('/files/folders', data),
    list: (workspaceId: string, parentId?: string | null) => {
        let url = `/files/?workspace_id=${workspaceId}`;
        if (parentId) url += `&parent_id=${parentId}`;
        return api.get(url);
    },
    preview: (fileId: string) => api.get(`/files/${fileId}/preview`),
    delete: (fileId: string) => api.delete(`/files/${fileId}`),
    getDownloadUrl: (fileId: string) => `${API_URL}/files/${fileId}/download`,
    rename: (fileId: string, newName: string) => api.patch(`/files/${fileId}`, { filename: newName }),
};
