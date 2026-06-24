import { Suspense } from "react";
import AdminsDetailsView from "@/components/admins/AdminsDetailsView";

const page = () => {
  return (
    <div>
      <Suspense fallback={null}>
        <AdminsDetailsView />
      </Suspense>
    </div>
  );
};

export default page;
