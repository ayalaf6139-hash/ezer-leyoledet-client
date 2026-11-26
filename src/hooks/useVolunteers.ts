import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import type { AdminUser, BulkVolunteerResult, BulkVolunteerRow, Paginated, Role, UserStatus, VolunteerFormData } from '../types';

export function useVolunteers(status: UserStatus | '', q: string, role: Role = 'VOLUNTEER') {
    return useQuery({
        queryKey: ['users', role, status, q],
        queryFn: async () => {
            const response = await api.get<Paginated<AdminUser>>('/users', {
                params: {
                    role,
                    status: status || undefined,
                    q: q || undefined,
                    pageSize: 100,
                },
            });
            return response.data;
        },
    });
}

export function useUpdateUserStatus() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, status }: { id: number; status: UserStatus }) => {
            const response = await api.patch<AdminUser>(`/users/${id}`, { status });
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
        },
    });
}

export function useSaveVolunteer() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id?: number; data: VolunteerFormData }) => {
            const { email, password, ...details } = data;
            if (id) {
                const response = await api.patch<AdminUser>(`/users/${id}`, details);
                return response.data;
            }
            const response = await api.post<{ user: AdminUser; inviteEmailSent: boolean }>('/users', {
                ...details,
                email,
                password: password || undefined,
            });
            return response.data.user;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}
export function useUpdateUserRole() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, role }: { id: number; role: Role }) => {
            const response = await api.patch<AdminUser>(`/users/${id}`, { role });
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
        },
    });
}

export function useBulkCreateVolunteers() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (volunteers: BulkVolunteerRow[]) => {
            const response = await api.post<BulkVolunteerResult>('/users/bulk', { volunteers });
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useDeleteUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            await api.delete(`/users/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useBulkUserAction() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ ids, action }: { ids: number[]; action: 'approve' | 'delete' }) => {
            const failed: { id: number; error: unknown }[] = [];
            for (const id of ids) {
                try {
                    if (action === 'approve') {
                        await api.patch(`/users/${id}`, { status: 'ACTIVE' });
                    } else {
                        await api.delete(`/users/${id}`);
                    }
                } catch (error) {
                    failed.push({ id, error });
                }
            }
            return { succeeded: ids.length - failed.length, failed };
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}
