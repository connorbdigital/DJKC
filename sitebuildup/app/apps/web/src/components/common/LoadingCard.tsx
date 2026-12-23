// @ts-nocheck
export default function LoadingCard() {
  return (
    <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-6">
      <div className="animate-pulse">
        <div className="h-4 bg-gray-200 rounded-sm w-1/3 mb-4"></div>
        <div className="h-8 bg-gray-200 rounded-sm w-1/2 mb-2"></div>
        <div className="h-3 bg-gray-200 rounded-sm w-1/4"></div>
      </div>
    </div>
  );
}