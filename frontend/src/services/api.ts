import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const API_URL = 'http://localhost:8000/api/v1';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add interceptor to add JWT token and Workspace Context
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    // Add Workspace Context and Company ID if available
    const authState = useAuthStore.getState();
    if (authState.currentWorkspaceId) {
        config.headers['X-Workspace-ID'] = authState.currentWorkspaceId;
    }
    if (authState.user?.company_id) {
        config.headers['X-Company-ID'] = authState.user.company_id;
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
    updateMe: (data: any) => api.patch('/users/me', data),
    getUsers: () => api.get('/users/'),
    updateUser: (userId: string, data: any) => api.patch(`/users/${userId}`, data),
    deleteUser: (userId: string) => api.delete(`/users/${userId}`),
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
    updateRole: (roleId: string, data: { name?: string, permission_ids?: string[] }) => api.patch(`/users/roles/${roleId}`, data),
    deleteRole: (roleId: string) => api.delete(`/users/roles/${roleId}`),
    seedPermissions: () => api.post('/users/permissions/seed'),
    createUser: (data: any) => api.post('/users/', data),
    getUserWorkspaces: (userId: string) => api.get(`/users/${userId}/workspaces`),
    assignUserWorkspaces: (userId: string, assignments: any[]) => api.post(`/users/${userId}/workspaces`, { assignments }),
};

export const workspaceApi = {
    list: () => api.get('/workspaces/'),
    create: (data: { name: string, company_id: string }) => api.post('/workspaces/', data),
};

export const companyApi = {
    get: () => api.get('/company/'),
    update: (data: any) => api.patch('/company/', data),
};

export const dataApi = {
    getDatasets: () => api.get('/datasets/'),
    getDataset: (id: string) => api.get(`/datasets/${id}`),
    previewDataset: (id: string) => api.get(`/datasets/${id}/preview`),
    importFile: (data: any) => api.post('/datasets/import-file', data),
    updateDataset: (id: string, data: any) => api.patch(`/datasets/${id}`, data),
    deleteDataset: (id: string) => api.delete(`/datasets/${id}`),
    getPipelines: () => api.get('/pipelines/'),
    createPipeline: (data: any) => api.post('/pipelines/', data),
    updatePipeline: (id: string, data: any) => api.patch(`/pipelines/${id}`, data),
    deletePipeline: (id: string) => api.delete(`/pipelines/${id}`),
    executePipeline: (id: string) => api.post(`/pipelines/${id}/execute`),
    getOperations: () => api.get('/pipelines/operations'),
    previewStep: (pipelineId: string, datasetId: string, steps: any[]) =>
        api.post(`/pipelines/${pipelineId}/preview-step`, { dataset_id: datasetId, steps }),
    runPipeline: (id: string) => api.post(`/pipelines/${id}/run`),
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
