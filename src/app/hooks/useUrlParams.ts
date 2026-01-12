'use client';

import { useCallback } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';

export const useUrlParams = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const addChangeParamToUrl = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (!params.has('newChange') || params.get('newChange') !== 'true') {
      params.set('newChange', 'true');
      router.replace(`${pathname}?${params.toString()}`);
    }
  }, [searchParams, pathname, router]);

  const removeChangeParamFromUrl = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (params.has('newChange')) {
      params.delete('newChange');
      const newUrl = params.toString()
        ? `${pathname}?${params.toString()}`
        : pathname;
      router.replace(newUrl);
    }
  }, [searchParams, pathname, router]);

  return {
    addChangeParamToUrl,
    removeChangeParamFromUrl,
  };
};
