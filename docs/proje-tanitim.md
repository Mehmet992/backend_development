# TASKFLOW — Görev ve Proje Yönetim Sistemi API (Proje Tanıtım Dokümanı)

## 1. Projenin Amacı ve Senaryosu

**TASKFLOW**, bir yazılım şirketinin ekip içerisindeki görevleri, projeleri, ekipleri ve çalışanların sorumluluklarını tek bir merkezden takip edebilmesi için **Node.js** ve **Express.js** kullanılarak geliştirilen **RESTful API** tabanlı bir backend sistemidir.

### İş Senaryosu
Bir yazılım geliştirme şirketinde ekipler birden fazla proje üzerinde çalışmakta, çalışanlar ekiplere bağlı olarak projelerde görev almaktadır. Sistem; görevlerin oluşturulmasını, ilgili projelere ve çalışanlara atanmasını, önceliklendirilmesini ve yaşam döngüsü durumlarının (`pending`, `in-progress`, `completed`) izlenmesini sağlamaktadır.

---

## 2. Temel Sistem Özellikleri

Proje, 5 günlük eğitim kapsamındaki zorunlu gereksinimleri eksiksiz karşılayacak bir **çekirdek (Faz 1)** ve üzerine eklenebilecek modüler **genişletme katmanı (Faz 2)** şeklinde planlanmıştır.

### Faz 1 — Zorunlu Çekirdek Kapsam
- **Görev Yönetimi (Tam CRUD):** Görev ekleme, tüm görevleri listeleme, tekil görev detayı görüntüleme, tam/kısmi güncelleme (`PUT` / `PATCH`) ve silme işlemleri.
- **Kalıcı JSON Veri Yönetimi:** Node.js `fs.promises` modülü ile event loop'u bloklamadan `data/tasks.json` dosyası üzerinden kalıcı okuma/yazma.
- **Temel Middleware (HTTP Request Logger):** Sunucuya gelen her isteğin HTTP metodu, endpoint adresi, zaman damgası, durum kodu ve yanıt süresinin (`ms`) konsola ve/veya log dosyasına kayıt altına alınması.
- **Merkezi Hata ve 404 Yönetimi:** Geçersiz parametreler (`400`), bulunamayan kaynaklar/rotalar (`404`) ve beklenmeyen sunucu hataları (`500`) için tutarlı JSON hata yanıtları.
- **Katmanlı Modüler Mimari:** `app.js` / `server.js` ayrımı ve `routes`, `controllers`, `middleware`, `utils` katmanları.

### Faz 2 — İsteğe Bağlı Gelişmiş Özellikler & Genişletmeler
- **Gelişmiş Sorgulama:** Durum (`status`), öncelik (`priority`), proje (`projectId`) ve çalışan (`assigneeId`) bazlı filtreleme; anahtar kelime araması (`search`), sıralama (`sort`) ve sayfalama (`page`, `limit`).
- **Doğrulama (Validation) Middleware:** İstek gövdesindeki alanların kontrol edilip açıklayıcı `400 Bad Request` mesajları döndürülmesi.
- **Raporlama Servisleri:** Tamamlanan/bekleyen görev sayıları ve genel sistem özeti (`/api/reports/...`).
- **Ekip, Proje ve Çalışan Yönetimi + RBAC Yetkilendirme:** `Team`, `Project`, `Employee` uçları ve `ADMIN`, `TEAM_LEAD`, `EMPLOYEE` rolleri için header tabanlı yetki kontrolü (`401` / `403`).

---

## 3. Veri Modeli Tasarımı

Veri tekrarını (update anomaly) önlemek için ilişkisel normalizasyon (**Tek Doğru Kaynak / Single Source of Truth**) ilkesi benimsenmiştir. `1 → Çok` ilişkilerde referans anahtarı (Foreign Key) yalnızca "çok" tarafında tutulur.

```mermaid
erDiagram
    TEAM ||--o{ EMPLOYEE : "has (teamId)"
    TEAM ||--o{ PROJECT : "owns (teamId)"
    PROJECT ||--o{ TASK : "contains (projectId)"
    EMPLOYEE ||--o{ TASK : "assigned (assigneeId)"
    PROJECT }o--o{ EMPLOYEE : "members (memberIds)"
```

### Varlık Şemaları

#### 1. Task (Görev) — *Ana Çekirdek Varlık*
| Alan | Tip | Açıklama / İzinli Değerler |
| :--- | :--- | :--- |
| `id` | `number` | Otomatik üretilen benzersiz görev kimliği |
| `title` | `string` | Görev başlığı (zorunlu) |
| `description` | `string` | Görev açıklaması |
| `status` | `string` | `'pending'` (varsayılan) \| `'in-progress'` \| `'completed'` |
| `priority` | `string` | `'low'` \| `'medium'` (varsayılan) \| `'high'` |
| `assigneeId` | `number` | Görevin atandığı çalışanın ID'si |
| `projectId` | `number \| null` | Görevin ait olduğu projenin ID'si |
| `createdAt` | `string` | ISO 8601 oluşturma zaman damgası |
| `updatedAt` | `string` | ISO 8601 son güncelleme zaman damgası |

#### 2. Project (Proje) — *Faz 2*
- **Alanlar:** `id`, `name`, `description`, `status` (`'planned'` | `'active'` | `'completed'` | `'archived'`), `teamId`, `memberIds` (`number[]`), `createdAt`, `updatedAt`, `finishedAt` (`string | null`)

#### 3. Team (Ekip) — *Faz 2*
- **Alanlar:** `id`, `name`, `leaderId` (`number | null`), `createdAt`, `updatedAt`

#### 4. Employee (Çalışan) — *Faz 2*
- **Alanlar:** `id`, `fullName`, `email` (benzersiz), `role` (`'ADMIN'` | `'TEAM_LEAD'` | `'EMPLOYEE'`), `teamId` (`number | null`), `status` (`'ACTIVE'` | `'BUSY'` | `'ON_VACATION'`), `createdAt`, `updatedAt`

---

## 4. REST API Rota Tasarımı

API, standart REST kurallarına uygun olarak **çoğul kaynak isimleri** ve **düz (flat) hiyerarşi** kullanır. İlişkili filtrelemeler temel olarak **Query String (`req.query`)** ile, okunabilirlik gereken yerlerde ise **en fazla 1 seviyeli alt rotalar** ile sağlanır.

### Standart Yanıt Formatı
- **Başarılı Yanıt:** `{ "success": true, "message": "...", "data": ... }`
- **Hatalı Yanıt:** `{ "success": false, "error": "...", "details": [...] }`

### Faz 1 — Çekirdek Endpoint Listesi

| Metod | Endpoint | Girdi | Durum Kodları | Açıklama |
| :---: | :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | — | `200` | Sunucu sağlık ve çalışma süresi kontrolü |
| `POST` | `/api/tasks` | `req.body` | `201`, `400` | Yeni görev oluşturur |
| `GET` | `/api/tasks` | `req.query` *(opsiyonel)* | `200` | Tüm görevleri listeler (filtreleme/sıralama/sayfalama destekli) |
| `GET` | `/api/tasks/search` | `?keyword=` | `200`, `400` | Başlık ve açıklamada görev arar *(isteğe bağlı)* |
| `GET` | `/api/tasks/assignee/:assigneeId` | `req.params` | `200`, `400` | Belirli çalışana atanmış görevleri listeler *(isteğe bağlı)* |
| `GET` | `/api/tasks/:id` | `req.params` | `200`, `400`, `404` | ID'si verilen görevin detayını getirir |
| `PUT` | `/api/tasks/:id` | `req.params` + `req.body` | `200`, `400`, `404` | Görevi tamamen günceller |
| `PATCH` | `/api/tasks/:id` | `req.params` + `req.body` | `200`, `400`, `404` | Görevin belirli alanlarını kısmen günceller |
| `DELETE` | `/api/tasks/:id` | `req.params` | `200` / `204`, `400`, `404` | Görevi sistemden siler |
| `GET` | `/api/reports/completed` | — | `200` | Tamamlanan görev sayısını döner *(isteğe bağlı)* |
| `GET` | `/api/reports/pending` | — | `200` | Bekleyen görev sayısını döner *(isteğe bağlı)* |
| `GET` | `/api/reports/summary` | — | `200` | Genel sistem özet raporunu döner *(isteğe bağlı)* |

### Faz 2 — Planlanan Genişletme Rotaları
- **Teams:** `GET/POST /api/teams`, `GET/PUT/PATCH/DELETE /api/teams/:id`, `GET /api/teams/:id/employees`, `GET /api/teams/:id/projects`
- **Projects:** `GET/POST /api/projects` (`?teamId=&status=`), `GET/PUT/PATCH/DELETE /api/projects/:id`, `GET /api/projects/:id/tasks`
- **Employees:** `GET/POST /api/employees` (`?teamId=&role=&status=`), `GET/PUT/PATCH/DELETE /api/employees/:id`

---

## 5. Teknoloji ve Mimari Özet

- **Çalışma Ortamı & Framework:** Node.js (v18+), Express.js
- **Veri Katmanı:** JSON dosya tabanlı kalıcı depolama (`fs.promises`)
- **Test Aracı:** Postman (tüm CRUD uçları ve hata senaryoları için)
- **Klasör Mimarisi:** `src/app.js`, `src/server.js`, `src/routes/`, `src/controllers/`, `src/middleware/`, `src/utils/`, `data/`, `docs/`
