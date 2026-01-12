'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { CaretDown } from '@phosphor-icons/react';
import { getIconWithState, useHoverState } from '@/app/hooks/useIconState';
import { MenuItemType } from '@/app/types/menu';
import { ButtonCommon } from '../..';
import { useSession } from 'next-auth/react';
import { ROLE } from '@/app/types';

interface SubMenuProps {
  menuItem: MenuItemType | undefined | null;
  isVisible: boolean;
}

const SubMenu: React.FC<SubMenuProps> = ({ menuItem, isVisible }) => {
  const router = useRouter();
  const [activeKeys, setActiveKeys] = useState<Record<string, boolean>>({});
  const { hoveredKey, handleMouseEnter, handleMouseLeave } = useHoverState();
  const { data: session } = useSession();
  const submenuAnimationClass = 'transition-all duration-300 ease-in-out transform';

  // Kiểm tra một item có children hiển thị được không
  const hasVisibleChildren = useCallback((item: MenuItemType): boolean => {
    if (!item.children || item.children.length === 0) return false;

    return item.children.some((child) => child.subMenuDisplay !== false);
  }, []);

  const handleMenuItemClick = useCallback(
    (item: MenuItemType, e: React.MouseEvent) => {
      e.stopPropagation();

      // Kiểm tra xem item có children hiển thị được không
      const hasChildren = hasVisibleChildren(item);

      // Nếu không có children hiển thị được hoặc không có children, thì navigate
      if (item.path && !hasChildren) {
        router.push(item.path);
        return;
      }

      // Toggle active state - chỉ toggle item hiện tại
      setActiveKeys((prev) => {
        const isCurrentlyActive = !!prev[item.key || ''];
        if (isCurrentlyActive) {
          const newState = { ...prev };
          delete newState[item.key || ''];
          return newState;
        } else {
          return { ...prev, [item.key || '']: true };
        }
      });
    },
    [router, hasVisibleChildren]
  );

  const handleContainerClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
  }, []);

  if (!isVisible || !menuItem?.children?.length) return null;
  const role = (session?.user as unknown as { role: string })?.role;
  const renderMenuItems = (items: MenuItemType[], level: number = 0) => {
    return items
      .filter((item) => 
        item.subMenuDisplay !== false && (
        role?.toLowerCase() === ROLE.ADMIN
          ? true
          : typeof item.role === 'string'
          ? item.role.toLowerCase() === role?.toLowerCase()
          : Array.isArray(item.role)
          ? item?.role?.includes(role?.toLowerCase())
          : role?.toLowerCase() !== ROLE.ADMIN
      ))
      ?.map((item) => {
        const isActive = activeKeys[item?.key || ''];
        const isHovered = hoveredKey === item.key;

        // Xác định chính xác nếu item có children hiển thị được
        const hasChildrenToShow = hasVisibleChildren(item);

        const icon =
          item.icon && level === 0
            ? getIconWithState(
                item.icon as React.ReactElement,
                isActive,
                isHovered,
                'bold',
                'bold',
                'regular',
                `${isActive || isHovered ? 'var(--textWhite)' : 'var(--textBlack56)'}`
              )
            : undefined;

        return (
          <div
            className='menu-item-container relative min-w-max'
            key={item.key}
            onMouseEnter={() => handleMouseEnter(item?.key || '')}
            onMouseLeave={handleMouseLeave}
          >
            <ButtonCommon
              onClick={(e) => handleMenuItemClick(item, e)}
              as={hasChildrenToShow ? 'button' : 'a'}
              href={hasChildrenToShow ? undefined : item.path}
              color='none'
              size='sm'
              radius='rounded'
              icon={icon}
              className={`mt-[8px] max-h-[40px] !text-[14px] w-full !text-[var(--textBlack56)] !justify-start ${
                isActive ? '!bg-[var(--bgOrangeColor)] font-bold !text-[var(--textWhite)]' : ' '
              } ${isHovered ? 'hover:!bg-[var(--bgOrangeColor)] hover:!text-[var(--textWhite)]' : ' '}`}
            >
              {/* Chỉ hiển thị CaretDown khi thực sự có children hiển thị được */}
              {hasChildrenToShow ? (
                <div className='w-full flex items-center max-h-[40px] justify-between'>
                  <span>{item.label}</span>
                  <CaretDown
                    size={16}
                    className={`transition-transform duration-300 ${isActive ? 'rotate-180' : ''}`}
                  />
                </div>
              ) : (
                <span>{item.label}</span>
              )}
            </ButtonCommon>

            <div
              className={`menu-children-wrapper overflow-hidden ${submenuAnimationClass}`}
              style={{
                maxHeight: hasChildrenToShow && isActive ? '1000px' : '0px',
                opacity: hasChildrenToShow && isActive ? 1 : 0,
                transform: hasChildrenToShow && isActive ? 'translateY(0)' : 'translateY(-10px)',
                zIndex: level + 10,
              }}
            >
              <div className='menu-children ml-4 pl-4 border-l border-gray-100 relative'>
                {hasChildrenToShow && item.children && renderMenuItems(item.children, level + 1)}
              </div>
            </div>
          </div>
        );
      });
  };

  return (
    <div
      className='mt-1 bg-white rounded-lg shadow-lg z-50 min-w-[200px] w-fit border border-gray-100 p-3 pt-0'
      onClick={handleContainerClick}
    >
      <div className='flex flex-col py-2 gap-1 w-full'>{renderMenuItems(menuItem.children)}</div>
    </div>
  );
};

export default SubMenu;
