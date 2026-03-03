# Nexora

A modern real-time collaboration platform designed for seamless team communication and productivity. Nexora provides shared workspaces where teams can collaborate on notes, manage tasks, and communicate through integrated chat—all synchronized in real-time using WebSocket technology.

---

## Tech Stack

<p>
<img src="https://img.shields.io/badge/-Next.js-000000?logo=nextdotjs&logoColor=white&style=for-the-badge" />
<img src="https://img.shields.io/badge/-Node.js-339933?logo=nodedotjs&logoColor=white&style=for-the-badge" />
<img src="https://img.shields.io/badge/-Express.js-000000?logo=express&logoColor=white&style=for-the-badge" />
<img src="https://img.shields.io/badge/-TypeScript-3178C6?logo=typescript&logoColor=white&style=for-the-badge" />
<img src="https://img.shields.io/badge/-MongoDB-47A248?logo=mongodb&logoColor=white&style=for-the-badge" />
<img src="https://img.shields.io/badge/-Redis-DC382D?logo=redis&logoColor=white&style=for-the-badge" />
<img src="https://img.shields.io/badge/-Socket.IO-000000?logo=socketdotio&logoColor=white&style=for-the-badge" />
<img src="https://img.shields.io/badge/-Docker-2496ED?logo=docker&logoColor=white&style=for-the-badge" />
<img src="https://img.shields.io/badge/-Redux-764ABC?logo=redux&logoColor=white&style=for-the-badge" />
<img src="https://img.shields.io/badge/-ImageKit-1687F3?logo=imagekit&logoColor=white&style=for-the-badge" />
</p>

---

## 📋 Overview

Nexora empowers teams to collaborate effectively by providing:

- **Secure User Management** – Create accounts and manage personal or team workspaces with role-based access
- **Collaborative Spaces** – Join workspaces through secure invitation links and collaborate with team members
- **Real-Time Synchronization** – Experience instant updates across notes, tasks, and chat powered by WebSocket technology
- **Live Notifications** – Stay informed with Redis-backed real-time notification system
- **Media Management** – Upload and manage images seamlessly with ImageKit integration

Built with enterprise-grade architecture and fully containerized using Docker for streamlined development and deployment workflows.

---

## ✨ Key Features

### User & Workspace Management

- Secure authentication and authorization system
- Flexible workspace creation and membership management
- Invitation-based access control for secure collaboration

### Real-Time Collaboration

- **Collaborative Notes** – Edit and view shared notes with live synchronization
- **Task Management** – Create, assign, and track tasks with real-time updates
- **Integrated Chat** – Communicate instantly with team members within workspaces
- **Live Notifications** – Receive instant updates powered by Socket.IO and Redis pub/sub

### Media & Storage

- Optimized image uploads through ImageKit CDN
- Fast asset delivery with automatic optimization and transformations

### Technical Architecture

- Modern Next.js frontend with server-side rendering capabilities
- Robust Node.js and Express.js RESTful API backend
- Scalable MongoDB database with Redis caching layer
- Fully containerized microservices architecture using Docker
- Predictable state management via Redux Toolkit

---

## 📁 Project Structure

```
Nexora/
├── frontend/              # Next.js client application
├── backend/               # Node.js + Express.js API server
└── docker-compose.yml     # Docker configuration
```

---

## 🔧 Development Status

Nexora is currently in active development. The following core features are implemented and functional:

- ✅ User authentication and authorization
- ✅ Workspace creation and management
- ✅ Real-time collaborative notes
- ✅ Real-time task management
- ✅ Integrated team chat
- ✅ Live notification system
- ✅ Media upload and management

---