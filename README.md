# 🏥 MediFlow — Clinical Management Portal (Frontend)

MediFlow is a sophisticated, real-time clinical management interface designed to streamline patient flow, optimize doctor workflows, and enhance the overall patient care journey. Built as a high-performance Next.js application, it provides a seamless and responsive experience for all clinical roles.

---

## 🌟 Client-Side Benefits

- **Seamless User Experience**: Modern, reactive interface ensures smooth transitions and instant data updates.
- **Role-Based Interfaces**: Tailored dashboards for Admins, Doctors, Receptionists, and Patients.
- **Real-Time Responsiveness**: Live queue updates via WebSockets keep the clinic flow synchronized.
- **Accessibility & Design**: Built with Tailwind CSS and Radix UI for a premium, accessible, and responsive design.

---

## 👥 Professional Roles & UI Features

### 🏢 Administrator Dashboard
- **Visual Analytics**: Interactive charts and metrics for wait times, patient volume, and doctor load.
- **Resource Management**: Intuitive interfaces for managing departments, rooms, and staff profiles.
- **Security Oversight**: Role-Based Access Control (RBAC) and audit log viewing.

### 👩‍⚕️ Doctor Portal
- **Queue Management**: Real-time patient list with "Call Next" and "Complete" clinical workflows.
- **Digital Consultations**: Integrated forms for capturing vitals (BP, pulse, SpO2), diagnosis, and prescriptions.
- **Patient History**: Quick access to comprehensive patient clinical history and past prescriptions.

### 📋 Receptionist Interface
- **Patient Registration**: Streamlined walk-in registration and appointment management.
- **Digital Token Desk**: Instant token generation with priority flagging for emergency cases.
- **Live Queue Monitor**: Real-time cross-department queue oversight.

### 🤒 Patient Experience
- **Online Booking**: Simple and intuitive appointment scheduling.
- **Status Tracking**: Real-time updates on appointment status and queue position.

---

## 📁 Frontend Folder Structure

```bash
client/
├── app/                    # Next.js App Router (File-based routing)
│   ├── (auth)/             # Authentication routes (Login, Register)
│   ├── (dashboard)/        # Main application dashboards
│   │   ├── dashboard/      # Role-specific dashboard views
│   │   └── layout.tsx      # Sidebar and header layout for dashboard
│   ├── layout.tsx          # Root layout with providers (Themes, Auth)
│   ├── page.tsx            # Main landing page
│   └── globals.css         # Global Tailwind CSS styles
│
├── components/             # Reusable React components
│   ├── ui/                 # Atomic UI components (Buttons, Inputs, Dialogs)
│   ├── app-sidebar.tsx     # Navigation sidebar with role-aware items
│   ├── dashboard-header.tsx # Top navigation and user profile
│   └── role-guard.tsx      # Client-side route protection component
│
├── hooks/                  # Custom React hooks
│
├── lib/                    # Core client-side logic
│   ├── stores/             # State management with Zustand (Auth, UI)
│   ├── api.ts              # Axios configuration and API interceptors
│   ├── types.ts            # Shared TypeScript interfaces & types
│   └── utils.ts            # Utility functions (Tailwind merge, etc.)
│
├── public/                 # Static assets (Images, Icons)
└── package.json            # Client-side dependencies and scripts
```

---

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/) & [Lucide React Icons](https://lucide.dev/)
- **State Management**: [Zustand](https://docs.pmnd.rs/zustand/)
- **Forms**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)
- **Real-Time**: [Socket.io Client](https://socket.io/)

---

## 🚀 Getting Started (Client)

### Prerequisites
- Node.js (Latest LTS)
- Running MediFlow Server API

### Installation

1. **Install Dependencies**:
   ```bash
   cd client
   npm install
   ```

2. **Configuration**:
   Create a `.env.local` file in the root of the `client` directory:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   NEXT_PUBLIC_WS_URL=http://localhost:3001
   ```

3. **Run Development Server**:
   ```bash
   npm run dev
   ```
   *The application will be available at `http://localhost:3000`*

---

## 🛡️ Support

For technical assistance or custom feature requests related to the MediFlow client interface, please contact:

**Jaiganesh Tumkar**
*Lead Frontend Engineer*
[LinkedIn / Contact Placeholder]

---
© 2026 MediFlow Solutions. All rights reserved.
