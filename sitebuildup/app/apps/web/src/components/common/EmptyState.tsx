// @ts-nocheck
export default function EmptyState({ 
  icon: Icon, 
  title, 
  description, 
  action, 
  className = "" 
}) {
  return (
    <div className={`text-center py-12 ${className}`}>
      {Icon && (
        <div className="w-16 h-16 mx-auto mb-4 bg-white/10 rounded-full flex items-center justify-center">
          <Icon size={32} className="text-white/40" />
        </div>
      )}
      
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      
      {description && (
        <p className="text-white/60 mb-6 max-w-md mx-auto">{description}</p>
      )}
      
      {action && action}
    </div>
  );
}