import { ReactNode } from "react";

export interface MenuItemType {
    key?: string;
    label: string;
    path?: string;
    icon?: ReactNode;
    contentHeader?: string;
    children?: MenuItemType[];
    subMenuDisplay?: boolean;
    displayMenu?: boolean;
    role?: 'admin' | 'staff' | 'member' | string[];
  }