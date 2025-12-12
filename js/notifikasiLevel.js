// ========================================
// NOTIFIKASI DENGAN SERVICE WORKER SUPPORT
// Notifikasi akan tetap jalan meskipun browser ditutup
// ========================================

// Tracking untuk mencegah notifikasi berulang
let notifSentKayangan = false;
let notifSentNirmala = false;
let lastCheckKayangan = 0;
let lastCheckNirmala = 0;

// Fungsi untuk cek dan kirim notifikasi
async function checkAndNotify() {
  try {
    const response = await fetch("https://nyampah-in.my.id/api/read.php");
    const data = await response.json();

    if (!data || data.length === 0) return;

    const latestKayangan = data
      .filter((d) => d.device === "Kayangan")
      .sort((a, b) => b.id - a.id)[0];

    const latestNirmala = data
      .filter((d) => d.device === "Nirmala")
      .sort((a, b) => b.id - a.id)[0];

    // Get Service Worker Registration
    const registration = await navigator.serviceWorker.ready;

    // ------ Kayangan ------
    if (latestKayangan && parseFloat(latestKayangan.volume) >= 100) {
      const notifEl = document.getElementById("notif-kayangan");
      if (notifEl) notifEl.classList.remove("hidden");

      // NOTIFIKASI via Service Worker (hanya sekali)
      if (!notifSentKayangan && Notification.permission === "granted") {
        // Gunakan Service Worker notification (akan tetap muncul meski browser ditutup)
        await registration.showNotification("Notifikasi aktif!!", {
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
        });

        notifSentKayangan = true;
        lastCheckKayangan = parseFloat(latestKayangan.volume);

        // Simpan ke localStorage untuk persistent tracking
        localStorage.setItem("notifSentKayangan", "true");
        localStorage.setItem("lastCheckKayangan", lastCheckKayangan);
      }
    } else {
      const notifEl = document.getElementById("notif-kayangan");
      if (notifEl) notifEl.classList.add("hidden");

      // Reset flag jika sudah tidak penuh lagi
      if (latestKayangan && parseFloat(latestKayangan.volume) < 95) {
        notifSentKayangan = false;
        localStorage.removeItem("notifSentKayangan");
      }
    }

    // ------ Nirmala ------
    if (latestNirmala && parseFloat(latestNirmala.volume) >= 100) {
      const notifEl = document.getElementById("notif-nirmala");
      if (notifEl) notifEl.classList.remove("hidden");

      // NOTIFIKASI via Service Worker (hanya sekali)
      if (!notifSentNirmala && Notification.permission === "granted") {
        await registration.showNotification("Notifikasi aktif!!", {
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
        });

        notifSentNirmala = true;
        lastCheckNirmala = parseFloat(latestNirmala.volume);

        // Simpan ke localStorage
        localStorage.setItem("notifSentNirmala", "true");
        localStorage.setItem("lastCheckNirmala", lastCheckNirmala);
      }
    } else {
      const notifEl = document.getElementById("notif-nirmala");
      if (notifEl) notifEl.classList.add("hidden");

      // Reset flag jika sudah tidak penuh lagi
      if (latestNirmala && parseFloat(latestNirmala.volume) < 95) {
        notifSentNirmala = false;
        localStorage.removeItem("notifSentNirmala");
      }
    }
  } catch (error) {
    console.error("Error checking notifications:", error);
  }
}

// Load state dari localStorage saat halaman dimuat
function loadNotificationState() {
  notifSentKayangan = localStorage.getItem("notifSentKayangan") === "true";
  notifSentNirmala = localStorage.getItem("notifSentNirmala") === "true";
  lastCheckKayangan =
    parseFloat(localStorage.getItem("lastCheckKayangan")) || 0;
  lastCheckNirmala = parseFloat(localStorage.getItem("lastCheckNirmala")) || 0;
}

// Initialize
loadNotificationState();

// Cek setiap 5 detik (karena Service Worker akan handle background checking)
setInterval(checkAndNotify, 5000);

// Cek segera saat halaman dimuat
checkAndNotify();
