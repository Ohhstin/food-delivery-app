# Food delivery app

Pick a plate, add sides, drinks and sauces, and watch it get boxed up and dropped in the bag.
React and Vite, no backend. The bag and saved dishes are kept in the browser.

    npm install
    npm run dev      # local
    npm run build    # output in dist/

- `src/menu.js`: brand name, address, dishes, prices
- `src/layout.js`: where the plate, panel and box sit at each screen size
- `src/App.jsx`: ordering flow and motion
- `src/img`: food photos (Pexels licence), with small copies for cards and tiles

There is no checkout yet: the flow ends at the bag.
