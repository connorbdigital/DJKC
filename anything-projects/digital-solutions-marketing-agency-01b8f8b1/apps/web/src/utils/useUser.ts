// @ts-nocheck
"use client";

import { useSession } from "@/lib/auth-client";
import { useCallback } from "react";

export const useUser = () => {
  const { data, isPending, refetch } = useSession();
  const user = data?.user ?? null;

  return {
    user,
    data: user,
    loading: isPending,
    refetch: useCallback(() => {
      refetch?.();
    }, [refetch]),
  };
};

export default useUser;
