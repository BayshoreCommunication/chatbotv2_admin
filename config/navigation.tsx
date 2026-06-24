import {
  BiCog,
  BiEnvelope,
  BiHome,
  BiListUl,
  BiMessage,
  BiUser,
} from "react-icons/bi";

export interface SubNavItem {
  id: string;
  title: string;
  href: string;
  icon: React.ReactNode;
  label?: string;
}

export interface NavItem {
  id: string;
  title: string;
  href: string;
  icon: React.ReactNode;
  label?: string;
  badge?: number;
  sub?: SubNavItem[];
}

export const navigationConfig: NavItem[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    href: "/dashboard",
    icon: <BiHome size={20} />,
  },
  {
    id: "users",
    title: "Users",
    href: "/users",
    icon: <BiUser size={20} />,
  },
  {
    id: "chats",
    title: "Chats",
    href: "/chats",
    icon: <BiMessage size={20} />,
  },
  {
    id: "leads",
    title: "Leads",
    href: "/leads",
    icon: <BiListUl size={20} />,
  },

  {
    id: "messages",
    title: "Messages",
    href: "/messages",
    icon: <BiEnvelope size={20} />,
  },
  {
    id: "settings",
    title: "Settings",
    href: "/settings",
    icon: <BiCog size={20} />,
  },
];
