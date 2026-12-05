# TASKFLOW — Kapsamlı API Dokümantasyonu, Test Senaryoları ve Kullanım Kılavuzu

**Taban URL (Base URL):** `http://localhost:3000`  
**Veri Formatı:** `Content-Type: application/json`

---

## 1. Endpoint Referansı (Request / Response Örnekleri)

### 1.1 Sistem Sağlık Kontrolü
- **`GET /api/health`** → `200 OK`
```json
{
  "success": true,
  "message": "Server is working!",
  "uptime": 124.51,
  "timestamp": "2026-12-05T10:50:00.000Z"
}
```

---

### 1.2 Görev Listeleme, Filtreleme, Sıralama ve Sayfalama
- **`GET /api/tasks`**
- **Desteklenen Query Parametreleri:**
  - `status`: `pending` | `in-progress` | `completed`
  - `priority`: `low` | `medium` | `high`
  - `assigneeId`: pozitif tam sayı (ör. `1002`)
  - `projectId`: pozitif tam sayı (ör. `10`)
  - `sort`: `createdAt` | `updatedAt` | `priority`
  - `order`: `asc` (varsayılan) | `desc`
  - `page`: pozitif tam sayı (varsayılan `1`)
  - `limit`: pozitif tam sayı (varsayılan `10`)

- **Örnek İstek:** `GET /api/tasks?page=1&limit=1` → **`200 OK`**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": 101,
      "title": "Design REST API Architecture",
      "description": "Plan resource endpoints and response contracts for TaskFlow backend",
      "status": "completed",
      "priority": "high",
      "assigneeId": 1001,
      "projectId": 10,
      "createdAt": "2026-11-01T08:30:00.000Z",
      "updatedAt": "2026-11-03T14:20:00.000Z"
    }
  ],
  "meta": {
    "totalItems": 12,
    "totalPages": 12,
    "currentPage": 1,
    "limit": 1
  }
}
```

---

### 1.3 Görev Arama
- **`GET /api/tasks/search?keyword=task`** → **`200 OK`**
  - `title` ve `description` alanlarında büyük/küçük harf duyarsız arama yapar.
  - `keyword` eksik veya boşsa **`400 Bad Request`** döner.

---

### 1.4 Çalışana Göre Görev Listeleme
- **`GET /api/tasks/assignee/:assigneeId`** → **`200 OK`**
  - Geçersiz `:assigneeId` için **`400 Bad Request`** döner.

---

### 1.5 Tekil Görev Detayı
- **`GET /api/tasks/:id`** → **`200 OK`** | **`400 Bad Request`** | **`404 Not Found`**
```json
{
  "success": true,
  "data": {
    "id": 102,
    "title": "Implement Async File Storage",
    "description": "Build non-blocking JSON read and write utilities using fs.promises",
    "status": "completed",
    "priority": "high",
    "assigneeId": 1002,
    "projectId": 10,
    "createdAt": "2026-11-04T09:15:00.000Z",
    "updatedAt": "2026-11-06T16:45:00.000Z"
  }
}
```

---

### 1.6 Yeni Görev Oluşturma
- **`POST /api/tasks`** (`validateTask` middleware'i uygulanır)
- **Request Body:**
```json
{
  "title": "Build Authentication Middleware",
  "description": "Implement header-based role verification for TaskFlow API",
  "priority": "high",
  "assigneeId": 1002,
  "projectId": 10
}
```
- **Başarılı Yanıt (`201 Created`):**
```json
{
  "success": true,
  "message": "New task created successfully",
  "data": {
    "id": 113,
    "title": "Build Authentication Middleware",
    "description": "Implement header-based role verification for TaskFlow API",
    "priority": "high",
    "status": "pending",
    "assigneeId": 1002,
    "projectId": 10,
    "createdAt": "2026-12-05T10:55:00.000Z",
    "updatedAt": "2026-12-05T10:55:00.000Z"
  }
}
```
- **Doğrulama Hatası Yanıtı (`400 Bad Request`):**
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    "Title cannot be less than or equal to 3 characters",
    "Description must be longer than 5 characters",
    "assigneeId must be a positive integer",
    "priority must be one of: low, medium, high"
  ]
}
```

---

### 1.7 Görev Tam Güncelleme (`PUT`)
- **`PUT /api/tasks/:id`** (`validateTask` uygulanır; `id` ve `createdAt` korunur, `updatedAt` yenilenir)
- **Başarılı Yanıt:** `200 OK`
- **Hata Kodları:** `400 Bad Request` (geçersiz ID veya doğrulama hatası), `404 Not Found`

---

### 1.8 Görev Kısmi Güncelleme (`PATCH`)
- **`PATCH /api/tasks/:id`** (`validateTaskPatch` uygulanır; yalnızca gönderilen izinli alanlar güncellenir)
- **Request Body Örneği:**
```json
{
  "status": "completed",
  "priority": "low"
}
```
- **Boş Gövde `{}` Hatası (`400 Bad Request`):**
```json
{
  "success": false,
  "error": "Body is missing"
}
```

---

### 1.9 Görev Silme (`DELETE`)
- **`DELETE /api/tasks/:id`** → **`200 OK`** | **`400 Bad Request`** | **`404 Not Found`**
```json
{
  "success": true,
  "message": "The task successfully deleted",
  "data": { "id": 101, "title": "Task 1", "...": "..." }
}
```

---

### 1.10 Raporlama Servisleri
- **`GET /api/reports/completed`** → `200 OK`: `{ completedCount, totalTasks, completionRate }`
- **`GET /api/reports/pending`** → `200 OK`: `{ pendingCount, totalTasks }`
- **`GET /api/reports/summary`** → `200 OK`:
```json
{
  "success": true,
  "data": {
    "totalTasks": 12,
    "completionRate": 33.3,
    "byStatus": { "pending": 4, "in-progress": 4, "completed": 4 },
    "byPriority": { "low": 4, "medium": 4, "high": 4 },
    "byAssignee": { "1001": 3, "1002": 3, "1003": 2, "1004": 2, "1005": 2 }
  }
}
```

---

## 2. Yazılı Test Senaryoları Matrisi

| Test ID | Senaryo | İstek | Beklenen Kod | Kanıt | Durum |
| :---: | :--- | :--- | :---: | :--- | :---: |
| TC-01 | Sağlık kontrolü | `GET /api/health` | `200` | `health.png` | Başarılı |
| TC-02 | Tüm görevleri listele | `GET /api/tasks` | `200` | `get1.png` | Başarılı |
| TC-03 | Geçerli ID ile görev detayı | `GET /api/tasks/102` | `200` | `get2.png` | Başarılı |
| TC-04 | Olmayan ID ile görev detayı | `GET /api/tasks/103` | `404` | `get3.png` | Başarılı |
| TC-05 | Geçersiz formatlı ID | `GET /api/tasks/:103` | `400` | `get4.png` | Başarılı |
| TC-06 | Geçerli veriyle görev oluşturma | `POST /api/tasks` | `201` | `post1.png` | Başarılı |
| TC-07 | Eksik/geçersiz alanla görev oluşturma | `POST /api/tasks` | `400` | `post2.png` | Başarılı |
| TC-08 | Geçerli veriyle tam güncelleme | `PUT /api/tasks/103` | `200` | `put1.png` | Başarılı |
| TC-09 | Hatalı veriyle tam güncelleme | `PUT /api/tasks/103` | `400` | `put2.png` | Başarılı |
| TC-10 | Geçerli kısmi güncelleme | `PATCH /api/tasks/103` | `200` | `patch1.png` | Başarılı |
| TC-11 | Geçersiz enum/null ile kısmi güncelleme | `PATCH /api/tasks/103` | `400` | `patch2.png` | Başarılı |
| TC-12 | Boş gövde `{}` ile kısmi güncelleme | `PATCH /api/tasks/103` | `400` | `patch3.png` | Başarılı |
| TC-13 | Mevcut görevi silme | `DELETE /api/tasks/101` | `200` | `delete.png` | Başarılı |
| TC-14 | Olmayan görevi silme | `DELETE /api/tasks/105` | `404` | `delete2.png` | Başarılı |
| TC-15 | Tanımsız rota erişimi | `GET /api/asdasdasd` | `404` | `unknown_resource.png` | Başarılı |
| TC-16 | Önceliğe göre filtreleme | `GET /api/tasks?priority=high` | `200` | `get5.png` | Başarılı |
| TC-17 | Tarihe göre azalan sıralama | `GET /api/tasks?sort=createdAt&order=desc` | `200` | `get6.png` | Başarılı |
| TC-18 | Sayfalama ve `meta` çıktısı | `GET /api/tasks?page=1&limit=1` | `200` | `get7.png` | Başarılı |
| TC-19 | Büyük/küçük harf duyarsız arama | `GET /api/tasks/search?keyword=task` | `200` | `get8.png` | Başarılı |
| TC-20 | Çalışana göre listeleme | `GET /api/tasks/assignee/1003` | `200` | `get9.png` | Başarılı |
| TC-21 | Tamamlanan görev raporu | `GET /api/reports/completed` | `200` | `extras1.png` | Başarılı |
| TC-22 | Bekleyen görev raporu | `GET /api/reports/pending` | `200` | `extras2.png` | Başarılı |
| TC-23 | Genel sistem özeti raporu | `GET /api/reports/summary` | `200` | `extras3.png` | Başarılı |
| TC-24 | Konsol + `logs/requests.log` doğrulaması | Tüm istekler | — | `logs.png`, `logs1.png` | Başarılı |

---

## 3. Hızlı Entegrasyon Kılavuzu (`fetch` Örneği)

Bir frontend uygulamasından TaskFlow API'ye bağlanmak için örnek JavaScript kullanımı:

```js
// 1) Yüksek öncelikli görevleri çekme
const res = await fetch('http://localhost:3000/api/tasks?priority=high&sort=createdAt&order=desc');
const { data } = await res.json();

// 2) Görev durumunu tamamlandı olarak güncelleme
await fetch('http://localhost:3000/api/tasks/103', {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ status: 'completed' }),
});
```
