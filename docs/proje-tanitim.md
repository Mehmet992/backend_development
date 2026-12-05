# TASKFLOW — Görev ve Proje Yönetim Sistemi API (Proje Tanıtım Dokümanı)

## 1. Projenin Amacı ve Senaryosu

**TASKFLOW**, bir yazılım şirketinin ekip içerisindeki görevleri, öncelikleri ve çalışan sorumluluklarını tek bir merkezden takip edebilmesi için **Node.js** ve **Express.js (v5)** kullanılarak geliştirilen **RESTful API** tabanlı bir backend sistemidir.

### İş Senaryosu
Bir yazılım geliştirme şirketi; ekip üyelerine atanan görevlerin oluşturulmasını, projeler ve çalışanlar bazında takip edilmesini, önceliklendirilmesini (`low`, `medium`, `high`), yaşam döngüsü durumlarının (`pending`, `in-progress`, `completed`) güncellenmesini, filtrelenmesini ve yöneticilere özet istatistik sunulmasını istemektedir.

---

## 2. Uygulanan Sistem Özellikleri

### Zorunlu Çekirdek Kapsam (Tamamlandı)
- **Görev Yönetim Modülü (Tam CRUD):** Görev oluşturma (`POST`), tüm görevleri listeleme (`GET`), tekil görev detayı (`GET /:id`), tam güncelleme (`PUT`), kısmi güncelleme (`PATCH`) ve silme (`DELETE`).
- **Asenkron Kalıcı JSON Veri Katmanı:** Node.js `fs.promises` modülü ile event loop'u bloklamadan `data/tasks.json` dosyası üzerinden güvenli okuma/yazma (`ENOENT` ve `SyntaxError` hata korumalı).
- **HTTP Request Logger Middleware (Çift Çıktılı):** Sunucuya gelen her isteğin ISO zaman damgası, HTTP metodu, tam endpoint yolu (`req.originalUrl`), durum kodu ve yanıt süresini (`ms`) hem konsola hem `logs/requests.log` dosyasına asenkron olarak kaydeder.
- **Merkezi 404 ve Global Hata Yönetimi:** Geçersiz ID (`400`), bozuk JSON gövdesi (`400`), bulunamayan kaynak/rota (`404`) ve beklenmeyen sunucu hataları (`500`) için tek tip JSON hata yanıtları.
- **Katmanlı Modüler Mimari:** `server.js` / `app.js` ayrımı ve `routes`, `controllers`, `middleware`, `utils`, `constants` klasör organizasyonu.

### İsteğe Bağlı İleri Seviye Özellikler (Tamamlandı)
- **Gelişmiş Sorgulama:** `status`, `priority`, `assigneeId`, `projectId` filtreleme; `createdAt`, `updatedAt`, `priority` bazlı `asc`/`desc` sıralama; `page`/`limit` sayfalama (`meta` bilgisi ile); anahtar kelime araması (`/api/tasks/search?keyword=...`) ve çalışan bazlı listeleme (`/api/tasks/assignee/:assigneeId`).
- **Validation Middleware:** `POST`/`PUT` için `validateTask` ve `PATCH` için `validateTaskPatch` middleware'leri ile çoklu hata biriktiren `400 Bad Request` doğrulaması.
- **Raporlama Servisleri:** Tamamlanan görev sayısı/oranı (`/api/reports/completed`), bekleyen görev sayısı (`/api/reports/pending`) ve durum/öncelik/çalışan dağılımlı sistem özeti (`/api/reports/summary`).
- **Sağlık Kontrolü:** `GET /api/health` ile sunucu durumu ve çalışma süresi (`uptime`).

---

## 3. Veri Modeli Tasarımı

Veri tekrarını (*update anomaly*) önlemek için ilişkisel normalizasyon (**Tek Doğru Kaynak / Single Source of Truth**) ilkesi esas alınmıştır. Görev varlığı, ileride eklenecek `Project`, `Employee` ve `Team` varlıklarıyla doğrudan bütünleşebilecek şekilde `assigneeId` ve `projectId` referans anahtarları ile tasarlanmıştır.

### Task (Görev) Şeması — *Aktif Uygulanan Model*

| Alan | Tip | Zorunlu mu? | Açıklama / İzinli Değerler |
| :--- | :--- | :---: | :--- |
| `id` | `number` | Otomatik | Mevcut en büyük ID + 1 (çakışma korumalı) |
| `title` | `string` | Evet | 4–100 karakter arası görev başlığı (`.trim()`) |
| `description` | `string` | Evet | En az 5 karakter görev açıklaması (`.trim()`) |
| `status` | `string` | Hayır | `'pending'` (varsayılan) \| `'in-progress'` \| `'completed'` |
| `priority` | `string` | Hayır | `'low'` \| `'medium'` (varsayılan) \| `'high'` |
| `assigneeId` | `number` | Evet | Görevin atandığı çalışanın pozitif tam sayı ID'si |
| `projectId` | `number \| null` | Hayır | Görevin bağlı olduğu proje ID'si (varsayılan `null`) |
| `createdAt` | `string` | Otomatik | ISO 8601 oluşturma zaman damgası (değiştirilemez) |
| `updatedAt` | `string` | Otomatik | ISO 8601 son güncelleme zaman damgası |

---

## 4. REST API Mimarisi ve Endpoint Özeti

- **Standart Yanıt Formatı:**
  - Başarılı: `{ "success": true, "message": "...", "data": ..., "count": ..., "meta": ... }`
  - Hatalı: `{ "success": false, "error": "...", "details": [...] }`

| Metod | Endpoint | Girdi | Durum Kodları | Açıklama |
| :---: | :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | — | `200` | Sunucu sağlık ve uptime kontrolü |
| `GET` | `/api/tasks` | `req.query` | `200`, `400` | Filtreleme, sıralama ve sayfalama destekli listeleme |
| `GET` | `/api/tasks/search` | `?keyword=` | `200`, `400` | Başlık ve açıklamada görev arama |
| `GET` | `/api/tasks/assignee/:assigneeId` | `req.params` | `200`, `400` | Belirli çalışanın görevlerini listeleme |
| `GET` | `/api/tasks/:id` | `req.params` | `200`, `400`, `404` | Tekil görev detayı |
| `POST` | `/api/tasks` | `req.body` | `201`, `400` | Yeni görev oluşturma |
| `PUT` | `/api/tasks/:id` | `params` + `body` | `200`, `400`, `404` | Görevi tamamen güncelleme |
| `PATCH` | `/api/tasks/:id` | `params` + `body` | `200`, `400`, `404` | Görevi kısmen güncelleme |
| `DELETE` | `/api/tasks/:id` | `req.params` | `200`, `400`, `404` | Görevi silme |
| `GET` | `/api/reports/completed` | — | `200` | Tamamlanan görev sayısı ve yüzdesi |
| `GET` | `/api/reports/pending` | — | `200` | Bekleyen görev sayısı |
| `GET` | `/api/reports/summary` | — | `200` | Genel sistem özet istatistikleri |

---

## 5. Gelecek Geliştirmeler (Yol Haritası — v2)

Mevcut katmanlı yapı aşağıdaki genişletmelere doğrudan uyumlu olacak şekilde kurgulanmıştır:
- `Team`, `Project` ve `Employee` CRUD modülleri (`teamId`, `projectId`, `assigneeId` ilişkileriyle)
- Rol tabanlı yetkilendirme (RBAC: `ADMIN`, `TEAM_LEAD`, `EMPLOYEE`)
- JSON dosya depolamadan ilişkisel veritabanına (PostgreSQL / SQL Server) geçiş
