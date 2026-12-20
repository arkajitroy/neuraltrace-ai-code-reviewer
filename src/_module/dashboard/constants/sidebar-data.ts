import {
  BrainCircuit,
  Settings,
  LayoutDashboard,
  Box,
  FileCode2,
} from "lucide-react";
import { SidebarData } from "../types";

export const sidebarData: SidebarData = {
  user: {
    name: "Account",
    email: "",
    avatar: "",
  },
  teams: [
    {
      name: "NeuralTrace",
      logo: BrainCircuit,
      plan: "Workspace",
    },
    {
      name: "Personal",
      logo: Box,
      plan: "Free",
    },
  ],
  navGroups: [
    {
      title: "Workspace",
      items: [
        {
          title: "Dashboard",
          href: "/dashboard",
          icon: LayoutDashboard,
        },
        {
          title: "Repositories",
          href: "/repositories",
          icon: Box,
        },
        {
          title: "Code Reviews",
          href: "/reviews",
          icon: FileCode2,
        },
      ],
    },
    {
      title: "Preferences",
      items: [
        {
          title: "Settings",
          href: "/settings",
          icon: Settings,
        },
      ],
    },
  ],
};
