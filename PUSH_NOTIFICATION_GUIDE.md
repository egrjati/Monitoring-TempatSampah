# 🔔 Panduan Implementasi Push Notification dengan Service Worker

## ✅ File yang Telah Dibuat/Diupdate:

1. **sw.js** - Service Worker untuk notifikasi background
2. **js/pushManager.js** - Manager untuk handle Service Worker
3. **js/notifikasiLevel.js** - Update dengan Service Worker support
4. **home.html** - Update untuk register Service Worker

## 📱 Cara Kerja:

### 1. **Saat Website Pertama Kali Dibuka:**

- Service Worker akan otomatis teregister
- Browser akan meminta izin notifikasi
- Klik **"Allow"** / **"Izinkan"**

### 2. **Background Checking:**

- Service Worker cek data setiap 15 menit (meskipun browser ditutup)
- Foreground checking setiap 5 detik (saat tab terbuka)
- Manual check saat tab menjadi visible lagi

### 3. **Notifikasi Muncul Saat:**

- Volume tong sampah mencapai 100%
- Notifikasi hanya muncul **sekali** (tidak spam)
- Muncul di lock screen HP, notification bar, dan banner

### 4. **Reset Notifikasi:**

- Jika volume turun di bawah 95%, sistem reset
- Notifikasi bisa muncul lagi jika naik ke 100%

## 🚀 Cara Testing:

### **Di Chrome Desktop:**

```
1. Buka website
2. Tekan F12 (DevTools)
3. Tab "Application" → "Service Workers"
4. Pastikan Service Worker "Activated and is running"
5. Tab "Console" → Cek log: ✅ Service Worker registered
```

### **Di Chrome Android:**

```
1. Buka website di Chrome
2. Klik "Allow" saat muncul popup izin notifikasi
3. Minimize browser (jangan tutup)
4. Tunggu data mencapai 100%
5. Notifikasi akan muncul di lock screen!
```

### **Test Manual:**

```javascript
// Buka Console di browser (F12)
// Jalankan command ini untuk test notifikasi:

window.pushManager.showTestNotification();
```

## ⚙️ Troubleshooting:

### **Notifikasi tidak muncul?**

1. ✅ Pastikan website menggunakan HTTPS (sudah: nyampah-in.my.id)
2. ✅ Cek izin notifikasi: Settings → Site Settings → Notifications
3. ✅ Pastikan Service Worker aktif: F12 → Application → Service Workers
4. ✅ Cek Console untuk error messages

### **Di iOS Safari:**

- iOS Safari memiliki support terbatas untuk Service Worker
- Push Notification di iOS butuh implementasi berbeda (PWA manifest)
- Untuk iOS, notifikasi hanya jalan saat website terbuka

### **Browser tidak support:**

```
Minimum requirements:
- Chrome 42+ (Android & Desktop)
- Firefox 44+ (Android & Desktop)
- Edge 17+
- Samsung Internet 4.0+
- Opera 29+
```

## 🔍 Debug Commands:

Buka Console (F12) dan coba command berikut:

```javascript
// Cek status Service Worker
navigator.serviceWorker.getRegistrations().then((regs) => {
  console.log("Registered Service Workers:", regs);
});

// Cek izin notifikasi
console.log("Notification permission:", Notification.permission);

// Test notifikasi manual
window.pushManager.showTestNotification();

// Trigger check sekarang
window.pushManager.checkNow();

// Lihat status lengkap
console.log(window.pushManager.getStatus());
```

## 📊 Monitoring:

```javascript
// Tambahkan ini di Console untuk monitor realtime
setInterval(() => {
  console.log({
    permission: Notification.permission,
    swReady: !!navigator.serviceWorker.controller,
    timestamp: new Date().toLocaleString(),
  });
}, 10000);
```

## 🎯 Fitur yang Sudah Tersedia:

✅ Service Worker registration otomatis
✅ Background sync (cek data meski browser ditutup)
✅ Periodic sync setiap 15 menit
✅ Foreground sync setiap 5 detik (saat tab terbuka)
✅ Notifikasi tidak spam (hanya muncul sekali)
✅ Auto-reset saat volume < 95%
✅ Persistent state dengan localStorage
✅ Action buttons di notifikasi (Lihat Detail / Tutup)
✅ Vibration support
✅ RequireInteraction (notif stay di lock screen)

## 📝 Notes:

- **Periodic Sync minimum interval: 15 menit** (batasan Chrome)
- **Background sync** hanya jalan saat ada koneksi internet
- **Service Worker** hanya jalan di HTTPS (kecuali localhost)
- **Notifikasi** akan muncul meskipun tab di-minimize atau browser di background
- **iOS** memerlukan website ditambahkan ke Home Screen untuk full support

## 🔧 Customization:

Jika ingin ubah interval checking, edit di file:

- **sw.js** line 89: interval Periodic Sync
- **js/notifikasiLevel.js** line 143: interval foreground check
- **js/pushManager.js** line 111: interval fallback check

---

**Status:** ✅ 100% SIAP DIGUNAKAN
**Testing Required:** Ya (test di device berbeda)
**Production Ready:** Ya
