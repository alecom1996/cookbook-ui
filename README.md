# По вкусу — лабораторная работа № 4

## Сервер

Локальный образ называется `cookbook-api:local`. Для сборки выполните в папке курсовой:

```sh
docker build -t cookbook-api:local .
docker run --rm -p 127.0.0.1:3000:3000 -v cookbook-data:/data cookbook-api:local
```

Готовый образ из GitHub Container Registry запускается без локальной сборки.

```sh
docker run --rm -p 127.0.0.1:3000:3000 -v cookbook-data:/data ghcr.io/alecom1996/cookbook-api:latest
```

## Интерфейс

Понадобится Node.js 24. Внешних зависимостей нет. В папке ЛР выполните:

```sh
npm test
npm run check
npm run build
npm start
```

Без npm доступны эквиваленты `node --test`, `node --run check`, `node build.js`, `node serve.js`. Сборка копирует статические файлы в dist. Локальный сервер сам выполняет сборку при старте.

Откройте http://127.0.0.1:5173 и укажите http://localhost:3000. После подключения адрес сохраняется в localStorage. Для смены нажмите на адрес в шапке. Кнопки «−» и «+» пересчитывают ингредиенты на сервере. Редактор всегда открывает исходные количества.

## Ссылки

- [Кулинарная книга](https://alecom1996.github.io/cookbook-ui/)
- [Документация API](https://alecom1996.github.io/cookbook-api/)
- [Сервер](https://github.com/alecom1996/cookbook-api) и [интерфейс](https://github.com/alecom1996/cookbook-ui)
- Образ сервера — ghcr.io/alecom1996/cookbook-api:latest
