// @ts-nocheck
import { Package, Shield, CheckCircle, Clock } from "lucide-react";

export function OrderSummary({ item }) {
  const isBundle = item.type === "bundle";

  return (
    <div className="sticky top-28">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
        <h3 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
          <Package size={20} className="text-[#9333EA]" />
          <span>Order Summary</span>
        </h3>

        {isBundle ? (
          <BundleOrderSummary bundle={item} />
        ) : (
          <ServiceOrderSummary service={item} />
        )}

        {/* Security Features */}
        <div className="mt-6 pt-6 border-t border-white/20">
          <h4 className="text-white font-medium mb-4 flex items-center space-x-2">
            <Shield size={16} className="text-green-400" />
            <span>Your Order is Protected</span>
          </h4>
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-white/70 text-sm">
              <CheckCircle size={14} className="text-green-400" />
              <span>Secure SSL encryption</span>
            </div>
            <div className="flex items-center space-x-2 text-white/70 text-sm">
              <CheckCircle size={14} className="text-green-400" />
              <span>Money-back guarantee</span>
            </div>
            <div className="flex items-center space-x-2 text-white/70 text-sm">
              <CheckCircle size={14} className="text-green-400" />
              <span>24/7 customer support</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BundleOrderSummary({ bundle }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <span className="text-white font-medium">{bundle.bundleType}</span>
        <span className="text-[#9333EA] font-bold">Bundle</span>
      </div>

      <div className="space-y-3">
        {bundle.services.map((service, index) => (
          <div
            key={index}
            className="flex justify-between items-center py-2 border-b border-white/10"
          >
            <div>
              <div className="text-white text-sm">{service.serviceName}</div>
              <div className="text-white/60 text-xs">{service.tier}</div>
            </div>
            <div className="text-white/80 text-sm">
              £{service.price.toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2 pt-4">
        <div className="flex justify-between items-center">
          <span className="text-white/70">Subtotal</span>
          <span className="text-white">
            £{bundle.pricing.originalPrice.toLocaleString()}
          </span>
        </div>

        {bundle.pricing.discountPercent > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-green-400">
              Bundle Discount ({bundle.pricing.discountPercent}%)
            </span>
            <span className="text-green-400">
              -£{bundle.pricing.discount.toLocaleString()}
            </span>
          </div>
        )}

        <div className="border-t border-white/20 pt-3">
          <div className="flex justify-between items-center">
            <span className="text-white font-semibold text-lg">Total</span>
            <span className="text-[#9333EA] font-bold text-2xl">
              £{bundle.pricing.finalPrice.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ServiceOrderSummary({ service }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <span className="text-white font-medium">
          {service.name || service.title}
        </span>
        <span className="text-[#9333EA] font-bold text-2xl">
          £{service.price.toLocaleString()}
        </span>
      </div>

      {service.features && (
        <div className="space-y-2">
          <h4 className="text-white/80 font-medium">Included:</h4>
          <div className="space-y-1">
            {service.features.slice(0, 5).map((feature, index) => (
              <div key={index} className="flex items-center space-x-2">
                <CheckCircle
                  size={14}
                  className="text-green-400 shrink-0"
                />
                <span className="text-white/70 text-sm">{feature}</span>
              </div>
            ))}
            {service.features.length > 5 && (
              <div className="text-white/60 text-sm">
                +{service.features.length - 5} more features
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center space-x-2 text-white/70 text-sm bg-white/5 rounded-lg p-3">
        <Clock size={16} className="text-[#9333EA]" />
        <span>Delivery: {service.timeline || "As discussed"}</span>
      </div>
    </div>
  );
}
