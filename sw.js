// Service Worker untuk Notifikasi Background
const CACHE_NAME = "nyampah-in-v1";
const API_URL = "https://nyampah-in.my.id/api/read.php";

// Install Service Worker
self.addEventListener("install", (event) => {
  console.log("Service Worker installing...");
  self.skipWaiting();
});

// Activate Service Worker
self.addEventListener("activate", (event) => {
  console.log("Service Worker activated");
  event.waitUntil(clients.claim());
});

// Background Sync untuk cek data
self.addEventListener("sync", (event) => {
  if (event.tag === "check-trash-level") {
    event.waitUntil(checkTrashLevels());
  }
});

// Periodic Background Sync (Chrome 80+)
self.addEventListener("periodicsync", (event) => {
  if (event.tag === "check-trash-periodic") {
    event.waitUntil(checkTrashLevels());
  }
});

// Handle Push Notification dari server
self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || "🗑️ Notifikasi Tong Sampah";
  const options = {
    body: data.body || "Ada pembaruan status tong sampah",
    icon: "/assets/sampah.png",
    badge: "/assets/sampah.png",
    vibrate: [200, 100, 200],
    tag: data.tag || "trash-notification",
    requireInteraction: true,
    data: data,
    actions: [
      {
        action: "view",
        title: "Lihat Detail",
      },
      {
        action: "close",
        title: "Tutup",
      },
    ],
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Handle klik notifikasi
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  if (event.action === "view") {
    event.waitUntil(clients.openWindow("https://nyampah-in.my.id/home.html"));
  }
});

// Fungsi untuk cek level tong sampah
async function checkTrashLevels() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();

    if (!data || data.length === 0) return;

    // Ambil data terbaru
    const latestKayangan = data
      .filter((d) => d.device === "Kayangan")
      .sort((a, b) => b.id - a.id)[0];

    const latestNirmala = data
      .filter((d) => d.device === "Nirmala")
      .sort((a, b) => b.id - a.id)[0];

    // Kirim notifikasi jika penuh
    const notifications = [];

    if (latestKayangan && parseFloat(latestKayangan.volume) >= 100) {
      notifications.push(
        self.registration.showNotification("Notifikasi aktif!!", {
          body: `Sampah terisi ${latestKayangan.volume}%`,
          icon: "/assets/sampah.png",
          badge: "/assets/sampah.png",
          vibrate: [200, 100, 200, 100, 200],
          tag: "kayangan-full",
          requireInteraction: true,
          data: {
            device: "Kayangan",
            volume: latestKayangan.volume,
            timestamp: new Date().toISOString(),
          },
          actions: [
            { action: "view", title: "Lihat Detail" },
            { action: "close", title: "Tutup" },
          ],
        })
      );
    }

    if (latestNirmala && parseFloat(latestNirmala.volume) >= 100) {
      notifications.push(
        self.registration.showNotification("Notifikasi aktif!!", {
          body: `Sampah terisi ${latestNirmala.volume}%`,
          icon: "/assets/sampah.png",
          badge: "/assets/sampah.png",
          vibrate: [200, 100, 200, 100, 200],
          tag: "nirmala-full",
          requireInteraction: true,
          data: {
            device: "Nirmala",
            volume: latestNirmala.volume,
            timestamp: new Date().toISOString(),
          },
          actions: [
            { action: "view", title: "Lihat Detail" },
            { action: "close", title: "Tutup" },
          ],
        })
      );
    }

    return Promise.all(notifications);
  } catch (error) {
    console.error("Error checking trash levels:", error);
  }
}

// Message handler dari main thread
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "CHECK_TRASH") {
    event.waitUntil(checkTrashLevels());
  }
});
