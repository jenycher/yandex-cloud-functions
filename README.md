# ДЗ 3.2 «Yandex Cloud Functions»

Реализация REST-логики для персонажей через серверless-функцию Yandex Cloud Functions.

## Логика (задание 2)

| Метод | URL (в рамках функции) | Действие |
|---|---|---|
| GET | `/api/characters` | получить массив всех персонажей |
| GET | `/api/character?id=1` | получить персонажа по ID; если записи нет — **404** |

Одна функция обрабатывает оба формата запроса:
- запрос с параметром `id` → объект персонажа (или 404 «не найдено»);
- запрос без параметра `id` → массив всех персонажей.

Код функции: `characters/index.js` (точка входа `handler`, файл-функция `characters`),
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

## Публикация функции

1. Консоль Yandex Cloud (`homework`) → сервис **Cloud Functions** → «Создать функцию»:
   - имя `characters`, Runtime: **Node.js 16/18**, тип: HTTP-вызываемая.
2. В редакторе функций создать папку `characters`, в ней файл `index.js` (из репозитория)
   и файл `characters.json`; **точка входа**: `characters.handler`.
3. Сохранить → создать **HTTP-триггер** к функции:
   получится URL вида `https://functions.yandexcloud.net/<id>`.
4. Проверка запросов:
   - все персонажи: `https://functions.yandexcloud.net/<id>`
   - один персонаж: `https://functions.yandexcloud.net/<id>?id=1`
   - несуществующий: `https://functions.yandexcloud.net/<id>?id=999` → 404

## Публичный URL функции

Размещённый в облаке URL функции и примеры ответов — в комментарии к сдаче.

## Задание 3 (необязательное) — не выполнялось
Managed Service for MongoDB / PostgreSQL в задании помечено как необязательное.

## Проверка кода локально

```bash
node -e "
const { handler } = require('./characters');
(async () => {
  const list = await handler({ httpMethod: 'GET' }, {});
  console.log(list.statusCode, JSON.parse(list.body).length);
  const one = await handler({ httpMethod: 'GET', queryParams: { id: '1' } }, {});
  console.log(one.statusCode, JSON.parse(one.body).name);
  const miss = await handler({ httpMethod: 'GET', queryParams: { id: '999' } }, {});
  console.log(miss.statusCode);
})();
"
```
Ожидаемо: `200 4`, `200 Человек-паук`, `404`.
