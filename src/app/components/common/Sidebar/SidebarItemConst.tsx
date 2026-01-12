import { MenuItemType } from "@/app/types/menu";
import { Bell, GearSix } from "@phosphor-icons/react";

export const sidebarItemsConst: MenuItemType[] = [
    {
      key: 'thongBao',
      label: 'Thông Báo',
      path: '/notifications',
      icon: <Bell size={16} />,
    },
    {
      key: 'caiDat',
      label: 'Cài Đặt',
      path: '/general-settings',
      icon: <GearSix size={16} />,
    },
  ];