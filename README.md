# TASKFLOW — Görev ve Proje Yönetim Sistemi REST API

**Node.js** ve **Express.js (v5)** kullanılarak geliştirilen, ekip içi görev takibi, önceliklendirme, filtreleme, doğrulama, raporlama ve çift çıktılı (konsol + dosya) istek loglama özelliklerine sahip RESTful Backend API projesidir.

---

## Projenin Kapsamı ve Özellikler

- **Tam Görev CRUD Operasyonları:** Görev oluşturma (`POST`), listeleme (`GET`), detay görüntüleme (`GET /:id`), tam güncelleme (`PUT`), kısmi güncelleme (`PATCH`) ve silme (`DELETE`).
- **Modüler Katmanlı Mimari:** `server.js` / `app.js` ayrımı, `routes`, `controllers`, `middleware`, `utils` ve `constants` katmanları.
- **Asenkron Kalıcı Veri Yönetimi:** `fs.promises` ile event loop'u bloklamadan `data/tasks.json` üzerinde kalıcı okuma/yazma (`ENOENT` ve `SyntaxError` korumalı).
- **Çift Çıktılı HTTP Request Logger Middleware:** Her isteğin ISO zaman damgası, HTTP metodu, endpoint adresi, durum kodu ve yanıt süresini (`ms`) hem **konsola** hem **`logs/requests.log`** dosyasına asenkron olarak kaydeder.
- **Merkezi 404 ve Global Hata Yönetimi:** Tanımsız rotalar (`404`), bozuk JSON gövdeleri (`400`) ve beklenmeyen sunucu hataları (`500`) için tutarlı JSON hata yanıtları.
- **Gelişmiş Sorgulama:** `status`, `priority`, `assigneeId`, `projectId` filtreleme; `createdAt`, `updatedAt`, `priority` sıralama (`asc`/`desc`); sayfalama (`page`, `limit` + `meta`); anahtar kelime arama (`/search?keyword=...`) ve çalışan bazlı listeleme (`/assignee/:assigneeId`).
- **Doğrulama (Validation) Middleware:** `POST`/`PUT` (`validateTask`) ve `PATCH` (`validateTaskPatch`) için ayrı doğrulayıcılar; tüm alan hatalarını tek `400 Bad Request` yanıtında `details` dizisiyle raporlar.
- **Raporlama Servisleri:** Tamamlanan görev raporu, bekleyen görev raporu ve durum/öncelik/çalışan kırılımlı genel sistem özeti (`/api/reports/...`).
- **Etkileşimli Swagger UI (OpenAPI 3.0):** `docs/openapi.yaml` şeması üzerinden `http://localhost:3000/api-docs` adresinde tüm endpointleri tarayıcıdan inceleme ve canlı test (*Try it out*) imkanı.
- **Sağlık Kontrolü (Health Check):** `GET /api/health` ile sunucu durumu ve çalışma süresi (`uptime`).

---

## Proje Klasör Yapısı

```text
backend_development/
├── src/
│   ├── server.js                     # Giriş noktası (.env yükler ve portu dinler)
│   ├── app.js                        # Express uygulaması, middleware ve router bağlantıları
│   ├── constants/
│   │   └── enums.js                  # İzinli status ve priority sabitleri
│   ├── routes/
│   │   ├── taskRoutes.js             # /api/tasks yönlendirmeleri
│   │   └── reportRoutes.js           # /api/reports yönlendirmeleri
│   ├── controllers/
│   │   ├── taskController.js         # Görev CRUD, filtreleme, sıralama, sayfalama, arama
│   │   └── reportController.js       # İstatistiksel raporlama mantığı
│   ├── middleware/
│   │   ├── logger.js                 # Konsol + dosya (logs/requests.log) istek loglayıcı
│   │   ├── validateTasks.js          # POST/PUT ve PATCH girdi doğrulama middleware'leri
│   │   └── errorHandler.js           # 404 ve 4 parametreli global hata yakalayıcı
│   └── utils/
│       └── fileStorage.js            # data/tasks.json asenkron okuma/yazma yardımcıları
├── data/
│   └── tasks.json                    # Kalıcı JSON görev verisi
├── docs/
│   ├── openapi.yaml                  # OpenAPI 3.0 (YAML) API şeması (Swagger UI kaynağı)
│   ├── proje-tanitim.md              # Proje Tanıtım Dokümanı (1-2 sayfa)
│   ├── api-docs.md                   # Detaylı API Dokümantasyonu & Test Senaryoları
│   └── screenshots/                  # Swagger, Postman ve Logger test ekran görüntüleri
├── .env.example                      # Ortam değişkeni şablonu
├── .gitignore                        # node_modules/, .env ve logs/ dışlamaları
├── package.json
└── README.md
```

---

## Kurulum ve Yerelde Çalıştırma

### Önkoşullar
- **Node.js** `v18+` (önerilen `v20+` / `v24`, `node --watch` desteği için)
- **npm** (Node.js ile birlikte gelir)

### Adım Adım Kurulum

1. **Repoyu klonlayın ve proje klasörüne girin:**
   ```bash
   git clone https://github.com/Mehmet992/backend_development.git
   cd backend_development
   ```

2. **Bağımlılıkları kurun:**
   ```bash
   npm install
   ```

3. **Ortam değişkeni dosyasını (`.env`) oluşturun:**
   ```bash
   cp .env.example .env
   ```
   *(Varsayılan olarak `PORT=3000` tanımlıdır; dilerseniz `.env` içinden değiştirebilirsiniz.)*

4. **Sunucuyu başlatın:**
   - **Geliştirme modu (dosya değiştiğinde otomatik yeniden başlatır):**
     ```bash
     npm run dev
     ```
   - **Normal çalıştırma:**
     ```bash
     npm start
     ```

5. **Sunucunun çalıştığını ve Swagger arayüzünü doğrulayın:**
   ```bash
   curl http://localhost:3000/api/health
   ```
   - Etkileşimli API dokümantasyonu ve tarayıcıdan canlı test için: **`http://localhost:3000/api-docs`** *(kök adres `http://localhost:3000/` da otomatik buraya yönlendirir)*
   - Tüm istekler hem terminale hem `logs/requests.log` dosyasına kaydedilir.

---

## API Uç Noktaları Özeti

Detaylı request/response JSON örnekleri ve yazılı test senaryoları için [API Dokümantasyonu (docs/api-docs.md)](docs/api-docs.md) ve [Proje Tanıtım Dokümanı (docs/proje-tanitim.md)](docs/proje-tanitim.md) dosyalarına bakabilirsiniz.

| Metod | Endpoint | Açıklama | Başarı Kodu |
| :---: | :--- | :--- | :---: |
| `GET` | `/api/health` | Sunucu sağlık ve uptime kontrolü | `200` |
| `GET` | `/api/tasks` | Görevleri listeler (`?status`, `?priority`, `?assigneeId`, `?projectId`, `?sort`, `?order`, `?page`, `?limit`) | `200` |
| `GET` | `/api/tasks/search?keyword=...` | Başlık ve açıklamada büyük/küçük harf duyarsız arama | `200` |
| `GET` | `/api/tasks/assignee/:assigneeId` | Belirli çalışana atanmış görevleri listeler | `200` |
| `GET` | `/api/tasks/:id` | ID'si verilen tekil görevi getirir | `200` |
| `POST` | `/api/tasks` | Yeni görev oluşturur (`validateTask` ile doğrulanır) | `201` |
| `PUT` | `/api/tasks/:id` | Görevi tamamen günceller (`validateTask` ile doğrulanır) | `200` |
| `PATCH` | `/api/tasks/:id` | Görevin seçilen alanlarını kısmen günceller (`validateTaskPatch`) | `200` |
| `DELETE` | `/api/tasks/:id` | Görevi siler ve silinen kaydı döndürür | `200` |
| `GET` | `/api/reports/completed` | Tamamlanan görev sayısı ve tamamlanma oranı | `200` |
| `GET` | `/api/reports/pending` | Bekleyen görev sayısı | `200` |
| `GET` | `/api/reports/summary` | Durum, öncelik ve çalışana göre genel özet raporu | `200` |

### Hızlı `curl` Örnekleri

```bash
# Tüm görevleri listele (filtre + sıralama + sayfalama)
curl "http://localhost:3000/api/tasks?status=pending&sort=createdAt&order=desc&page=1&limit=5"

# Yeni görev oluştur
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Setup CI Pipeline","description":"Add automated lint and test workflow","priority":"high","assigneeId":1002,"projectId":10}'

# Genel sistem özet raporu
curl http://localhost:3000/api/reports/summary
```

---

## Etkileşimli API Dokümantasyonu (Swagger UI — OpenAPI 3.0)

Sunucu çalışırken **`http://localhost:3000/api-docs`** adresinden tüm uç noktaları, parametreleri ve şemaları görüntüleyip doğrudan tarayıcı üzerinden test edebilirsiniz:

![Swagger UI Overview](docs/screenshots/swagger.png)

---

## Postman ve Logger Test Ekran Görüntüleri

### Temel CRUD İşlemleri

| İşlem | Ekran Görüntüsü |
| :--- | :--- |
| **Görev Listeleme (`GET /api/tasks` — `200 OK`)** | ![GET All Tasks](docs/screenshots/get1.png) |
| **Görev Detayı (`GET /api/tasks/102` — `200 OK`)** | ![GET Task By ID](docs/screenshots/get2.png) |
| **Görev Ekleme (`POST /api/tasks` — `201 Created`)** | ![POST Create Task](docs/screenshots/post1.png) |
| **Görev Tam Güncelleme (`PUT /api/tasks/103` — `200 OK`)** | ![PUT Update Task](docs/screenshots/put1.png) |
| **Görev Kısmi Güncelleme (`PATCH /api/tasks/103` — `200 OK`)** | ![PATCH Task](docs/screenshots/patch1.png) |
| **Görev Silme (`DELETE /api/tasks/101` — `200 OK`)** | ![DELETE Task](docs/screenshots/delete.png) |

### Logger Middleware Kanıtı (Konsol & `logs/requests.log`)

![Logger Terminal Output](docs/screenshots/logs.png)
![Dual Output Logger File and Terminal](docs/screenshots/logs1.png)

<details>
<summary><strong>Gelişmiş Sorgulama, Raporlama ve Negatif Hata Testleri (17 Ek Ekran Görüntüsü)</strong></summary>

#### Doğrulama (`400`) ve Bulunamadı (`404`) Testleri
- `GET /api/tasks/103` (`404 Not Found`): ![GET 404](docs/screenshots/get3.png)
- `GET /api/tasks/:103` (`400 Bad Request`): ![GET 400](docs/screenshots/get4.png)
- `POST /api/tasks` Validation Hatası (`400`): ![POST Validation 400](docs/screenshots/post2.png)
- `PUT /api/tasks/103` Validation Hatası (`400`): ![PUT Validation 400](docs/screenshots/put2.png)
- `PATCH /api/tasks/103` Validation Hatası (`400`): ![PATCH Validation 400](docs/screenshots/patch2.png)
- `PATCH /api/tasks/103` Boş Gövde `{}` (`400`): ![PATCH Empty Body 400](docs/screenshots/patch3.png)
- `DELETE /api/tasks/105` (`404 Not Found`): ![DELETE 404](docs/screenshots/delete2.png)
- `GET /api/health` (`200 OK`): ![Health Check](docs/screenshots/health.png)
- Tanımsız Rota (`404 Not Found` — `notFoundHandler`): ![Unknown Route 404](docs/screenshots/unknown_resource.png)

#### Gelişmiş Sorgulama (Filtreleme, Sıralama, Sayfalama, Arama, Çalışan)
- Önceliğe Göre Filtreleme (`?priority=high`): ![Filter Priority](docs/screenshots/get5.png)
- Tarihe Göre Azalan Sıralama (`?sort=createdAt&order=desc`): ![Sort CreatedAt](docs/screenshots/get6.png)
- Sayfalama (`?page=1&limit=1` + `meta`): ![Pagination](docs/screenshots/get7.png)
- Anahtar Kelime Arama (`/search?keyword=task`): ![Search](docs/screenshots/get8.png)
- Çalışan Bazlı Listeleme (`/assignee/1003`): ![By Assignee](docs/screenshots/get9.png)

#### Raporlama Servisleri (`/api/reports/...`)
- Tamamlanan Görev Raporu (`GET /api/reports/completed`): ![Completed Report](docs/screenshots/extras1.png)
- Bekleyen Görev Raporu (`GET /api/reports/pending`): ![Pending Report](docs/screenshots/extras2.png)
- Genel Sistem Özeti (`GET /api/reports/summary`): ![Summary Report](docs/screenshots/extras3.png)

</details>

---

## İlgili Dokümanlar
- [OpenAPI 3.0 Şeması (YAML)](docs/openapi.yaml)
- [Proje Tanıtım Dokümanı](docs/proje-tanitim.md)
- [Detaylı API Dokümantasyonu ve Test Senaryoları](docs/api-docs.md)
