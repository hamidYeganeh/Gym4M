import Link from "next/link";
import { TbChevronLeft } from "react-icons/tb";
import Card from "@repo/ui/kit/Card";
import Avatar from "@repo/ui/kit/Avatar";
import { domains, links } from "./navigation";
export default function ResourceGroups({ portal }: { portal: string }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {domains.map(([id, title, Icon]) => (
        <Card key={id}>
          <div className="flex items-center gap-3 mb-4">
            <Avatar
              className="bg-primary-subtle text-primary"
              icon={<Icon />}
            />
            <h5>{title}</h5>
          </div>
          {links(id).map((link) => (
            <Link
              className="flex items-center justify-between rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 px-2 py-2.5"
              href={"/" + portal + "/resources/" + link.key}
              key={link.key}
            >
              {link.title}
              <TbChevronLeft />
            </Link>
          ))}
        </Card>
      ))}
    </div>
  );
}
