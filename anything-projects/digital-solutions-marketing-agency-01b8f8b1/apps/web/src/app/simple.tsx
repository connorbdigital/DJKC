// @ts-nocheck
export default function SimplePage() {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Digital Solutions</h1>
        <p className="text-xl">Site is working! ✅</p>
        <p className="text-sm mt-4 opacity-70">
          Deployed: {new Date().toISOString()}
        </p>
      </div>
    </div>
  );
}
