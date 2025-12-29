# Bluetooth Veri Akışı

## Sistem Mimarisi

```
ESP32 (Saat)
    ↓
Bluetooth
    ↓
Mobil Telefon (ESP32'ye bağlı, veriyi alır)
    ↓
HTTP POST /api/data
    ↓
Backend (Sunucu)
    ↓
Bildirim Gönder
    ↓
Diğer Telefon (Bakıcı telefonu - Email + Push Notification)
```

## Detaylı Akış

### 1. ESP32 → Mobil Telefon (Bluetooth)

ESP32 Bluetooth ile mobil telefona bağlanır ve veri gönderir:
```
ESP32: "alert=true, message=Düşme tespit edildi"
```

**Not:** Backend'de Bluetooth desteği YOK, gerekmez çünkü:
- Backend bir sunucu (web server)
- Bluetooth cihazlar arası iletişim için
- Mobil telefon ESP32'den veri alır ve backend'e HTTP ile gönderir

### 2. Mobil Telefon → Backend (HTTP)

Mobil telefon ESP32'den veriyi alır ve backend'e HTTP POST ile gönderir:

```javascript
// Mobil telefon uygulamasında (React Native)
const data = await receiveFromBluetooth(esp32); // Bluetooth'tan al

// Backend'e gönder
fetch('http://backend.com/api/data', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    deviceId: 'ESP32-001',
    alert: data.alert,  // true/false
    message: data.message
  })
});
```

### 3. Backend → Diğer Telefon (Bildirim)

Backend alert=true ise bildirim gönderir:

```javascript
// Backend'de
if (alert === true) {
  // Email gönder → bakici@example.com
  // Push notification gönder → FCM token ile
}
```

## Backend Endpoint'i

Backend'de sadece HTTP endpoint var, Bluetooth yok:

```javascript
POST /api/data
{
  "deviceId": "ESP32-001",
  "alert": true,
  "message": "Düşme tespit edildi!"
}
```

## Özet

✅ **ESP32** → Bluetooth → **Mobil Telefon** (veri alır)
✅ **Mobil Telefon** → HTTP POST → **Backend** (veriyi gönderir)
✅ **Backend** → Email + Push → **Diğer Telefon** (bildirim gönderir)

❌ Backend'de Bluetooth desteği GEREKMEZ (sunucu olduğu için)

## Mobil Telefon Uygulaması Gereksinimleri

Mobil telefon uygulamasında (React Native) şunlar olmalı:

1. **Bluetooth bağlantısı**: ESP32'ye bağlanır
2. **Veri alma**: ESP32'den veri alır
3. **HTTP isteği**: Backend'e POST /api/data gönderir

Backend sadece HTTP isteği bekler, Bluetooth ile ilgilenmez.

