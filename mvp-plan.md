# MVP Plan: Americas Technician Services — Laravel Rebuild

## Description
A Laravel 12 MVP replicating the americastechnicianservices.com homepage, services listing, and a secure admin dashboard with role-based access — demonstrating enterprise-grade architecture to replace the WordPress stack.

## Tech Stack
- **frontend**: Blade Templates + Tailwind CSS + Alpine.js
- **backend**: Laravel 12 + PHP 8.4
- **database**: SQLite (demo) / MySQL (production-ready migrations)
- **testing**: Playwright

## Features
1. Public site — pixel-faithful home + services pages matching americastechnicianservices.com branding, nav, and layout
2. Service management — CRUD for service categories and descriptions via Eloquent models
3. Role-based auth — Laravel Sanctum-powered login with Admin / Editor guards and middleware protection
4. Secure admin dashboard — manage services, view contact leads, audit log of admin actions
5. Contact / lead capture — validated form with honeypot, rate limiting, and DB-persisted submissions

## Pages
- Home
- Services
- Service Detail
- Contact
- Admin Dashboard
- Admin Services
- Admin Leads
- Login

## API Endpoints
- GET /api/services
- POST /api/services
- PUT /api/services/{id}
- DELETE /api/services/{id}
- POST /api/contact
- GET /api/leads
- POST /api/auth/login
- POST /api/auth/logout

## Data Models
### Service
Fields: id, category_id, title, slug, description, icon, is_active, sort_order, created_at, updated_at

### ServiceCategory
Fields: id, name, slug, created_at, updated_at

### ContactLead
Fields: id, name, email, phone, message, service_id, ip_address, created_at

### User
Fields: id, name, email, role, password, remember_token, created_at, updated_at

### AuditLog
Fields: id, user_id, action, model_type, model_id, payload, created_at
