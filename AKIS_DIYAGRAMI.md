# Sistem Akış Diyagramı

## 1. CİHAZ KAYIT SÜRECİ (Frontend'den)

```
Frontend (Mobil Uygulama)
    ↓
POST /api/devices/register
{
  "deviceId": "ESP32-001",
  "caregiverEmail": "bakici@example.com",
  "fcmToken": "firebase-token-123"
}
    ↓
Backend: notificationService.js
    ↓
RAM'de Map'e kaydedilir:
devices.set("ESP32-001", {
  deviceId: "ESP32-001",
  caregiverEmail: "bakici@example.com",
  fcmToken: "firebase-token-123",
  lastSeen: new Date()
})
    ↓
✅ Kayıt başarılı
```

**Önemli:** 
- Veritabanı YOK, sadece RAM'de Map'te tutulur
- Server restart olursa kayıtlar silinir
- Her cihaz için deviceId, email ve FCM token saklanır

---

## 2. ESP32'DEN VERİ GELİŞİ

```
ESP32 (Bluetooth üzerinden)
    ↓
POST /api/data
{
  "deviceId": "ESP32-001",
  "alert": true,
  "message": "Düşme tespit edildi!",
  "data": { ... }
}
    ↓
Backend: server.js
    ↓
Kontrol: alert === true mu?
    ↓
Evet ise:
  1. Bildirim gönder (Email + Push)
  2. WebSocket ile frontend'e gönder
    ↓
Her durumda:
  WebSocket ile tüm veriyi frontend'e gönder
```

---

## 3. WEBSOCKET AKIŞI

### A) Frontend Bağlanma

```
Frontend (Mobil Uygulama)
    ↓
Socket.io bağlantısı kurulur
    ↓
socket.emit('join-device', 'ESP32-001')
    ↓
Backend: websocketService.js
    ↓
socket.join('device-ESP32-001')
    ↓
✅ Frontend artık "device-ESP32-001" odasında
```

### B) Veri Gönderme

```
ESP32 veri gönderir
    ↓
Backend: broadcastData('ESP32-001', data)
    ↓
ioInstance.to('device-ESP32-001').emit('data', data)
    ↓
Sadece "device-ESP32-001" odasındaki frontend'ler alır
    ↓
Frontend: socket.on('data', (data) => { ... })
```

---

## 4. BİLDİRİM SÜRECİ

```
alert === true olduğunda:
    ↓
sendNotifications(deviceId, alertData)
    ↓
├─→ sendPushNotification()
│   ├─→ getDevice(deviceId) → RAM'den cihaz bilgisi al
│   ├─→ FCM token var mı kontrol et
│   └─→ Firebase Admin ile push notification gönder
│
└─→ sendEmailNotification()
    ├─→ getDevice(deviceId) → RAM'den cihaz bilgisi al
    ├─→ Email adresi var mı kontrol et
    └─→ Nodemailer ile email gönder
```

---

## 5. TAM AKIŞ ÖRNEĞİ

### Senaryo: Düşme Tespit Edildi

```
1. ESP32 düşmeyi tespit eder
   ↓
2. POST /api/data gönderir:
   {
     "deviceId": "ESP32-001",
     "alert": true,
     "message": "Düşme tespit edildi!"
   }
   ↓
3. Backend kontrol eder:
   - alert === true → Bildirim gönder
   - getDevice("ESP32-001") → RAM'den email ve FCM token al
   ↓
4. Bildirimler gönderilir:
   - Email: bakici@example.com'a gönderilir
   - Push: FCM token ile mobil uygulamaya gönderilir
   ↓
5. WebSocket ile frontend'e gönderilir:
   - broadcastData("ESP32-001", alertData)
   - Frontend'deki socket.on('data') tetiklenir
   ↓
6. Frontend anlık olarak veriyi alır ve gösterir
```

---

## ÖNEMLİ NOTLAR

### Kayıt Mantığı:
- ✅ Frontend'den POST /api/devices/register ile kayıt
- ✅ RAM'de Map'te tutulur (devices Map)
- ✅ Veritabanı YOK
- ❌ Server restart → Kayıtlar silinir

### WebSocket:
- ✅ Frontend bağlanır → `join-device` ile odaya katılır
- ✅ Backend veri geldiğinde → `broadcastData()` ile gönderir
- ✅ Sadece ilgili cihaz odasındaki frontend'ler alır

### Bildirim:
- ✅ Email: RAM'den email adresi alınır
- ✅ Push: RAM'den FCM token alınır
- ❌ Cihaz kayıtlı değilse → Bildirim gönderilmez

