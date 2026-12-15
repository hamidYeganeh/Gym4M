import { notFound } from "next/navigation";
import type { Portal } from "@repo/api/businesses/businesses.dto";
import ClubDetails from "./ClubDetails";
import ClubList from "./ClubList";
import ClubForm from "./ClubForm/ClubForm";
import Workspace from "./Workspace";
export default function ClubPages({
  portal,
  parts = [],
}: {
  portal: Portal;
  parts?: string[];
}) {
  const [id, action] = parts;
  if (
    parts.length > 2 ||
    (action && !["edit", "slots", "bookings"].includes(action))
  )
    notFound();
  if (!id || ["requests", "map", "trash"].includes(id))
    return <ClubList key={id} portal={portal} view={id ?? "list"} />;
  if (id === "create") return <ClubForm portal={portal} />;
  if (id === "slots" || id === "bookings")
    return <Workspace portal={portal} tab={id} />;
  if (action === "edit") return <ClubForm portal={portal} id={id} />;
  return (
    <ClubDetails
      key={parts.join()}
      portal={portal}
      id={id}
      initial={action === "slots" ? 9 : action === "bookings" ? 10 : 0}
    />
  );
}
