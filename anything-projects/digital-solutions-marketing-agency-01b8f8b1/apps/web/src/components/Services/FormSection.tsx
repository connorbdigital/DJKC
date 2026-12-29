// @ts-nocheck
export function FormSection({ title, icon: Icon, children }) {
  return (
    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
        <Icon size={20} className="text-[#9333EA]" />
        <span>{title}</span>
      </h3>
      <div className="space-y-4">{children}</div>
    </div>
  );
}
