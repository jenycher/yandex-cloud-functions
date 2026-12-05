/**
 * ДЗ 3.2 «Yandex Cloud Functions».
 * HTTP-функция с эндпоинтами (по аналогии с REST):
 *   GET /api/characters     — массив всех персонажей
 *   GET /api/character?id=1 — объект персонажа по ID (если нет — 404)
 *
 * Точка входа: index.handler (файл index.js в корне версии функции).
 */
const { characters } = require("./characters.json");

function response(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

/** Параметры запроса в разных форматах события Яндекса. */
function getQuery(event) {
  const sources = [
    event.queryParams,
    event.queryStringParameters,
    event.multiValueQueryParams,
    event.multiValueQueryStringParameters,
  ];
  for (const src of sources) {
    if (src && typeof src === "object") {
      // multiValue-форматы отдают массивы значений — берём первое
      return Object.fromEntries(
        Object.entries(src).map(([key, value]) => [
          key,
          Array.isArray(value) ? value[0] : value,
        ]),
      );
    }
  }
  // Параметры можно извлечь и из полной ссылки, если она есть в событии
  const url = event.url || event.path || "";
  const match = /(\?|&)([\w-]+)=([^&]*)/.exec(url);
  return match ? { [match[2]]: match[3] } : {};
}

exports.handler = async function handler(event, context) {
  const method = (event.httpMethod || "GET").toUpperCase();
  if (method !== "GET") {
    return response(405, { message: `Метод ${method} не поддерживается, используйте GET` });
  }

  const queryParams = getQuery(event);

  // GET /api/character?id=1
  if (queryParams.id !== undefined && queryParams.id !== "") {
    const id = Number(queryParams.id);

    if (Number.isNaN(id)) {
      return response(400, { message: "Параметр id должен быть числом" });
    }

    const character = characters.find((item) => item.id === id);
    if (!character) {
      return response(404, { message: "Персонаж не найдено" });
    }
    return response(200, character);
  }

  // GET /api/characters
  return response(200, characters);
};
