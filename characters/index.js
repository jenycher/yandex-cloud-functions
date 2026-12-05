/**
 * ДЗ 3.2 «Yandex Cloud Functions».
 * HTTP-функция с эндпоинтами (по аналогии с REST):
 *   GET /api/characters     — массив всех персонажей
 *   GET /api/character?id=1 — объект персонажа по ID (если нет — 404)
 *
 * Точка входа в редакторе функций: characters.handler
 * (файл characters/index.js, экспорт handler).
 */
const { characters } = require("./characters.json");

function response(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

exports.handler = async function handler(event, context) {
  const method = (event.httpMethod || "GET").toUpperCase();
  if (method !== "GET") {
    return response(405, { message: `Метод ${method} не поддерживается, используйте GET` });
  }

  const queryParams = event.queryParams || {};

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
