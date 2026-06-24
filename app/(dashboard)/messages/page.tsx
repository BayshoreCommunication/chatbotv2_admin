import { BiEnvelope } from "react-icons/bi";

const page = () => {
  return (
    <div className="flex flex-col gap-6 bg-gray-50 min-h-screen">
      <div className="rounded border border-gray-200 bg-white p-6">
        <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
        <p className="text-sm text-gray-500 mt-1">
          Direct messages will show up here.
        </p>
      </div>

      <div className="rounded border border-gray-200 bg-white py-20 text-center">
        <div className="mx-auto w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
          <BiEnvelope size={32} className="text-gray-300" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">
          No messages yet
        </h3>
        <p className="text-gray-500 text-sm max-w-xs mx-auto">
          This is a placeholder — messaging isn&apos;t wired up yet.
        </p>
      </div>
    </div>
  );
};

export default page;
