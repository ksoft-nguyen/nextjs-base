'use client';

import React, { useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { CaretDown } from '@phosphor-icons/react';
import { getIconWithState, useHoverState } from '@/app/hooks/useIconState';
import { MenuItemType } from '@/app/types/menu';

interface SideBarMenurops {
  menuItem: MenuItemType | undefined | null;
  isVisible: boolean;
}
const SideBarMenu: React.FC<SideBarMenurops> = ({ menuItem, isVisible }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [activeKeys, setActiveKeys] = useState<Record<string, boolean>>({});
  const { hoveredKey, handleMouseEnter, handleMouseLeave } = useHoverState();
  const hasVisibleChildren = useCallback((item: MenuItemType): boolean => {
    if (!item.children || item.children.length === 0) return false;

    return item.children.some((child) => child.subMenuDisplay !== false);
  }, []);
  const handleMenuItemClick = useCallback(
    (item: MenuItemType, e: React.MouseEvent) => {
      e.stopPropagation();

      if (item.path && !hasVisibleChildren(item)) {
        router.push(item.path);
        return;
      }

      setActiveKeys((prev) => ({
        ...prev,
        [item.key || '']: !prev[item.key || ''],
      }));
    },
    [router]
  );

  const renderMenuItems = (items: MenuItemType[], level: number = 0) => {
    return items
      .filter((item) => item.subMenuDisplay !== false)
      .map((item) => {
        const isActive = activeKeys[item?.key || ''];
        const isHovered = hoveredKey === item.key;
        const hasChildren = hasVisibleChildren(item);
        const isMatched = item.path && pathname.startsWith(item.path);
        return (
          <div key={item.key} className='self-stretch inline-flex flex-col gap-1'>
            <div
              className={` min-h-8 py-2 px-2 flex flex-col justify-center items-start gap-2.5 cursor-pointer
                ${level > 0 ? 'pl-3' : ''}
                ${isActive || isHovered || isMatched ? 'bg-black/10 rounded-lg' : ''}
              `}
              onMouseEnter={() => handleMouseEnter(item?.key || '')}
              onMouseLeave={handleMouseLeave}
              onClick={(e) => handleMenuItemClick(item, e)}
            >
              <div className='inline-flex justify-center items-center gap-2 overflow-hidden w-full'>
                {/* Icon */}
                {item.icon && item.icon !== undefined && (
                  <div className='max-w-3.5 min-w-3.5 max-h-3.5 min-h-3.5 flex justify-center items-center'>
                    <div className='relative'>
                      {getIconWithState(
                        item.icon as React.ReactElement,
                        isActive,
                        isHovered,
                        'bold',
                        'bold',
                        'regular',
                        'var(--Text-Opacity_Text-100%)'
                      )}
                    </div>
                  </div>
                )}

                {/* Label */}
                <div className='flex-1 flex items-center justify-between'>
                  <span className="text-[var(--Text-Opacity_Text-100%)] text-sm font-medium font-['Inter'] leading-tight">
                    {item.label}
                  </span>

                  {/* Dropdown arrow for items with children */}
                  {hasChildren && (
                    <CaretDown
                      size={16}
                      className={`transition-transform duration-300 ${isActive ? 'rotate-180' : ''}`}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Children submenu */}
            {hasChildren && item.children && isActive && (
              <div className={`pl-3 flex flex-col gap-1 ${level === 0 ? 'border-l border-gray-100' : ''}`}>
                {renderMenuItems(item.children, level + 1)}
              </div>
            )}
          </div>
        );
      });
  };

  if (!isVisible || !menuItem?.children?.length) return null;

  return <div className='flex flex-col gap-1 w-full bg-white p-3'>{renderMenuItems(menuItem.children)}</div>;
};
export default SideBarMenu;
