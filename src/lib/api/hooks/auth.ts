"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../client";
import { queryKeys } from "./keys";

/** The signed-in user. Errors with a 401 when there is no session. */
export function useMe(options?: { staleTime?: number; enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: () => api.auth.me(),
    ...options,
  });
}

type MutationOptions<TData> = {
  onSuccess?: (data: TData) => void | Promise<unknown>;
  onError?: (error: Error) => void;
};

export function useLogin(options?: MutationOptions<Awaited<ReturnType<typeof api.auth.login>>>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.auth.login,
    ...options,
    onSuccess: async (data) => {
      // A new identity invalidates everything the previous one cached.
      await queryClient.resetQueries();
      await options?.onSuccess?.(data);
    },
  });
}

export function useLogout(options?: MutationOptions<{ ok: true }>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.auth.logout,
    ...options,
    onSuccess: async (data) => {
      await queryClient.resetQueries();
      await options?.onSuccess?.(data);
    },
  });
}

export function useRegister(
  options?: MutationOptions<Awaited<ReturnType<typeof api.auth.register>>>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.auth.register,
    ...options,
    onSuccess: async (data) => {
      queryClient.setQueryData(queryKeys.me, data);
      await options?.onSuccess?.(data);
    },
  });
}

export function useSetPin(options?: MutationOptions<Awaited<ReturnType<typeof api.auth.setPin>>>) {
  return useMutation({ mutationFn: api.auth.setPin, ...options });
}

export function useSelectRole(
  options?: MutationOptions<Awaited<ReturnType<typeof api.auth.selectRole>>>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.auth.selectRole,
    ...options,
    onSuccess: async (data) => {
      queryClient.setQueryData(queryKeys.me, data);
      await options?.onSuccess?.(data);
    },
  });
}

export function useLinkHospitalNumber(
  options?: MutationOptions<Awaited<ReturnType<typeof api.auth.linkHospitalNumber>>>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.auth.linkHospitalNumber,
    ...options,
    onSuccess: async (data) => {
      queryClient.setQueryData(queryKeys.me, data);
      await options?.onSuccess?.(data);
    },
  });
}
