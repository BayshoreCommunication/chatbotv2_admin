import { Suspense } from "react";
import SalesLeadsDetailsView from "@/components/messages/SalesLeadsDetailsView";

const page = () => {
  return (
    <div>
      <Suspense fallback={null}>
        <SalesLeadsDetailsView />
      </Suspense>
    </div>
  );
};

export default page;
