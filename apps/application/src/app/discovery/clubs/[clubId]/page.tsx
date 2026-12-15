import { Suspense } from "react";
import { Detail } from "@/discovery/detail";
export default function Page() {
  return (
    <Suspense>
      <Detail />
    </Suspense>
  );
}
