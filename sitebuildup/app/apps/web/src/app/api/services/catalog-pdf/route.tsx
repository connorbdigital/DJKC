// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import { comprehensiveServices } from "@/data/servicesPageData";

async function GET() {
  try {
    // Generate comprehensive service catalog content
    const catalogData = {
      title: "Digital Solutions - Complete Service Catalog",
      subtitle: "Professional Digital Services & Solutions Portfolio",
      date: new Date().toISOString().split("T")[0],
      services: comprehensiveServices.map((service) => ({
        id: service.id,
        title: service.title,
        category: service.category,
        description: service.description,
        detailedDescription: service.detailedDescription || service.description,
        tiers: service.tiers.map((tier) => ({
          name: tier.name,
          price: tier.price,
          priceDisplay: tier.priceDisplay,
          period: tier.period,
          popular: tier.popular,
          discount: tier.discount || 0,
          timeline: tier.timeline,
          description: tier.description,
          features: tier.features,
          idealFor: tier.idealFor || [],
        })),
      })),
      totalServices: comprehensiveServices.length,
      totalTiers: comprehensiveServices.reduce(
        (acc, service) => acc + service.tiers.length,
        0,
      ),
      priceRange: {
        min: Math.min(
          ...comprehensiveServices.flatMap((s) => s.tiers.map((t) => t.price)),
        ),
        max: Math.max(
          ...comprehensiveServices.flatMap((s) => s.tiers.map((t) => t.price)),
        ),
      },
    };

    // Create HTML content for PDF generation
    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>${catalogData.title}</title>
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
            .header { background: linear-gradient(135deg, #9333EA 0%, #4F46E5 100%); color: white; padding: 40px 20px; text-align: center; }
            .header h1 { font-size: 2.5em; margin-bottom: 10px; }
            .header p { font-size: 1.2em; opacity: 0.9; }
            .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
            .overview { background: #f8f9fa; padding: 30px; margin: 20px 0; border-radius: 10px; }
            .overview-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-top: 20px; }
            .overview-item { text-align: center; padding: 20px; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .overview-item h3 { color: #9333EA; font-size: 2em; margin-bottom: 5px; }
            .service { page-break-inside: avoid; margin-bottom: 40px; border: 2px solid #e5e7eb; border-radius: 15px; overflow: hidden; }
            .service-header { background: linear-gradient(135deg, #9333EA 0%, #4F46E5 100%); color: white; padding: 30px; }
            .service-header h2 { font-size: 2em; margin-bottom: 10px; }
            .service-category { display: inline-block; background: rgba(255,255,255,0.2); padding: 5px 15px; border-radius: 20px; font-size: 0.9em; margin-bottom: 15px; }
            .service-description { font-size: 1.1em; line-height: 1.8; }
            .tiers { padding: 30px; }
            .tier { margin-bottom: 30px; padding: 25px; border: 2px solid #e5e7eb; border-radius: 12px; position: relative; }
            .tier.popular { border-color: #9333EA; background: linear-gradient(135deg, rgba(147, 51, 234, 0.05) 0%, rgba(79, 70, 229, 0.05) 100%); }
            .tier.popular::before { content: "MOST POPULAR"; position: absolute; top: -10px; right: 20px; background: #9333EA; color: white; padding: 5px 15px; border-radius: 15px; font-size: 0.8em; font-weight: bold; }
            .tier-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
            .tier-name { font-size: 1.5em; font-weight: bold; color: #1f2937; }
            .tier-price { font-size: 2em; font-weight: bold; color: #9333EA; }
            .tier-period { font-size: 0.9em; color: #6b7280; margin-left: 5px; }
            .tier-timeline { background: #f3f4f6; padding: 10px 15px; border-radius: 8px; margin-bottom: 20px; }
            .tier-description { margin-bottom: 20px; font-size: 1.1em; color: #4b5563; }
            .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
            .features { list-style: none; }
            .features li { padding: 8px 0; padding-left: 25px; position: relative; }
            .features li::before { content: "✓"; position: absolute; left: 0; color: #10b981; font-weight: bold; font-size: 1.2em; }
            .ideal-for { background: #f9fafb; padding: 15px; border-radius: 8px; margin-top: 15px; }
            .ideal-for h4 { color: #374151; margin-bottom: 10px; }
            .ideal-tags { display: flex; flex-wrap: wrap; gap: 8px; }
            .ideal-tag { background: #e5e7eb; padding: 5px 12px; border-radius: 15px; font-size: 0.9em; color: #374151; }
            .footer { background: #1f2937; color: white; padding: 30px 20px; text-align: center; margin-top: 40px; }
            @media print { .service { page-break-inside: avoid; } }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>${catalogData.title}</h1>
            <p>${catalogData.subtitle}</p>
            <p>Generated on ${catalogData.date}</p>
        </div>
        
        <div class="container">
            <div class="overview">
                <h2>Service Portfolio Overview</h2>
                <div class="overview-grid">
                    <div class="overview-item">
                        <h3>${catalogData.totalServices}</h3>
                        <p>Professional Services</p>
                    </div>
                    <div class="overview-item">
                        <h3>${catalogData.totalTiers}</h3>
                        <p>Service Tiers</p>
                    </div>
                    <div class="overview-item">
                        <h3>£${catalogData.priceRange.min.toLocaleString()}</h3>
                        <p>Starting Price</p>
                    </div>
                    <div class="overview-item">
                        <h3>£${catalogData.priceRange.max.toLocaleString()}</h3>
                        <p>Enterprise Level</p>
                    </div>
                </div>
            </div>
            
            ${catalogData.services
              .map(
                (service) => `
                <div class="service">
                    <div class="service-header">
                        <span class="service-category">${service.category}</span>
                        <h2>${service.title}</h2>
                        <p class="service-description">${service.detailedDescription}</p>
                    </div>
                    
                    <div class="tiers">
                        ${service.tiers
                          .map(
                            (tier) => `
                            <div class="tier ${tier.popular ? "popular" : ""}">
                                <div class="tier-header">
                                    <div class="tier-name">${tier.name}</div>
                                    <div>
                                        <span class="tier-price">${tier.priceDisplay}</span>
                                        ${tier.period !== "one-time" ? `<span class="tier-period">/${tier.period}</span>` : ""}
                                    </div>
                                </div>
                                
                                <div class="tier-timeline">
                                    <strong>Timeline:</strong> ${tier.timeline}
                                    ${tier.discount > 0 ? ` • <strong>Save ${tier.discount}%</strong> when bundled` : ""}
                                </div>
                                
                                <p class="tier-description">${tier.description}</p>
                                
                                <div class="features-grid">
                                    <div>
                                        <h4>Features Included:</h4>
                                        <ul class="features">
                                            ${tier.features.map((feature) => `<li>${feature}</li>`).join("")}
                                        </ul>
                                    </div>
                                    
                                    ${
                                      tier.idealFor.length > 0
                                        ? `
                                        <div class="ideal-for">
                                            <h4>Perfect For:</h4>
                                            <div class="ideal-tags">
                                                ${tier.idealFor.map((target) => `<span class="ideal-tag">${target}</span>`).join("")}
                                            </div>
                                        </div>
                                    `
                                        : ""
                                    }
                                </div>
                            </div>
                        `,
                          )
                          .join("")}
                    </div>
                </div>
            `,
              )
              .join("")}
        </div>
        
        <div class="footer">
            <h3>Digital Solutions</h3>
            <p>Professional Digital Services & Development Solutions</p>
            <p>Contact us for custom quotes and enterprise solutions</p>
        </div>
    </body>
    </html>`;

    return new Response(
      JSON.stringify({
        success: true,
        catalogData,
        htmlContent,
        downloadUrl: `/api/services/catalog-pdf/download`,
      }),
      {
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("Error generating service catalog:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
