# NoteHub

Застосунок для особистих нотаток. Дає змогу створювати й видаляти нотатки, шукати за заголовком або вмістом і переглядати по 12 нотаток на сторінці.

## Локальний запуск

```sh
npm ci
npm run dev
```

Отримайте власний токен у [документації NoteHub API](https://notehub-public.goit.study/api/docs/) і введіть його на сторінці NoteHub. Для автоматичного підключення під час локальної розробки скопіюйте `.env.example` у `.env.development.local` і задайте `VITE_NOTEHUB_TOKEN`. На публічному сайті форма підключає особисту колекцію, а введений токен діє до відключення або перезавантаження сторінки.

## Стек

React, TypeScript, Vite, TanStack Query, Axios, Formik, Yup, React Paginate і use-debounce. Для стилів використано CSS Modules із [репозиторію GoIT](https://github.com/goitacademy/react-notehub-styles/tree/8ee4340/styles) і modern-normalize.

## Перевірки

```sh
npm run lint
npm run format:check
npm run build
```
