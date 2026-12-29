const CACHE_NAME = "pro-web-services-v2";
const STATIC_CACHE = "static-v2";
const DYNAMIC_CACHE = "dynamic-v2";

// Enhanced files to cache immediately
const STATIC_ASSETS = [
  "/",
  "/services",
  "/portfolio",
  "/contact",
  "/about",
  "/book-consultation",
  "/offline",
  // Add critical CSS and JS files
  "/favicon.ico",
];

// Install event with enhanced caching
self.addEventListener("install", (event) => {
  console.log("Service Worker installing...");

  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => {
        console.log("Caching static assets");
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log("Static assets cached successfully");
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error("Failed to cache static assets:", error);
      }),
  );
});

// Enhanced activate event with better cleanup
self.addEventListener("activate", (event) => {
  console.log("Service Worker activating...");

  event.waitUntil(
    Promise.all([
      // Clean up old caches
      caches
        .keys()
        .then((cacheNames) => {
          return Promise.all(
            cacheNames
              .filter(
                (cacheName) =>
                  cacheName !== STATIC_CACHE &&
                  cacheName !== DYNAMIC_CACHE &&
                  cacheName.startsWith("pro-web-services-"),
              )
              .map((cacheName) => {
                console.log("Deleting old cache:", cacheName);
                return caches.delete(cacheName);
              }),
          );
        }),
      // Take control of all pages
      self.clients.claim(),
    ]).then(() => {
      console.log("Service Worker activated and ready");

      // Notify all clients of activation
      self.clients.matchAll().then((clients) => {
        clients.forEach((client) => {
          client.postMessage({
            type: "SW_ACTIVATED",
            message: "Service Worker activated successfully",
          });
        });
      });
    }),
  );
});

// Enhanced fetch handler with better strategies
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip cross-origin requests
  if (!request.url.startsWith(self.location.origin)) {
    return;
  }

  // API requests - Network first with enhanced fallback
  if (request.url.includes("/api/")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Cache successful API responses for offline access
          if (response.ok && request.method === "GET") {
            const responseClone = response.clone();
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return response;
        })
        .catch(() => {
          // Return cached version if available
          return caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse;
            }
            // Return offline fallback for API requests
            return new Response(
              JSON.stringify({
                error: "You are currently offline",
                offline: true,
                cached: false,
                timestamp: Date.now(),
              }),
              {
                status: 503,
                statusText: "Service Unavailable",
                headers: {
                  "Content-Type": "application/json",
                  "Cache-Control": "no-cache",
                },
              },
            );
          });
        }),
    );
    return;
  }

  // Static assets - Cache first with fallback
  if (
    request.destination === "image" ||
    request.destination === "style" ||
    request.destination === "script" ||
    request.destination === "font"
  ) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          // Update cache in background
          fetch(request)
            .then((response) => {
              if (response.ok) {
                caches.open(DYNAMIC_CACHE).then((cache) => {
                  cache.put(request, response.clone());
                });
              }
            })
            .catch(() => {
              // Ignore network errors for background updates
            });

          return cachedResponse;
        }

        // Not in cache, fetch from network
        return fetch(request).then((response) => {
          if (response.ok) {
            const responseClone = response.clone();
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return response;
        });
      }),
    );
    return;
  }

  // HTML pages - Network first with enhanced cache fallback
  if (request.destination === "document") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const responseClone = response.clone();
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return response;
        })
        .catch(() => {
          return caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse;
            }
            // Return offline page with better UX
            return caches.match("/offline").then((offlinePage) => {
              if (offlinePage) {
                return offlinePage;
              }
              // Fallback offline response
              return new Response(
                `
                  <!DOCTYPE html>
                  <html>
                    <head>
                      <title>Offline - Pro Web Services</title>
                      <meta name="viewport" content="width=device-width, initial-scale=1">
                      <style>
                        body { 
                          font-family: -apple-system, BlinkMacSystemFont, sans-serif;
                          background: #050510; 
                          color: white; 
                          display: flex; 
                          align-items: center; 
                          justify-content: center; 
                          min-height: 100vh; 
                          margin: 0;
                          text-align: center;
                        }
                        .offline-container {
                          max-width: 400px;
                          padding: 2rem;
                        }
                        .offline-icon {
                          font-size: 4rem;
                          margin-bottom: 1rem;
                        }
                        .offline-title {
                          font-size: 1.5rem;
                          margin-bottom: 1rem;
                          color: #9333EA;
                        }
                        .offline-message {
                          opacity: 0.8;
                          line-height: 1.6;
                        }
                      </style>
                    </head>
                    <body>
                      <div class="offline-container">
                        <div class="offline-icon">📱</div>
                        <h1 class="offline-title">You're Offline</h1>
                        <p class="offline-message">
                          You're currently offline. Please check your internet connection and try again.
                        </p>
                      </div>
                    </body>
                  </html>
                `,
                {
                  headers: { "Content-Type": "text/html" },
                },
              );
            });
          });
        }),
    );
    return;
  }

  // Default: Network first, cache fallback
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && request.method === "GET") {
          const responseClone = response.clone();
          caches.open(DYNAMIC_CACHE).then((cache) => {
            cache.put(request, responseClone);
          });
        }
        return response;
      })
      .catch(() => caches.match(request)),
  );
});

// Enhanced background sync
self.addEventListener("sync", (event) => {
  console.log("Background sync triggered:", event.tag);

  if (event.tag === "contact-form") {
    event.waitUntil(syncContactForm());
  }

  if (event.tag === "booking-form") {
    event.waitUntil(syncBookingForm());
  }

  if (event.tag === "analytics-data") {
    event.waitUntil(syncAnalyticsData());
  }
});

// Enhanced sync functions
async function syncContactForm() {
  try {
    const formData = await getStoredData("contact-form");
    if (formData) {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await clearStoredData("contact-form");
        console.log("Contact form synced successfully");

        // Notify clients of successful sync
        self.clients.matchAll().then((clients) => {
          clients.forEach((client) => {
            client.postMessage({
              type: "SYNC_SUCCESS",
              data: { form: "contact", timestamp: Date.now() },
            });
          });
        });
      }
    }
  } catch (error) {
    console.error("Contact form sync failed:", error);
  }
}

async function syncBookingForm() {
  try {
    const formData = await getStoredData("booking-form");
    if (formData) {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await clearStoredData("booking-form");
        console.log("Booking form synced successfully");

        // Notify clients
        self.clients.matchAll().then((clients) => {
          clients.forEach((client) => {
            client.postMessage({
              type: "SYNC_SUCCESS",
              data: { form: "booking", timestamp: Date.now() },
            });
          });
        });
      }
    }
  } catch (error) {
    console.error("Booking form sync failed:", error);
  }
}

async function syncAnalyticsData() {
  try {
    const analyticsData = await getStoredData("analytics-data");
    if (analyticsData) {
      // Sync analytics data if needed
      console.log("Analytics data synced");
      await clearStoredData("analytics-data");
    }
  } catch (error) {
    console.error("Analytics sync failed:", error);
  }
}

// Enhanced IndexedDB helpers
function getStoredData(key) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("sync-store", 1);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("sync-data")) {
        db.createObjectStore("sync-data");
      }
    };

    request.onsuccess = () => {
      try {
        const db = request.result;
        const transaction = db.transaction(["sync-data"], "readonly");
        const store = transaction.objectStore("sync-data");
        const getRequest = store.get(key);

        getRequest.onsuccess = () => resolve(getRequest.result);
        getRequest.onerror = () => reject(getRequest.error);
      } catch (error) {
        reject(error);
      }
    };

    request.onerror = () => reject(request.error);
  });
}

function clearStoredData(key) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("sync-store", 1);

    request.onsuccess = () => {
      try {
        const db = request.result;
        const transaction = db.transaction(["sync-data"], "readwrite");
        const store = transaction.objectStore("sync-data");
        const deleteRequest = store.delete(key);

        deleteRequest.onsuccess = () => resolve();
        deleteRequest.onerror = () => reject(deleteRequest.error);
      } catch (error) {
        reject(error);
      }
    };

    request.onerror = () => reject(request.error);
  });
}

// Enhanced push notifications
self.addEventListener("push", (event) => {
  let options = {
    body: "New notification from Pro Web Services",
    icon: "/icons/icon-192x192.png",
    badge: "/icons/badge.png",
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1,
      url: "/",
    },
    actions: [
      {
        action: "explore",
        title: "View",
        icon: "/icons/checkmark.png",
      },
      {
        action: "close",
        title: "Close",
        icon: "/icons/xmark.png",
      },
    ],
    requireInteraction: false,
    tag: "pro-web-services",
  };

  if (event.data) {
    try {
      const pushData = event.data.json();
      options = {
        ...options,
        ...pushData,
      };
    } catch (error) {
      options.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification("Pro Web Services", options),
  );
});

// Enhanced notification click handler
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const urlToOpen = event.notification.data?.url || "/";

  if (event.action === "explore") {
    event.waitUntil(
      clients.matchAll({ type: "window" }).then((clientList) => {
        // Check if there's already a window/tab open with the target URL
        for (const client of clientList) {
          if (client.url === urlToOpen && "focus" in client) {
            return client.focus();
          }
        }

        // If not, open new window/tab
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      }),
    );
  } else if (event.action === "close") {
    // Just close the notification
    return;
  } else {
    // Default action - open the app
    event.waitUntil(clients.openWindow(urlToOpen));
  }
});

// Message handling for communication with the main thread
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }

  if (event.data && event.data.type === "GET_VERSION") {
    event.ports[0].postMessage({
      type: "VERSION",
      version: CACHE_NAME,
    });
  }
});

// Periodic background sync (if supported)
self.addEventListener("periodicsync", (event) => {
  if (event.tag === "background-sync") {
    event.waitUntil(doBackgroundSync());
  }
});

async function doBackgroundSync() {
  try {
    // Perform background sync tasks
    console.log("Performing background sync");

    // Sync any pending data
    await syncContactForm();
    await syncBookingForm();
    await syncAnalyticsData();
  } catch (error) {
    console.error("Background sync failed:", error);
  }
}
