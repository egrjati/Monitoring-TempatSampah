// Push Notification Manager
class PushNotificationManager {
  constructor() {
    this.registration = null;
    this.isSupported = "serviceWorker" in navigator && "PushManager" in window;
  }

  // Initialize Service Worker dan Request Permission
  async init() {
    if (!this.isSupported) {
      console.warn(
        "Service Worker atau Push API tidak didukung di browser ini"
      );
      return false;
    }

    try {
      // Register Service Worker
      this.registration = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
      });

      console.log("✅ Service Worker registered:", this.registration);

      // Request Notification Permission
      const permission = await this.requestPermission();

      if (permission === "granted") {
        // Setup Periodic Background Sync (jika didukung)
        await this.setupPeriodicSync();

        // Start checking in foreground juga
        this.startForegroundCheck();

        return true;
      }

      return false;
    } catch (error) {
      console.error("❌ Error initializing Push Notification:", error);
      return false;
    }
  }

  // Request Notification Permission
  async requestPermission() {
    if (Notification.permission === "granted") {
      return "granted";
    }

    if (Notification.permission === "denied") {
      alert(
        "❌ Izin notifikasi ditolak. Silakan aktifkan di pengaturan browser Anda."
      );
      return "denied";
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      console.log("✅ Notification permission granted");
    } else {
      console.warn("⚠️ Notification permission denied");
    }

    return permission;
  }

  // Setup Periodic Background Sync
  async setupPeriodicSync() {
    if (!this.registration) return;

    try {
      // Check jika Periodic Background Sync didukung
      if ("periodicSync" in this.registration) {
        const status = await navigator.permissions.query({
          name: "periodic-background-sync",
        });

        if (status.state === "granted") {
          // Register periodic sync setiap 15 menit (minimum di Chrome)
          await this.registration.periodicSync.register(
            "check-trash-periodic",
            {
              minInterval: 15 * 60 * 1000, // 15 menit
            }
          );
          console.log("✅ Periodic Background Sync registered");
        } else {
          console.warn("⚠️ Periodic Background Sync tidak diizinkan");
        }
      } else {
        console.warn("⚠️ Periodic Background Sync tidak didukung");
      }
    } catch (error) {
      console.warn("⚠️ Periodic Background Sync error:", error);
    }
  }

  // Manual trigger Background Sync
  async triggerBackgroundSync() {
    if (!this.registration) return;

    try {
      if ("sync" in this.registration) {
        await this.registration.sync.register("check-trash-level");
        console.log("✅ Background Sync triggered");
      }
    } catch (error) {
      console.error("❌ Background Sync error:", error);
    }
  }

  // Send message ke Service Worker untuk cek sekarang
  async checkNow() {
    if (!this.registration || !this.registration.active) {
      console.warn("⚠️ Service Worker belum aktif");
      return;
    }

    this.registration.active.postMessage({
      type: "CHECK_TRASH",
    });
  }

  // Start foreground checking (fallback)
  startForegroundCheck() {
    // Cek setiap 30 detik saat tab terbuka
    setInterval(() => {
      if (document.visibilityState === "visible") {
        this.checkNow();
      }
    }, 30000);

    // Cek saat tab menjadi visible lagi
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        this.checkNow();
      }
    });
  }

  // Show Test Notification
  async showTestNotification() {
    if (!this.registration) {
      alert("Service Worker belum teregistrasi");
      return;
    }

    if (Notification.permission !== "granted") {
      alert("Izin notifikasi belum diberikan");
      return;
    }

    try {
      await this.registration.showNotification("🧪Notifikasi Nyampah-in", {
        body: "Sistem notifikasi aktif! Tong sampah penuh!!!.",
        icon: "/assets/sampah.png",
        badge: "/assets/sampah.png",
        vibrate: [200, 100, 200],
        tag: "test-notification",
        requireInteraction: false,
        actions: [{ action: "ok", title: "OK" }],
      });

      console.log("✅ Test notification sent");
    } catch (error) {
      console.error("❌ Error showing test notification:", error);
    }
  }

  // Get Status
  getStatus() {
    return {
      supported: this.isSupported,
      registered: !!this.registration,
      permission: Notification.permission,
    };
  }
}

// Export untuk digunakan di file lain
window.PushNotificationManager = PushNotificationManager;
