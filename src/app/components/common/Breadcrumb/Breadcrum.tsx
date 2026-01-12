'use client';

import React, { useCallback, useMemo } from 'react';
import { Breadcrumb as AntBreadcrumb } from 'antd';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft } from '@phosphor-icons/react';
import { MenuItemType } from '@/app/types/menu';
import { buildBreadcrumbTrail } from '@/app/utils/menu';
import { ButtonCommon, MemberRankBadge } from '../..';
import { MemberRankType } from '@/app/types/memberRank';

interface BreadcrumbItem {
  key?: string;
  title: React.ReactNode;
  path?: string;
  icon?: React.ReactNode;
}

interface BreadcrumbProps {
  items?: BreadcrumbItem[];
  menuItems?: MenuItemType[];
  className?: string;
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ items = [], menuItems = [], className = '' }) => {
  const pathname = usePathname();
  const router = useRouter();

  const pathSnippets = useMemo(() => pathname.split('/').filter((i) => i), [pathname]);

  const breadcrumbTrail = useMemo(() => {
    if (menuItems.length > 0) {
      return buildBreadcrumbTrail(menuItems, pathname);
    }
    return [];
  }, [menuItems, pathname]);

  const breadcrumbItems = useMemo((): BreadcrumbItem[] => {
    if (menuItems.length > 0) {
      return breadcrumbTrail.map((item) => ({
        title: item.label,
        path: item.path,
        icon: item.icon,
      }));
    } else if (items.length > 0) {
      return items;
    } else {
      return pathSnippets.map((snippet, index) => {
        const url = `/${pathSnippets.slice(0, index + 1).join('/')}`;
        return {
          title: snippet.charAt(0).toUpperCase() + snippet.slice(1).replace(/-/g, ' '),
          path: url,
        };
      });
    }
  }, [menuItems.length, breadcrumbTrail, items, pathSnippets]);

  const handleNavigateBack = useCallback(() => {
    const currentSearchParams = window.location.search;
    if (breadcrumbItems.length > 1) {
      const previousPage = breadcrumbItems[breadcrumbItems.length - 2];
      if (previousPage.path) {
        let backPath = previousPage.path;
        if (previousPage.path === '/list-order') {
          backPath = previousPage.path + currentSearchParams;
        }
        // Nếu trùng path hiện tại, lùi thêm một cấp
        if (previousPage.path === `/${pathSnippets?.join('/')}`) {
          const thirdBack = breadcrumbItems[breadcrumbItems.length - 3];
          if (thirdBack?.path) {
            let path = thirdBack.path;
            if (thirdBack.path === '/list-order') {
              path = thirdBack.path + currentSearchParams;
            }
            router.push(path);
            return;
          }
        }
        router.push(backPath);
        return;
      }
    }
    router.push('/dashboard');
  }, [breadcrumbItems, pathSnippets, router]);

  // Memoize the breadcrumb items for AntBreadcrumb to prevent unnecessary re-renders
  const antBreadcrumbItems = useMemo(() => {
    return breadcrumbItems.map((item, index) => ({
      key: index.toString(),
      title:
        item.path && index === 0 ? (
          <Link
            href={item.path}
            className={`items-center gap-2 text-[14px] leading-[20px] !text-black ${
              index === breadcrumbItems.length - 1 ? 'font-bold' : ''
            }`}
            style={{ display: 'inline-flex' }}
          >
            {item.icon && breadcrumbItems.length === 1 && <span>{item.icon}</span>}
            <span>{item.title}</span>
          </Link>
        ) : (
          <>
            <div
              className={`items-center gap-2 text-[14px] leading-[20px] !text-black ${
                index === breadcrumbItems.length - 1 ? 'font-bold' : ''
              }`}
              style={{ display: 'inline-flex' }}
            >
              <span>{item.title}</span>
            </div>
            {item?.title === 'Tạo Khách Hàng Mới' && (
              <MemberRankBadge type={MemberRankType.BRONZE} name='Membership class' className='ml-[12px]' />
            )}
          </>
        ),
    }));
  }, [breadcrumbItems]);

  // Early return condition check
  if (breadcrumbItems.length === 0 || breadcrumbItems[0].path === '/') {
    return null;
  }

  return !pathname.startsWith('/landing-page') ? (
    <div
      className={`breadcrumb-container  bg-white flex items-center  border-b-[1.5px] border-[var(--textBlack8)] py-2 px-6 ${className} h-[56px]`}
    >
      {breadcrumbItems.length > 1 && (
        <ButtonCommon
          icon={<ArrowLeft size={20} />}
          onClick={handleNavigateBack}
          color='soft'
          radius='rounded'
          className='mr-4'
        >
          Trở Về
        </ButtonCommon>
      )}
      <AntBreadcrumb separator='/' items={antBreadcrumbItems} />
    </div>
  ) : null;
};

export default Breadcrumb;
