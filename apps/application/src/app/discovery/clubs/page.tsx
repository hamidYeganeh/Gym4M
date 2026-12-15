import { Suspense } from "react";
import { List } from "@/discovery/browse";
export default function Page() {
  return (
    <Suspense>
      <List />
    </Suspense>
  );
}
