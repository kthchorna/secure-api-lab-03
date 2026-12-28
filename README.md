# Secure API Lab

Навчальний REST API на Node.js та Express для роботи з документами й переліком співробітників. Документи доступні після аутентифікації, а список співробітників — лише адміністратору. Дані зберігаються в пам’яті й відновлюються після перезапуску.

## Запуск

Потрібен Node.js 22 або новіший.

```sh
npm install
npm start
```

Сервер доступний за адресою http://localhost:3000. Для іншого порту задайте змінну `PORT`.

Залиште сервер запущеним. В іншому терміналі виконайте:

```sh
npm test
```

Для сервера на іншому порту задайте клієнту `BASE_URL`.

## Доступ до API

Передавайте заголовки `X-Login` та `X-Password`. Навчальні облікові записи — `user1` (роль `user`) і `admin1` (роль `admin`). Для обох використовується пароль `password123`.

| Метод і URL | Опис | Заголовки | Тіло запиту | Статуси |
| --- | --- | --- | --- | --- |
| `GET /` | Перевірка доступності | Без аутентифікації | — | `200` сервер працює |
| `GET /documents` | Список документів | `X-Login`, `X-Password` | — | `200` список, `401` помилка входу |
| `POST /documents` | Створення документа | `X-Login`, `X-Password`, `Content-Type: application/json` | `{"title":"Test Doc","content":"Sample content"}` | `201` створено, `400` невалідні дані, `401` помилка входу |
| `DELETE /documents/:id` | Видалення документа | `X-Login`, `X-Password` | — | `204` видалено, `401` помилка входу, `404` документ відсутній |
| `GET /employees` | Список співробітників | `X-Login`, `X-Password` адміністратора | — | `200` список, `401` помилка входу, `403` потрібна роль адміністратора |

Невідомий маршрут повертає `404 Not Found`. Кожен запит записується в консоль із часом, методом і URL.

## Демонстрація в Postman

Імпортуйте [колекцію Postman](docs/secure-api-lab.postman_collection.json) і надішліть запити по черзі. Перед повторним запуском колекції перезапустіть сервер, щоб відновити документ з ID 1.

### 401 Unauthorized — документи без аутентифікації

![Postman — GET /documents без заголовків входу, 401 Unauthorized](docs/screenshots/Screenshot_85.png)

### 200 OK — документи після входу

![Postman — GET /documents під user1, 200 OK](docs/screenshots/Screenshot_86.png)

### 201 Created — створення документа

![Postman — POST /documents, 201 Created, у відповіді є ID документа](docs/screenshots/Screenshot_88.png)

### 400 Bad Request — немає поля title

![Postman — POST /documents без title, 400 Bad Request](docs/screenshots/Screenshot_89.png)

### 204 No Content — видалення документа

![Postman — DELETE /documents/1, 204 No Content, порожнє тіло відповіді](docs/screenshots/Screenshot_90.png)

### 404 Not Found — невідомий маршрут

![Postman — GET /non-existent, 404 Not Found](docs/screenshots/Screenshot_91.png)

Для перевірки ролей використайте запити **Employees as user** (`403 Forbidden`) та **Employees as admin** (`200 OK`) з колекції. Ці сценарії також перевіряє `npm test`.

## Знімки проміжних етапів

<details>
<summary>Початковий сервер Express</summary>

![Маршрут GET / у WebStorm](docs/screenshots/Screenshot_79.png)

![Запуск сервера в WebStorm](docs/screenshots/Screenshot_80.png)

![Початкова відповідь GET / у браузері](docs/screenshots/Screenshot_81.png)

</details>

<details>
<summary>Маршрути до додавання аутентифікації</summary>

![Postman — початковий GET /documents, 200 OK](docs/screenshots/Screenshot_82.png)

![Postman — початковий GET /employees, 200 OK](docs/screenshots/Screenshot_83.png)

![Postman — створення документа з JSON-тілом, 201 Created](docs/screenshots/Screenshot_84.png)

</details>

<details>
<summary>Логування запитів</summary>

![WebStorm — час, метод і URL запиту в журналі сервера](docs/screenshots/Screenshot_87.png)

</details>
