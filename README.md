# MECCG Card Manager

A Card Manager for 1995 - Middle-Earth Collectible Card Game

## Install

Download the latest release version (https://github.com/BobbyJWatson/MECCG-Card-Manager/releases/tag/v1.0.0).

Unzip and Run `MECCG Card Manager 1.0.0.exe` (portable version).

Your collection data is automatically saved (with each click) to a file called `collection.json`, located in your Windows user folder:
`%APPDATA%\meccg-card-manager\collection.json`

Your chosen language is stored in the same way, in `%APPDATA%\meccg-card-manager\settings.json`..

## Use

- The application opens in full screen. Press **F11** if you want to switch back to windowed mode.

- A **home screen** offers three buttons:
  **Collection** (tabs by extension),
  **Summary Global** (overall statistics),
  **Settings** (infos & language).

- The **← Home** button in the top left corner of each screen returns you to this home screen (the **Esc** key does the same).

## Settings

- the **Export XLS** / **Export JSON** / **Import JSON** buttons allow you to save or restore your collection elsewhere (USB drive, cloud, etc.) — useful for never losing your progress.

- The **Reset Collection** button opens a screen where you can reset the cards you own from a specific series (**Reset** button on each row) or the entire collection at once (**Reset all series**); each reset requires confirmation, as the action is irreversible.

- Click on a **card name** in the table to open its detailed information: full text, artist, names in 7 languages , card image, and clicking on the image to enlarge it.

- The **Languages** section in Settings allows you to switch the entire application interface (menus, buttons, headings, messages) and the **card names** to English, French, German, Italian, Spanish, Dutch, Finnish, or Japanese.

## Image folder

The application displays the map visuals from the folder `images/en-remaster/`:

```
MECCG Card Manager\        (this app')
├── images\
│   └── en-remaster\
│       ├── tw\ ...
│       ├── td\ ...
│       └── ...
├── main.js
├── data\ ...
└── ...
```

## Modify the code / rebuild the application

This folder contains the complete source code. To modify it:

1. Install [Node.js](https://nodejs.org/) (version 18 or later).

2. Open a terminal in this folder, then:
   
   ```
   npm install
   npm start
   ```
   
   This launches the application in development mode (you can edit `index.html`, `style.css`, `renderer.js`, `main.js`, then run `npm start` again to see the changes).

3. To rebuild a distributable `.exe` after modification:
   
   ```
   npm run dist
   ```

## Project structure

```
main.js → Electron main process (window, file saving + settings, Excel/JSON export, image service)
preload.js → Secure bridge between the interface and main.js
index.html → Interface structure (+ card information, + image viewer, + reset, + languages)
style.css → Visual theme (dark/gold)
renderer.js → The entire application logic (filters, counters, summary, export, card details, reset, language)
i18n.js → Interface translation dictionary (8 languages) and application functions
data/cards-database.json → Base of 1679 cards (fixed) + names in 8 languages + full text + image reference
data/initial-collection.json → Initial collection 
images/en-remaster/ → Map visuals (one folder per extension)
assets/icon.ico, icon.png → Application icon
assets/background.jpg → Background image (displayed at 80% opacity behind the entire app)
```

## Technical notes

- Distinction between cards BB = Black Border and BL = Blue Border.

- The application does not require an internet connection to function: everything is local.

- Fixed database: 8 expansions, 1679 cards.

- Card images from the `councilofelrond.org` database (https://github.com/council-of-rivendell/meccg-remaster). Thanks.

- Card info database from `jimmontanus's` work (https://boardgamegeek.com/filepage/53654/meccg-card-list). Thanks.

Developed by: ``Fred Fruish``
