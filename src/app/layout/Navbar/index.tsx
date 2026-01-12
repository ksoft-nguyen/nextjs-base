'use client';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Avatar, Badge, Dropdown, Layout, Menu, MenuProps } from 'antd';
import { MenuItemType } from '@/app/types/menu';
import { CaretDown, Bell, User, SignOut, Warehouse, GearSixIcon } from '@phosphor-icons/react';
import { menuItems, sidebarItems } from '@/app/components/common/Menu/MenuItem';
import { logo_cms } from '@/app/utils/importFile';
import Image from 'next/image';
import { Breadcrumb, NotificationList, sidebarItemsConst, SubMenu } from '@/app/components';
import { usePathname, useRouter } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { useNotificationContext } from '@/app/context/NotificationContext';
import Link from 'next/link';
import { useSessionReady } from '@/app/hooks/useSessionReady';
import { ROLE } from '@/app/types';
const { Header, Content } = Layout;
interface AntdMenuItem {
  key: string;
  icon?: React.ReactNode;
  label: React.ReactNode;
  children?: AntdMenuItem[];
}

const Navbar: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useRouter();
  const pathname = usePathname();
  const [activeMenuKey, setActiveMenuKey] = useState<string>('');
  const [hoveredMenuKey, setHoveredMenuKey] = useState<string | null>(null);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [submenuPosition, setSubmenuPosition] = useState<{
    left: number;
    width: number;
  } | null>(null);
  const [hoveredSetting, setHoveredSetting] = useState(false);
  const settingRef = useRef<HTMLDivElement>(null);
  const menuItemRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const { role, session } = useSessionReady();
  const { unreadCount } = useNotificationContext();
  const handleClick = useCallback(
    (e: { key: string }) => {
      setActiveMenuKey(e.key);
      const findPath = (items: MenuItemType[]): string | undefined => {
        for (const item of items) {
          if (item.key === e.key) return item.path;
        }
        return undefined;
      };
      const path = findPath(menuItems);
      if (path) navigate.push(path);
    },
    [navigate]
  );

  const findActiveKey = useCallback(
    (items: MenuItemType[]): string => {
      let bestMatch = '';
      let bestMatchLength = 0;

      for (const item of items) {
        const currentPath = item.path || '';

        if (currentPath && pathname.startsWith(currentPath)) {
          if (currentPath.length > bestMatchLength) {
            bestMatch = item?.key || '';
            bestMatchLength = currentPath.length;
          }
        }
      }

      return bestMatch;
    },
    [pathname]
  );
  const handleSettingMouseEnter = useCallback(() => {
    setHoveredSetting(true);
  }, []);

  const handleSettingMouseLeave = useCallback(() => {
    setHoveredSetting(false);
  }, []);

  useEffect(() => {
    setActiveMenuKey(findActiveKey(menuItems));
  }, [findActiveKey]);

  const handleMenuMouseEnter = useCallback((key: string) => {
    setHoveredMenuKey(key);

    const menuItemEl = menuItemRefs.current[key];
    const containerEl = containerRef.current;
    if (!menuItemEl?.children) {
      return;
    }
    if (menuItemEl && containerEl) {
      const menuRect = menuItemEl.getBoundingClientRect();
      const containerRect = containerEl.getBoundingClientRect();

      // calculate the position of the submenu
      setSubmenuPosition({
        left: menuRect.left - containerRect.left - 80,
        width: menuRect.width,
      });
    }
  }, []);
  const handleMenuMouseLeave = useCallback(() => {
    setHoveredMenuKey(null);
  }, []);
  const renderMenuItems = useCallback(
    (items: MenuItemType[]): AntdMenuItem[] =>
      items
        ?.filter((item) => (role?.toLowerCase() === ROLE.ADMIN ? true 
        : typeof item.role === 'string'
          ? item.role.toLowerCase() === role?.toLowerCase()
          : Array.isArray(item.role)
            ? item?.role?.includes(role?.toLowerCase())
            : role?.toLowerCase() !== ROLE.ADMIN
        ))
        ?.map((item) => {
          const hasChildren = item.children && item.children.length > 0;

          return {
            key: item.key,
            icon: item.icon,
            label: (
              <div
                ref={(el) => {
                  menuItemRefs.current[item?.key || ''] = el;
                }}
                onMouseEnter={() => handleMenuMouseEnter(item?.key || '')}
              >
                <Link href={item.path || ''} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  {item.label}
                  {hasChildren && <CaretDown size={18} />}
                </Link>
              </div>
            ),
            children: undefined,
          } as AntdMenuItem;
        }),
    [handleMenuMouseEnter, role]
  );
  const hoveredMenuItem = hoveredMenuKey ? menuItems.find((item) => item.key === hoveredMenuKey) : null;
  const items: MenuProps['items'] = [
    {
      key: '1',
      label: 'Đăng xuất',
      icon: <SignOut size={20} />,
      onClick: () => signOut(),
      style: { color: 'red', backgroundColor: 'transparent' },
    },
  ];
  return (
    <div className='sticky top-0 z-50' ref={containerRef} onMouseLeave={handleMenuMouseLeave}>
      <Header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 1,
          display: 'flex',
          alignItems: 'center',
          background: 'var(--secondColor)',
          height: '76px',
        }}
        className=' xl:px-[32px] xl:gap-[24px] px-[16px] gap-[8px]  shadow flex items-center xl:justify-between '
      >
        <div className='flex items-center gap-[8px] w-full'>
          <div className='flex text-[var(--textBlack56)] font-bold text-[20px] leading-[100%] lg:w-[80px] sm:w-[60px] sm:flex sm:justify-center '>
            <Image src={logo_cms} alt='Logo' className='mx-auto object-contain' width={75} objectFit='contain' />
          </div>
          <Menu
            theme='dark'
            mode='horizontal'
            onClick={handleClick}
            selectedKeys={[activeMenuKey]}
            items={renderMenuItems(menuItems) as unknown as MenuProps['items']}
            className='
          text-[16px] 
          font-[400] 
          transition-all ease-in-out
          md:flex-1 !outline-none 
          header-menu
          md:!max-w-[calc(100%-250px)]
          md:!ml-2
          
          '
            style={{
              background: 'var(--secondColor)',
            }}
          />
        </div>

        <div className='flex items-center gap-[8px]'>
          {role === 'admin' && (
            <>
              <div
                className='cursor-pointer w-[40px] h-[40px] flex justify-center items-center'
                onClick={() => setNotificationOpen(!notificationOpen)}
              >
                <Badge
                  offset={[-5, 0]}
                  count={unreadCount}
                  size='default'
                  styles={{ indicator: { boxShadow: 'none' } }}
                >
                  <Bell size={24} color='var(--textBlack56)' />
                  {notificationOpen && (
                    <div className='absolute right-0 top-full z-50 mt-1'>
                      <NotificationList isOpen={notificationOpen} onClose={() => setNotificationOpen(false)} />
                    </div>
                  )}
                </Badge>
              </div>
              <div
                ref={settingRef}
                onMouseEnter={handleSettingMouseEnter}
                onMouseLeave={handleSettingMouseLeave}
                className='cursor-pointer w-[48px] h-[48px] flex justify-center items-center relative'
              >
                <Link href='/setting' className='flex items-center justify-center'>
                  <div className='w-[40px] h-[40px] flex justify-center items-center bg-[var(--textBlack8)] rounded-full'>
                    <GearSixIcon size={24} color='var(--textBlack56)' />
                  </div>
                </Link>

                {hoveredSetting && sidebarItems && (
                  <div className='absolute z-50 top-[48px] right-[-65px] transform'>
                    <SubMenu
                      menuItem={{
                        key: 'quanLyCaiDat',
                        label: 'Quản Lý Cài Đặt',
                        path: '/setting',
                        icon: <Warehouse size={20} />,
                        children: sidebarItems.children,
                      }}
                      isVisible={hoveredSetting}
                    />
                  </div>
                )}
              </div>
            </>
          )}
          <div style={{ color: 'var(--textBlack56)' }} className='cursor-pointer'>
            <Dropdown menu={{ items }} placement='bottomLeft' arrow>
              <div className='flex items-center justify-end'>
                <Badge
                  dot
                  color='green'
                  offset={[-5, 48]}
                  styles={{ indicator: { boxShadow: 'none', width: '8px', height: '8px' } }}
                >
                  <Avatar size={40} icon={<User size={18} />} style={{ backgroundColor: 'var(--bgOrangeColor)' }} />
                </Badge>
                <p className='ml-2 text-[16px] text-[var(--textBlack80)] overflow-hidden text-ellipsis whitespace-nowrap max-w-[150px]'>{session?.user?.name || 'Admin'}</p>
              </div>
            </Dropdown>
          </div>
        </div>
      </Header>
      {/* <AnimatePresence mode='wait'>
        {hoveredMenuItem &&
          hoveredMenuItem?.children &&
          hoveredMenuItem?.children?.length > 0 &&
          hoveredMenuKey &&
          submenuPosition && (
            <AnimationCommon
              key={hoveredMenuKey}
              effect='fadeDown'
              transition='spring'
              duration={0.3}
              disablePresence={true}
              className='absolute z-50 top-[64px]'
              style={{
                left: `${submenuPosition.left}px`,
                width: `${submenuPosition.width}px`,
              }}
            >
              <SubMenu menuItem={hoveredMenuItem} isVisible={hoveredMenuKey === hoveredMenuItem.key} />
            </AnimationCommon>
          )}
      </AnimatePresence> */}
      {hoveredMenuItem &&
        hoveredMenuItem?.children &&
        hoveredMenuItem?.children?.length > 0 &&
        hoveredMenuKey &&
        submenuPosition && (
          <div
            className='absolute z-50 top-[70px]'
            style={{
              left: `${submenuPosition.left}px`,
              width: `${submenuPosition.width}px`,
            }}
          >
            <SubMenu menuItem={hoveredMenuItem} isVisible={hoveredMenuKey === hoveredMenuItem?.key} />
          </div>
        )}

      <Content>
        <Breadcrumb menuItems={[...menuItems, ...sidebarItemsConst, sidebarItems]} />
      </Content>
    </div>
  );
};

export default Navbar;
