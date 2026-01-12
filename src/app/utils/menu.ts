import { MenuItemType } from "../types/menu";

export const buildBreadcrumbTrail = (menuItems: MenuItemType[], path: string): MenuItemType[] => {
  const trail: MenuItemType[] = [];

  const findTrail = (items: MenuItemType[], currentPath: string): boolean => {
    for (const item of items) {
      // Ưu tiên duyệt children trước
      if (item.children?.length) {
        if (findTrail(item.children, currentPath)) {
          trail.unshift(item);
          return true;
        }
      }

      // Sau đó mới kiểm tra khớp chính nó
      if (currentPath === item.path || currentPath.startsWith(item.path + "/")) {
        trail.push(item);
        return true;
      }
    }
    return false;
  };

  findTrail(menuItems, path);
  return trail;
};
