# ДЗ 3.2 «Yandex Cloud Functions»

Реализация REST-логики для персонажей через serverless-функцию Yandex Cloud Functions.

## Логика (задание 2)

| Метод | URL (в рамках функции) | Действие |
|---|---|---|
| GET | `/api/characters` | получить массив всех персонажей |
| GET | `/api/character?id=1` | получить персонажа по ID; если записи нет — **404** |

Функция обрабатывает оба формата запроса:
- запрос с параметром `id` → объект персонажа (или 404 «Персонаж не найдено»);
- запрос без параметра `id` → массив всех персонажей.

Код функции: `characters/index.js` (в ZIP-архиве — файл `index.js` в корне версии),
данные персонажей — `characters/characters.json`:

```json
{
    "id": 1,
    "name": "Имя персонажа",
    "description": "описание...",
    "modified": "2020-07-21",
    "thumbnail": "https://...",
    "comics": [{ "id": 1, "name": "..." }]
}
```

Функция универсальна к формату события: параметры читаются и как `queryParams`,
и как `queryStringParameters` / `multiValueQueryParams` (разные события HTTP-триггера
и прямой ссылки на вызов функции в Yandex Cloud).

## Публикация функции

1. Консоль Yandex Cloud → каталог `homework` → сервис **Cloud Functions** →
   «Создать функцию» (`characters`, описание/метки — по желанию).
2. В редакторе: **источник кода — ZIP-архив** (в репозитории подготовлен
   `function-root.zip` с файлами `index.js` и `characters.json` в корне),
   среда выполнения **Node.js 22**, точка входа **`index.handler`**,
   таймаут 3 с / память 128 МБ (по умолчанию).
3. Создать версию → вкладка «Тестирование» (GET) → «Запустить тест» → 200 и JSON.
4. Вкладка «Обзор» → «Доступ» → **публичная функция**.
5. Ссылка для вызова (direct link) — на той же вкладке «Обзор».

## Публичный URL функции

`https://functions.yandexcloud.net/d4e3o0jheleouous21jo`

Примеры запросов:
- все персонажи: `https://functions.yandexcloud.net/d4e3o0jheleouous21jo` (200, 4 персонажа)
- один персонаж: `https://functions.yandexcloud.net/d4e3o0jheleouous21jo?id=1` (200)
- несуществующий: `https://functions.yandexcloud.net/d4e3o0jheleouous21jo?id=999` (404)
- не число: `https://functions.yandexcloud.net/d4e3o0jheleouous21jo?id=abc` (400)
- метод не GET: POST → (405)

## Задание 3 (необязательное) — не выполнялось
Managed Service for MongoDB / PostgreSQL в задании помечено как необязательное.

## Проверка кода локально

```bash
node -e "
const { handler } = require('./characters');
(async () => {
  const list = await handler({ httpMethod: 'GET' }, {});
  console.log(list.statusCode, JSON.parse(list.body).length);
  const one = await handler({ httpMethod: 'GET', queryStringParameters: { id: '1' } }, {});
  console.log(one.statusCode, JSON.parse(one.body).name);
  const miss = await handler({ httpMethod: 'GET', queryStringParameters: { id: '999' } }, {});
  console.log(miss.statusCode);
})();
"
```
Ожидаемо: `200 4`, `200 Человек-паук`, `404`.
