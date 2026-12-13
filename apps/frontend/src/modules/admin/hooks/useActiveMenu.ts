import { usePathname } from "next/navigation";
import navigation from "../configs/navigation.config";

const items = navigation.flatMap(group => group.subMenu);

export function useActiveMenu() {
  const pathname = usePathname();
  return items.find(item => pathname === item.path || pathname.startsWith(item.path + "/"))?.key ?? "";
}
