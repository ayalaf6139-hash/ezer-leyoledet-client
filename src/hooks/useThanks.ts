import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import type { Paginated, PublicThankYou, ThankYou, ThankYouFormData, ThankYouStatus } from '../types';

export function usePublicThanks() {
    return useQuery({
        queryKey: ['thanks', 'public'],
        queryFn: async () => {
            const response = await api.get<PublicThankYou[]>('/thanks');
            return response.data;
        },
    });
}

export function useAdminThanks(status: ThankYouStatus | '') {
    return useQuery({
        queryKey: ['thanks', 'admin', status],
        queryFn: async () => {
            const response = await api.get<Paginated<ThankYou>>('/thanks/admin', {
                params: { status: status || undefined, pageSize: 100 },
            });
            return response.data;
        },
    });
}

export function useSendThankYou() {
    return useMutation({
        mutationFn: async (data: ThankYouFormData) => {
            const response = await api.post<{ message: string }>('/thanks', data);
            return response.data.message;
        },
    });
}

export function useUpdateThankYou() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, status }: { id: number; status: ThankYouStatus }) => {
            const response = await api.patch<ThankYou>(`/thanks/${id}`, { status });
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['thanks'] });
        },
    });
}

export function useDeleteThankYou() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            await api.delete(`/thanks/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['thanks'] });
        },
    });
}
