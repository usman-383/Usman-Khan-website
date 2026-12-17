# Usman-khan — Personal Portfolio & Academic Workspace

**Usman-khan** is a personal software developer portfolio and browser-based academic workspace for **Usman Khan** (BS Software Engineering, Institute of Management Sciences (IMSciences), Peshawar).

## Overview

The application combines two experiences under a single Warm Minimalism design system:

1. **Public Portfolio** (`/`, `/about`, `/projects`, `/education`, `/contact`):
   - Personal introduction, technical skills, education details, contact interface, and five Flutter project showcases (`Hello UI App`, `Calculator App`, `To-Do Application`, `Profile Application`, `GoMoon App`).
2. **Academic Workspace** (`/login`, `/workspace/*`):
   - Local workspace for organizing university subjects, course outline PDFs, academic PDF library documents, lecture notes, assignments, learning resources, and workspace preferences.

## Technology Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Lucide React
- **Client Storage:** `localStorage` (structured records), `IndexedDB` (PDFs and binary files), `sessionStorage` (convenience session state)
- **Backups:** JSON export/import + ZIP archive export/restore (`jszip`)
- **Hosting:** GitHub + Vercel (`vercel.json` SPA fallback)

## Folder Structure

```text
Usman khan-website/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   ├── portfolio/
│   │   ├── ui/
│   │   └── workspace/
│   ├── contexts/
│   ├── data/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   │   ├── auth/
│   │   ├── portfolio/
│   │   └── workspace/
│   ├── services/
│   │   ├── authService.ts
│   │   ├── backupService.ts
│   │   ├── indexedDBService.ts
│   │   └── localStorageService.ts
│   ├── types/
│   └── utils/
├── .gitignore
├── index.html
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

## Installation & Local Development

```bash
cd "Usman khan-website"
npm install
npm run dev
```

Additional scripts:

```bash
# TypeScript type check
npm run typecheck

# Production build
npm run build

# Preview production build locally
npm run preview
```

## Storage & Authentication Limitations

- **Browser-Only Persistence:** All workspace data lives in your browser's `localStorage` (subjects, assignments, notes, resources, preferences) and `IndexedDB` (course outline PDFs and library documents). Clearing site data or switching browsers/devices will not carry over local records.
- **No Backend / No Secure Auth:** `/login` uses `sessionStorage` as a local convenience gate only. It does **not** provide server-side authentication or real private access control. Do not store sensitive or confidential information in the workspace.
- **Contact Form:** `/contact` provides a local/demo validation interface and does not transmit emails externally without a configured delivery backend.

## Backup and Restore

From **Workspace Settings** (`/workspace/settings`), you can back up and restore your data independently:

1. **Academic Records (JSON):** Export subjects, assignments, notes, resources, and preferences as a versioned `.json` file, or import a JSON backup (with preview and overwrite confirmation).
2. **Uploaded Files (ZIP):** Export all IndexedDB PDFs and binary documents as a `.zip` archive containing `manifest.json`, or restore files from a previously exported ZIP archive.

## Deployment (Vercel)

1. Push `Usman khan-website` to a GitHub repository.
2. Import the repository in Vercel:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. [vercel.json](vercel.json) is preconfigured with SPA rewrites so React Router routes work on direct navigation and page refresh. No backend environment variables are required.
