# CDTP Backend - Basit Bildirim Sistemi

Çok basit backend: Veri al, bildirim gönder.

## Özellikler

- **Veri Alma**: ESP32'den gelen verileri alır
- **Bildirim**: Email + FCM Push Notification gönderir
- **WebSocket**: Frontend'e gerçek zamanlı veri gönderir

## Kurulum

```bash
npm install
```

`.env` dosyası oluşturun:
```env
PORT=3000
FIREBASE_PROJECT_ID=...
FIREBASE_PRIVATE_KEY=...
FIREBASE_CLIENT_EMAIL=...
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=...
EMAIL_PASS=...
EMAIL_FROM=...
```

```bash
npm start
```

## API Endpoints

### ESP32'den Veri Gönderme

**POST /api/data**
```json
{
  "deviceId": "ESP32-001",
  "alert": true,  // true ise bildirim gönderilir
  "message": "Düşme tespit edildi!",
  "data": {
    "heartRate": 75,
    "status": "fall"
  }
}
```

### Frontend'den Cihaz Kaydı

**POST /api/devices/register**
```json
{
  "deviceId": "ESP32-001",
  "caregiverEmail": "bakici@example.com",
  "fcmToken": "firebase-token"
}
```

**GET /api/devices/:deviceId** - Cihaz bilgileri

## WebSocket

**Client → Server:**
- `join-device` - Cihaz odasına katıl: `socket.emit('join-device', deviceId)`

**Server → Client:**
- `data` - Yeni veri geldiğinde

## Nasıl Çalışır?

1. **ESP32 veri gönderir** → `POST /api/data` (alert: true/false)
2. **Backend kontrol eder** → alert: true ise bildirim gönderir
3. **Bildirimler gönderilir** → Email + Push Notification
4. **WebSocket ile frontend'e gönderilir** → Gerçek zamanlı veri

## Notlar

- Çok basit yapı, veritabanı yok
- Cihaz bilgileri RAM'de tutulur
- Server restart'ta cihaz bilgileri sıfırlanır
