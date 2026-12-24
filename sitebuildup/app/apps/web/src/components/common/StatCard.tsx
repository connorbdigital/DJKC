// @ts-nocheck
import { TrendingUp, TrendingDown, AlertTriangle } from "lucide-react";

export default function StatCard({
  title,
  value,
  change,
  trend,
  icon: Icon,
  prefix = "",
  suffix = "",
  target,
  alert = false,
  className = ""
}) {
  const formatValue = (val) => {
    if (typeof val === 'number') {
      return prefix + val.toLocaleString() + suffix;
    }
    return prefix + val + suffix;
  };

  return (
    <div className={`bg-white rounded-xl shadow-xs border border-gray-200 p-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <p className="text-gray-600 text-sm font-medium">{title}</p>
            {alert && (
              <AlertTriangle className="w-4 h-4 text-orange-500" />
            )}
          </div>
          
          <p className="text-2xl font-bold text-gray-900 mb-2">
            {formatValue(value)}
          </p>
          
          {change && (
            <div className="flex items-center">
              {trend === 'up' ? (
                <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
              )}
              <span className={`text-sm font-medium ${
                trend === 'up' ? 'text-green-500' : 'text-red-500'
              }`}>
                {change}%
              </span>
            </div>
          )}
          
          {target && (
            <div className="mt-2">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Progress</span>
                <span>{Math.round((value / target) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1">
                <div 
                  className={`h-1 rounded-full transition-all duration-300 ${
                    alert ? 'bg-orange-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min((value / target) * 100, 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>
        
        {Icon && (
          <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center ml-4">
            <Icon className="w-6 h-6 text-gray-600" />
          </div>
        )}
      </div>
    </div>
  );
}