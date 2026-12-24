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
  if (
    portal === "admin" &&
    parts.length === 4 &&
    parts[1] === "clubs" &&
    ["slots", "bookings", "reviews"].includes(parts[3]!)
  )
    return (
      <ClubDetails
        key={parts.join()}
        portal={portal}
        id={parts[2]!}
        owner={parts[0]}
        initial={9 + ["slots", "bookings", "reviews"].indexOf(parts[3]!)}
      />
    );
  const [id, action] = parts;
  if (
    parts.length > 2 ||
    (action && !["edit", "slots", "bookings"].includes(action))
  )
    notFound();
  if (
    portal === "admin" &&
    [id, action].some((x) => x === "slots" || x === "bookings")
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
