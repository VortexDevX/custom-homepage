# Zen Start Page 🌿

A hyper-minimalist, customizable start page for your browser. Designed for focus, aesthetics, and speed.

![Zen Mode Preview](/public/preview.png)

## Features

### ✨ Zen Mode (Hyper-Minimalist)

- **Zero Clutter**: By default, only a beautiful clock and your background are visible.
- **Dynamic Backgrounds**: Support for **Video Loops** (MP4/WebM) and **High-Res Images**.
- **Instant Persistence**: Uploads are saved locally (IndexedDB) and load instantly on refresh.

### ⌨️ Universal Shortcuts (Key Launcher)

- **Press & Go**: Bind any single key (e.g., `Y`) to a URL (e.g., `youtube.com`).
- **Global Listener**: Works anywhere on the page (except when typing in inputs).
- **Management**: Add, Edit, Delete shortcuts via the Settings UI.

### 🎨 Premium Customization

- **Layout Engine**: Position the clock anywhere (Corners, Center, Custom).
- **Typography**: Choose from **Inter**, **Roboto**, or System Sans.
- **Glassmorphism**: Beautiful, blurred UI elements.
- **Date Toggle**: Show/Hide the date display.

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4
- **Animations**: Framer Motion
- **Storage**: IndexedDB (idb-keyval) + LocalStorage

## Getting Started

1.  **Clone the repository**

    ```bash
    git clone https://github.com/VortexDevX/custom-homepage.git
    cd custom-homepage
    ```

2.  **Install dependencies**

    ```bash
    npm install
    ```

3.  **Run the development server**

    ```bash
    npm run dev
    ```

4.  **Open in Browser**
    Navigate to `http://localhost:3000`

## Usage Guide

- **Open Settings**: Hover over the bottom-right corner to reveal the Settings Gear.
- **Set Wallpaper**: Go to **Visuals** -> Upload File or Paste URL.
- **Add Shortcut**: Go to **Shortcuts** -> Add New -> Press Key -> Enter URL.

## License

MIT
