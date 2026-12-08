# Assignment Q2 – React Components Practice

A clean, beginner-friendly React application built to demonstrate **reusable functional components**, **props**, **useState**, **dynamic rendering with `map()`**, and **event handling**.

## Project Structure

```text
Assignment Q2/
├── src/
│   ├── components/
│   │   ├── Header.jsx   # Reusable navigation header (props: brandName, subtitle, links)
│   │   ├── Footer.jsx   # Reusable footer (props: copyrightText, note)
│   │   ├── Card.jsx     # Reusable content card (props: title, description, category)
│   │   ├── Button.jsx   # Reusable button with Primary & Secondary variants
│   │   └── Form.jsx     # Controlled form with validation & submission state
│   ├── App.jsx          # Main page combining all 5 components with state
│   ├── App.css          # Component & layout styles
│   ├── index.css        # Global variables & base styles
│   └── main.jsx         # React entry point
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## React Concepts Demonstrated

1. **Props**: Passing brand title/links to `Header`, copyright text to `Footer`, title/category/description to `Card`, and text/variant/handlers to `Button`.
2. **State (`useState`)**: Managing controlled form inputs (`name`, `email`, `message`), tracking button click counts and status messages, toggling UI state, and dynamically updating the card list.
3. **Dynamic Rendering (`map()`)**: Rendering the `Card` list and recent form submissions from state arrays.
4. **Event Handling**: Handling button `onClick` actions and `onSubmit` with `event.preventDefault()` and input validation.

## How to Run Locally

```bash
cd "Assignment Q2"
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```
