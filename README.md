# TabStart 🌿

**A hyper-minimalist, customizable browser start page designed for focus, aesthetics, and speed.**

[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen)](https://tabstart.netlify.app/)
[![GitHub Repo](https://img.shields.io/badge/repo-github-blue)](https://github.com/VortexDevX/custom-homepage)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38B2AC)](https://tailwindcss.com/)

[TabStart](https://tabstart.netlify.app/) transforms your "New Tab" page into a serene, distraction-free environment. No news feeds, no trackers, just your aesthetic and your essential tools.

---

## ✨ Key Features

### 🕊️ Zen Mode

- **Hyper-Minimalist UI**: Only an elegant clock and date (optional) inhabit your screen.
- **Dynamic Backgrounds**: Seamless support for high-resolution images and **Video Loops** (MP4/WebM).
- **Persistent Storage**: Uses **IndexedDB** to store your custom backgrounds locally, ensuring they load instantly even without an internet connection.

### ⌨️ Universal Shortcuts (Key Launcher)

- **Instant Navigation**: Bind any key (e.g., `G` for Google, `N` for Netflix) to a URL for immediate access.
- **Global Listener**: Works instantly from anywhere on the page without needing a search bar.
- **Smart Detection**: Automatically disables shortcuts when you're interacting with input fields.

### 🎨 Premium Customization

- **Layout Engine**: Position the clock exactly where you want it (Corners, Center, or Custom coordinates).
- **Refined Typography**: Premium font choices including **Inter**, **Roboto**, and system-optimized sans-serifs.
- **Modern UI**: A sleek, sidebar-driven settings hub with glassmorphism effects and smooth transitions.

### ⚡ Engineered for Speed

- **Next.js Dynamic Imports**: Heavy settings components are lazy-loaded only when needed.
- **React.memo Optimization**: Visual components are optimized to prevent unnecessary re-renders, keeping video backgrounds buttery smooth.
- **Turbo-Powered**: Built on Next.js 16 with Turbopack for lightning-fast startup and interactions.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router & Turbopack)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Storage**: [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) (via `idb-keyval`) & LocalStorage
- **Icons**: [Lucide React](https://lucide.dev/)

---

## 🚀 Getting Started

### Prerequisites

- Node.js (Latest LTS)
- npm or pnpm

### Installation

1. **Clone the Project**

   ```bash
   git clone https://github.com/VortexDevX/custom-homepage.git
   cd custom-homepage
   ```

2. **Install Dependencies**

   ```bash
   npm install
   ```

3. **Launch Locally**
   ```bash
   npm run dev
   ```

Visit `http://localhost:3000` and start customizing.

---

## 📖 Usage Tip

- **Open Settings**: Hover your mouse over the **bottom-right corner** of the page to reveal the settings gear.
- **Pro Move**: Set your most-used sites as keyboard shortcuts to navigate faster than ever.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

Built with ❤️ by [VortexDevX](https://github.com/VortexDevX)
