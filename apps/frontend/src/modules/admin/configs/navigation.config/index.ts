import type { NavigationTree } from "@/@types/navigation";
import { sections } from "@/features/portal/navigation";
import { NAV_ITEM_TYPE_ITEM } from "@/constants/navigation.constant";
import { ADMIN } from "@/constants/roles.constant";
const navigationConfig: NavigationTree[] = sections("admin").flatMap((group) =>
  group.items.map(([path, title]) => ({
    key: path,
    title,
    path: "/admin" + path,
    type: NAV_ITEM_TYPE_ITEM,
    translateKey: "",
    authority: [ADMIN],
    icon: "dashboard",
    subMenu: [],
  })),
);
export default navigationConfig;
