# Meena Bazar Retail Store Performance Dashboard

A full-stack retail analytics and data management web application for Meena Bazar. It transforms SQL Server retail sales data into interactive KPI dashboards, time-trend visualizations, store/category/product breakdowns, CSV reports, and real-time SignalR notifications, backed by JWT-authenticated CRUD operations.

The repository consists of three main components:

- `ClientApp/` — Angular 22 single-page application (standalone components, signals, Chart.js, SignalR client).
- `backend/` — ASP.NET Core Minimal API (`backend/Server/`) on .NET 10 with EF Core, JWT authentication, SignalR, and an NUnit test project (`backend/Server.Tests/`).
- `demo_database/` — SQL Server database backup (`RetailStoreDB.bak`), schema and KPI SQL scripts, and an entity relationship diagram.

## 🚀 Live Demo

Explore the deployed Meena Bazar Retail Store Performance Dashboard:

🔗 **[View Live Application](https://bejewelled-tanuki-6f32cd.netlify.app/)**

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Project Directory Structure](#project-directory-structure)
- [Database Setup](#database-setup)
- [Prerequisites](#prerequisites)
- [Installation and Setup](#installation-and-setup)
- [Environment Configuration](#environment-configuration)
- [Running the Project Locally](#running-the-project-locally)
- [Available Scripts and Commands](#available-scripts-and-commands)
- [Application Workflow](#application-workflow)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Build and Deployment](#build-and-deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing Guidelines](#contributing-guidelines)
- [License](#license)

## Project Overview

The application is built around a relational retail dataset comprising customers, products, stores, sales orders, order line items (transactions), application users, and notifications. It supports:

- Executive KPI tracking (total sales, completed transactions, average basket value, average daily sales, and entity counts).
- Multi-dimensional sales analysis across daily, weekly, monthly, and yearly trends, as well as store, category, product, and brand breakdowns.
- Role-aware data management for exploring, searching, creating, editing, and deleting records.
- Consolidated client-side CSV report exports.
- Real-time in-app activity notifications pushed over SignalR.

New accounts registered through the UI or `/auth/register` are assigned the `user` role. Admin-only capabilities (managing users on `/data-explorer/users` and deleting records in the Data Explorer UI) require an account with `user_role = 'admin'`.

## Key Features

- **Sales Overview Dashboard (`/dashboard`)** — Displays 8 metric cards (total customers, products, stores, orders, total sales, completed transactions, average basket value, and average daily sales), a Chart.js trend chart with **Daily / Weekly / Monthly / Yearly** toggles, a paginated product sales ranking, a category donut chart, and a brand sales bar chart.
- **Sales Analytics (`/sales-analytics`)** — Provides date-range presets (`All`, `Today`, `Last 7 Days`, `Last 30 Days`, `Select Range`) and a store filter, updating filtered KPI cards, a multi-series daily store trend chart, a paginated store-product horizontal bar chart, and a category donut chart.
- **Sales Breakdown (`/sales-breakdown`)** — Benchmarks category, store, and product performance for a selected date range, including a vertical category bar chart, store donut chart, paginated product ranking, and a paginated store × category performance table.
- **Data Explorer (`/data-explorer/:type`)** — Server-side paginated (10 rows per page) and searchable tables with client-side column sorting for `customers`, `products`, `stores`, `orders`, `transactions`, and (admin-only) `users`. Supports modal-based editing and confirmation-guarded deletion.
- **Add Data (`/add-data`)** — Tabbed reactive forms for creating Customers, Products, and Stores with server-generated IDs (`CUST00001`, `P00001`, `ST001`).
- **Authentication & Authorization** — Registration and login using ASP.NET Core Identity `PasswordHasher<User>` and HMAC-SHA256 JWT Bearer tokens, enforced on the frontend by `authGuard`, `roleGuard`, and `authInterceptor`, and on the backend via `.RequireAuthorization()` and role/user-ID checks.
- **Real-Time Notifications** — Persistent notifications stored in `DemoNotifications` (latest 20 fetched via REST) and broadcast live to connected clients through the SignalR `/hubs/notifications` hub (`ReceiveNotification` event).
- **CSV Export** — UTF-8 (with BOM) CSV report generation on the Dashboard, Sales Analytics, and Sales Breakdown pages.
- **Responsive Layout & Profile Modal** — Collapsible sidebar navigation, breadcrumb topbar, user profile modal, loading/error states, and `ngx-toastr` toast feedback.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend Framework | Angular 22.2 (standalone components, signals), TypeScript 6.0 (`~6.0.2`) |
| HTTP & Reactive State | Angular `HttpClient`, RxJS `~7.8.0`, Angular Signals |
| Charts & Visualization | Chart.js `^4.6.1` |
| UI & Styling | Custom CSS, Font Awesome `6.5.1` (CDN in `index.html`), `ngx-toastr` `^20.0.5` |
| Real-Time Client | `@microsoft/signalr` `^11.0.0` |
| Backend Framework | ASP.NET Core Minimal APIs on .NET 10 (`net10.0`) |
| ORM & Database | Entity Framework Core `10.0.13` (`Microsoft.EntityFrameworkCore.SqlServer`) & Microsoft SQL Server |
| Authentication | `Microsoft.AspNetCore.Authentication.JwtBearer` `10.0.14`, Identity `PasswordHasher<User>` |
| API Docs & Logging | `Microsoft.AspNetCore.OpenApi` `10.0.12`, `Swashbuckle.AspNetCore` `10.3.1`, NLog `6.2.2` |
| Backend Testing | NUnit `5.0.0`, Moq `4.21.0`, `Microsoft.AspNetCore.Mvc.Testing` `10.0.0`, EF Core InMemory `10.*` |
| Frontend Testing | Vitest `^5.0.0` (`@angular/build:unit-test`), `jsdom` `^30.0.0` |
| Tooling | Angular CLI `^22.2.2`, npm `11.19.0`, Prettier `^3.8.1` |

## Project Architecture

![Project Architecture](project-architecture.png)

### Backend Architecture (`backend/Server/`)

- **Startup & Pipeline (`Program.cs`)** — Configures JWT Bearer authentication, SignalR, authorization, EF Core SQL Server (`CommandTimeout(180)`), scoped service registrations, OpenAPI/Swagger UI (in `Development`), CORS (`AllowFrontend` allowing `http://localhost:4200` with credentials), global JSON 500 exception handler, and Minimal API endpoint groups.
- **Routing (`routes/`)** — Nine static route extension modules map endpoint groups (`/auth`, `/analytics`, `/customers`, `/products`, `/stores`, `/sales`, `/transactions`, `/users`, `/notifications`). All groups except `/auth` call `.RequireAuthorization()`.
- **Services & Interfaces (`interfaces/`, `services/`)** — Business logic and EF Core queries live in service classes behind interfaces (`IAnalyticsService`, `IAuthService`, `ICustomerService`, `INotificationService`, `IProductService`, `ISaleService`, `IStoreService`, `ITransactionService`, `IUserService`).
- **Data Access (`data/ApplicationDbContext.cs`)** — Maps 7 entities (`Customer`, `Product`, `Store`, `Sale`, `Transaction`, `User`, `Notification`) to `dbo.Demo*` tables.
- **Real-Time Hub (`hubs/NotificationHub.cs`)** — Mapped at `/hubs/notifications`. `NotificationService.AddNotificationAsync` persists the notification and broadcasts `ReceiveNotification` via `IHubContext<NotificationHub>`.

### Frontend Architecture (`ClientApp/`)

- **Routing & Guards (`src/app/app.routes.ts`)** — `authGuard` redirects unauthenticated users to `/login` and authenticated users away from `/` or `/login` to `/dashboard`. `roleGuard` restricts `/data-explorer/users` to users with `role === 'admin'`.
- **Core HTTP Layer (`src/app/core/`)** — `AnalyticsService` and `OperationsService` wrap REST API calls. `authInterceptor` attaches `Authorization: Bearer <token>` from `AuthService.authData`.
- **State Management (`src/app/pages/services/`)** — Signal-based services (`SalesService`, `UserService`, `NotificationService`, plus entity services under `data-exploration/services/`) manage loading, error, and data signals consumed directly by standalone page components.
- **Shared UI (`src/app/shared/`)** — Reusable chart wrappers (`trend-chart`, `donut-chart`, `horizontal-bar-chart`, `vertical-bar-chart`), `dynamic-table`, `modal-form`, `dialog-box`, `notification-panel`, `metric-card`, `loading`, `error-display`, and CSV/date/initials utilities.

## Project Directory Structure

```text
.
├── backend/
│   ├── Server/                              ASP.NET Core Minimal API (.NET 10)
│   │   ├── Properties/
│   │   │   └── launchSettings.json          http (5253) and https (7049/5253) dev profiles
│   │   ├── data/
│   │   │   └── ApplicationDbContext.cs      EF Core DbContext and entity mappings
│   │   ├── dtos/                            Request/response DTOs (Auth, Order, Transaction, User, Notification)
│   │   ├── hubs/
│   │   │   └── NotificationHub.cs           SignalR hub mapped to /hubs/notifications
│   │   ├── interfaces/                      Service contracts (I*Service.cs)
│   │   ├── models/                          Entity models, Analytics projections, PaginatedResponse<T>
│   │   ├── routes/                          Minimal API endpoint group registrations
│   │   ├── services/                        Service implementations and EF Core queries
│   │   ├── NLog.config                      Colored console logging configuration
│   │   ├── Program.cs                       DI container, auth, CORS, middleware, endpoint mapping
│   │   ├── Server.csproj                    .NET 10 dependencies and UserSecretsId
│   │   ├── Server.http                      Sample HTTP scratch file
│   │   ├── appsettings.json                 Base configuration (empty connection string & JWT key)
│   │   └── appsettings.Development.json     Development logging overrides (gitignored)
│   └── Server.Tests/                        NUnit 5 unit and integration test suite
│       ├── data/                            ApplicationDbContext tests
│       ├── routes/                          WebApplicationFactory endpoint tests
│       ├── services/                        In-memory EF Core service tests
│       ├── Server.Tests.csproj              Test project dependencies
│       └── TestAuthHandler.cs               Mock authentication handler for route tests
├── ClientApp/                               Angular 22 SPA
│   ├── public/                              Static assets (favicon.ico)
│   ├── src/
│   │   ├── app/
│   │   │   ├── auth/                        Login/Signup component, auth/role guards, auth service & models
│   │   │   ├── core/                        HTTP services, JWT interceptor, domain models
│   │   │   ├── layout/                      Sidebar (with profile modal trigger), Topbar, PageHeader
│   │   │   ├── pages/
│   │   │   │   ├── components/              dashboard, sales-analytics, sales-breakdown, add-data,
│   │   │   │   │                            data-exploration, settings, userprofile, not-found
│   │   │   │   ├── services/                sales, user, notification, report-exporter, toast services
│   │   │   │   └── shared/                  Filter component, filter and report models
│   │   │   ├── shared/
│   │   │   │   ├── components/              Charts, dynamic-table, modal-form, dialog-box, notification-panel, etc.
│   │   │   │   └── utilities/               csv-exporter.ts, date.ts, name-initials.ts
│   │   │   ├── app.config.ts                Router, HttpClient + authInterceptor, Toastr providers
│   │   │   ├── app.routes.ts                Application routes and route guards
│   │   │   └── app.ts                       Root component
│   │   ├── environments/
│   │   │   ├── environment.development.ts   Development config (`baseApiUrl: 'http://localhost:5253'`)
│   │   │   └── environment.ts               Production config placeholder
│   │   ├── index.html                       Entry HTML (loads Font Awesome 6.5.1 CDN)
│   │   ├── main.ts                          Angular bootstrap
│   │   └── styles.css                       Global styles
│   ├── .editorconfig                        Editor formatting rules
│   ├── .prettierrc                          Prettier configuration
│   ├── angular.json                         Angular CLI build/serve/test configuration
│   ├── package.json                         Dependencies and npm scripts
│   └── tsconfig*.json                       TypeScript configurations
├── demo_database/
│   ├── sql/
│   │   ├── 1.tables.sql                     DDL for all 7 dbo.Demo* tables
│   │   ├── 2.null_value_checking.sql        Data quality null checks
│   │   ├── 3.duplicate_value_checking.sql   Data quality duplicate checks
│   │   └── 4.business_sales_kpi.sql         Reference SQL queries for sales KPIs & trends
│   ├── RetailStoreDB.bak                    SQL Server sample database backup
│   └── retail-store-ERD.png                 Entity relationship diagram
├── .gitignore
├── project-architecture.png
└── README.md
```

## Database Setup

The backend connects to a SQL Server database (`RetailStoreDB`) containing seven tables in the `dbo` schema. No EF Core migrations are included in the repository; the schema is provided via `demo_database/RetailStoreDB.bak` and `demo_database/sql/1.tables.sql`.

| Table | Purpose | Key Columns |
|---|---|---|
| `DemoCustomers` | Customer profiles | `customer_id`, `first_name`, `last_name`, `email`, `city`, `signup_date`, `loyalty_tier`, `customer_segment` |
| `DemoProducts` | Product catalog & pricing | `product_id`, `product_name`, `category`, `brand`, `unit_cost`, `unit_price`, `vat_rate` |
| `DemoStores` | Store locations | `store_id`, `store_name`, `city` |
| `DemoSales` | Order headers | `order_id`, `order_datetime`, `store_id`, `customer_id`, `order_channel`, `payment_method`, `order_status`, `subtotal`, `discount_total`, `vat_total`, `delivery_fee`, `total_amount` |
| `DemoTransactions` | Order line items | `order_item_id`, `order_id`, `product_id`, `quantity`, `unit_price`, `discount_amount`, `line_net_amount`, `line_vat_amount` |
| `DemoUsers` | Application user accounts | `user_id`, `user_name`, `user_email`, `user_password_hash`, `user_role`, `user_signup`, `user_last_active_at`, `user_last_login_at` |
| `DemoNotifications` | In-app notifications | `notification_id`, `user_id`, `message`, `isRead`, `createdAt` |

![Retail Store ERD](demo_database/retail-store-ERD.png)

### Option A: Restore the Sample Backup (SSMS)

1. Open SQL Server Management Studio (SSMS) and connect to your SQL Server instance.
2. Right-click **Databases** → **Restore Database…**.
3. Select **Device** → **Add** and choose `demo_database/RetailStoreDB.bak`.
4. Set the destination database name to `RetailStoreDB` and click **OK**.

### Option B: Create Schema from SQL Script

If you prefer an empty database or your SQL Server version cannot restore the `.bak` file:

1. Create an empty database named `RetailStoreDB`.
2. Execute [`demo_database/sql/1.tables.sql`](demo_database/sql/1.tables.sql) against `RetailStoreDB` to create all 7 tables (`DemoCustomers`, `DemoProducts`, `DemoStores`, `DemoSales`, `DemoTransactions`, `DemoUsers`, `DemoNotifications`).


## Prerequisites

| Requirement | Details |
|---|---|
| .NET SDK | .NET 10 SDK (`net10.0` target framework) |
| Node.js | Supported by Angular 22 (`^22.22.3`, `^24.15.0`, or `>=26.0.0`) |
| npm | `11.19.0` (declared in `ClientApp/package.json`) |
| SQL Server | Microsoft SQL Server / SQL Server Express (and optionally SSMS) |
| Git | To clone the repository |
| Available Ports | `5253` (API HTTP), `7049` (optional API HTTPS profile), `4200` (Angular dev server) |

## Installation and Setup

1. **Clone the repository:**

   ```bash
   git clone https://github.com/ferdoushasanpr/Meena-Bazar-Retail-Store-Performance-Dashboard.git
   cd Meena-Bazar-Retail-Store-Performance-Dashboard
   ```

2. **Restore and set up the database** using either Option A or Option B in [Database Setup](#database-setup).

3. **Restore backend NuGet packages** from the repository root:

   ```bash
   dotnet restore backend/Server/Server.csproj
   dotnet restore backend/Server.Tests/Server.Tests.csproj
   ```

4. **Install frontend dependencies:**

   ```bash
   cd ClientApp
   npm install
   ```

## Environment Configuration

### Backend Configuration (`backend/Server/`)

In [`backend/Server/appsettings.json`](backend/Server/appsettings.json), `ConnectionStrings:DefaultConnection` and `Jwt:Key` are intentionally left empty (`""`). `Program.cs` requires both values at startup/authentication time.

| Key | Required | Default in `appsettings.json` | Description |
|---|---|---|---|
| `ConnectionStrings:DefaultConnection` | Yes | `""` | SQL Server connection string pointing to `RetailStoreDB`. |
| `Jwt:Key` | Yes | `""` | Symmetric signing key for HMAC-SHA256 JWTs (use at least 32 characters). |
| `Jwt:Issuer` | Yes | `"RetailStore"` | Expected JWT `iss` claim. |
| `Jwt:Audience` | Yes | `"RetailStoreUsers"` | Expected JWT `aud` claim. |
| `Jwt:ExpiresInMinutes` | Optional | `60` | Token expiration lifetime in minutes (defaults to `60` in code if omitted). |
| `Logging:LogLevel` | Optional | `Information` / `Warning` | Standard ASP.NET Core log levels (`NLog.config` also configures colored console logging). |

You can supply the required secrets without modifying tracked files using **.NET User Secrets** (`UserSecretsId` is already configured in `backend/Server/Server.csproj`), **environment variables**, or the gitignored `backend/Server/appsettings.Development.json` or `backend/Server/appsettings.json`:

**Using .NET User Secrets (recommended for local development):**

```bash
dotnet user-secrets --project backend/Server set "ConnectionStrings:DefaultConnection" "Server=localhost\SQLEXPRESS;Database=RetailStoreDB;Trusted_Connection=True;TrustServerCertificate=True"
dotnet user-secrets --project backend/Server set "Jwt:Key" "replace-with-a-strong-secret-key-at-least-32-chars"
```

**Or using PowerShell environment variables:**

```powershell
$env:ConnectionStrings__DefaultConnection = "Server=localhost\SQLEXPRESS;Database=RetailStoreDB;Trusted_Connection=True;TrustServerCertificate=True"
$env:Jwt__Key = "replace-with-a-strong-secret-key-at-least-32-chars"
```

### Frontend Configuration (`ClientApp/`)

- [`ClientApp/src/environments/environment.development.ts`](ClientApp/src/environments/environment.development.ts) sets `baseApiUrl: 'http://localhost:5253'`.
- Services (`AnalyticsService`, `OperationsService`, `AuthService`, `NotificationService`) currently import `environment.development.ts` directly.
- If you change the API port or origin, update `baseApiUrl` and add the frontend origin to the `AllowFrontend` CORS policy in [`backend/Server/Program.cs`](backend/Server/Program.cs) (currently restricted to `http://localhost:4200`).

## Running the Project Locally

### 1. Start the Backend API

From the repository root:

```bash
dotnet run --project backend/Server
```

This uses the `http` launch profile in [`backend/Server/Properties/launchSettings.json`](backend/Server/Properties/launchSettings.json) and serves the API at `http://localhost:5253`.

In `Development` mode, interactive API docs are available at:

- Swagger UI: `http://localhost:5253/swagger`
- OpenAPI JSON: `http://localhost:5253/openapi/v1.json`

### 2. Start the Angular Client

In a separate terminal:

```bash
cd ClientApp
npm start
```

Open `http://localhost:4200` in your browser.

### 3. Sign Up and Optional Admin Promotion

1. Open `http://localhost:4200`, switch to **Signup**, and create an account.
2. All newly registered users receive the `user` role. To test admin-only features (such as `/data-explorer/users` and row deletion in the UI), promote a user in SQL Server, then sign out and sign back in to refresh the JWT claims:

```sql
UPDATE dbo.DemoUsers
SET user_role = 'admin'
WHERE user_email = 'you@example.com';
```

## Available Scripts and Commands

### Backend (run from repository root)

| Command | Description |
|---|---|
| `dotnet restore backend/Server/Server.csproj` | Restore API NuGet dependencies |
| `dotnet build backend/Server/Server.csproj` | Build the backend API |
| `dotnet run --project backend/Server` | Run the API with the `http` profile (`http://localhost:5253`) |
| `dotnet run --project backend/Server --launch-profile https` | Run with the `https` profile (`https://localhost:7049;http://localhost:5253`) |
| `dotnet test backend/Server.Tests/Server.Tests.csproj` | Run the backend NUnit test suite |

### Frontend (run from `ClientApp/`)

| Command | Description |
|---|---|
| `npm install` | Install npm dependencies |
| `npm start` | Start Angular dev server (`ng serve`) at `http://localhost:4200` |
| `npm run build` | Build production bundle into `ClientApp/dist/` |
| `npm run watch` | Build in development mode and watch for file changes |
| `npm test` | Run Vitest unit tests (`ng test`) |
| `npm run ng -- <args>` | Invoke Angular CLI directly |

## Application Workflow

1. **Authentication** — Unauthenticated routes redirect to `/login`. Submitting login or signup stores the returned `AuthData` (`token`, `expiresAt`, `role`, `userId`, `userName`, `userEmail`) in `localStorage` (`data`) and loads user details via `UserService.getUserById`.
2. **Overview & Analytics** — `/dashboard` loads entity counts, KPI summary, daily/weekly/monthly/yearly trends, paginated product sales, category sales, and brand sales. `/sales-analytics` and `/sales-breakdown` filter analytics endpoints by date range (and store on Sales Analytics).
3. **Data Management** — `/add-data` creates Customers, Products, or Stores and redirects to the corresponding `/data-explorer/:type` view. Data Explorer allows searching (`GET .../search`), paging, sorting the current page, editing via `ModalForm`, and (for `admin`) deleting via `DialogBox`.
4. **Live Notifications** — `Topbar` loads the latest 20 notifications via `GET /notifications` and connects to `/hubs/notifications`. Creating, updating, or deleting entities in the UI posts a notification (`POST /notifications`), which the server broadcasts to all connected clients via `ReceiveNotification`.
5. **Account Settings & Profile** — `/settings` updates name, email, and optionally password (`PUT /users/{user_id}`). Clicking the profile area in the sidebar opens the read-only `Userprofile` modal.
6. **CSV Export** — Clicking export on Dashboard, Sales Analytics, or Sales Breakdown downloads `sales_overview_<YYYY-MM-DD>.csv`, `sales_report_<store>_<YYYY-MM-DD>.csv`, or `sales_breakdown_<YYYY-MM-DD>.csv`.

## API Documentation

Base development URL: `http://localhost:5253`.

### Conventions

- All endpoint groups except `/auth` require `Authorization: Bearer <token>`.
- Paginated responses follow `PaginatedResponse<T>`:

```json
{
  "data": [],
  "pageNumber": 1,
  "pageSize": 10,
  "totalRecords": 0,
  "totalPages": 0,
  "hasPreviousPage": false,
  "hasNextPage": false
}
```

- Query parameters `pageNumber` and `pageSize` are **required** on `/stores/search`, `/sales/search`, `/transactions`, `/transactions/search`, `/analytics/products`, `/analytics/store-category`, and `/analytics/store-product`.
- `startDate` and `endDate` are **required** on `/analytics/kpis/filtered`, `/analytics/daily-sales/filtered`, and `/analytics/store-category/filtered`.

### Authentication (`/auth` — Anonymous)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Body: `{ user_name, user_email, password }`. Creates user with `user` role, returns `200 OK` with JWT & user info (`409` if email exists, `400` if fields missing). |
| `POST` | `/auth/login` | Body: `{ user_email, password }`. Returns `200 OK` with JWT & user info (`401` on invalid credentials). |

### Analytics (`/analytics` — Authenticated)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/analytics/entitycount` | Counts of customers, products, distinct categories, stores, and orders. |
| `GET` | `/analytics/kpis` | Total sales, transaction count, average basket value, average daily sales (`Completed` orders). |
| `GET` | `/analytics/kpis/filtered?startDate&endDate&storeId` | Filtered KPI summary (`storeId` optional, `Completed` orders). |
| `GET` | `/analytics/stores?startDate&endDate` | Sales and transaction totals per store (optional date range). |
| `GET` | `/analytics/products?pageNumber&pageSize&startDate&endDate` | Paginated product sales performance (optional date range). |
| `GET` | `/analytics/categories?startDate&endDate` | Category sales performance (`Completed` orders, optional date range). |
| `GET` | `/analytics/brands` | Brand sales performance across all transactions. |
| `GET` | `/analytics/store-category?pageNumber&pageSize&storeId&startDate&endDate` | Paginated store × category sales (`Completed` orders). |
| `GET` | `/analytics/store-product?pageNumber&pageSize&storeId&startDate&endDate` | Paginated store × product sales (`Completed` orders). |
| `GET` | `/analytics/daily-trend` | Daily revenue, order count, and average basket value (`Completed` orders). |
| `GET` | `/analytics/weekly-trend` | Weekly revenue and order count (`Completed` orders via SQL query). |
| `GET` | `/analytics/monthly-trend` | Monthly order count and revenue. |
| `GET` | `/analytics/yearly-trend` | Yearly order count and revenue. |
| `GET` | `/analytics/daily-sales/filtered?startDate&endDate&storeId` | Daily sales per store within a date range (`Completed` orders). |
| `GET` | `/analytics/store-category/filtered?startDate&endDate&storeId` | Unpaginated store × category sales within a date range (`Completed` orders). |

### CRUD Resource Endpoints (Authenticated)

| Resource | Base Path | Supported Operations |
|---|---|---|
| Customers | `/customers` | `GET /` (paginated, `pageSize <= 100`), `GET /{customer_id}`, `GET /search?searchTerm&pageNumber&pageSize`, `POST /` (auto-generates `CUST#####`), `PUT /{customer_id}`, `DELETE /{customer_id}` |
| Products | `/products` | `GET /` (paginated), `GET /{product_id}`, `GET /search?searchTerm&pageNumber&pageSize`, `POST /` (auto-generates `P#####`), `PUT /{product_id}`, `DELETE /{product_id}` |
| Stores | `/stores` | `GET /` (all stores), `GET /paginated`, `GET /{store_id}`, `GET /search?searchTerm&pageNumber&pageSize`, `POST /` (auto-generates `ST###`), `PUT /{store_id}`, `DELETE /{store_id}` |
| Orders | `/sales` | `GET /` (paginated), `GET /{order_id}`, `GET /search?searchTerm&pageNumber&pageSize`, `POST /`, `PUT /{order_id}`, `DELETE /{order_id}` |
| Transactions | `/transactions` | `GET /?pageNumber&pageSize`, `GET /{order_item_id}`, `GET /search?searchTerm&pageNumber&pageSize`, `POST /`, `PUT /{order_item_id}`, `DELETE /{order_item_id}` |
| Users | `/users` | `GET /` (admin only, `pageSize <= 100`), `GET /{user_id}` (self or admin), `GET /search` (admin only, `pageSize <= 100`), `PUT /{user_id}` (self or admin; only admin can change role), `DELETE /{user_id}` (admin only) |
| Notifications | `/notifications` | `GET /` (latest 20 with user name), `POST /` (auto-generates `N####` & broadcasts via SignalR), `PUT /{notification_id}` (marks `isRead = 1`) |

### SignalR Hub

- **Endpoint:** `http://localhost:5253/hubs/notifications`
- **Server-to-client method:** `ReceiveNotification` (payload: `NotificationResponse`)
- **Note:** `MapHub<NotificationHub>("/hubs/notifications")` is currently mapped without `.RequireAuthorization()`.

## Testing

### Backend Tests (`backend/Server.Tests/`)

```bash
Test summary: total: 267, failed: 0, succeeded: 267, skipped: 0, duration: 30.0s
```

The backend test suite contains **267 NUnit tests** covering `ApplicationDbContext`, all 9 route groups (via `WebApplicationFactory<Program>` and `Moq`), and all 9 services (via EF Core InMemory).

Because `AuthRouteTest` exercises the JWT Bearer pipeline, `Jwt:Key` must be non-empty in configuration (via User Secrets, `appsettings.Development.json`, or `Jwt__Key` environment variable) when running tests:

```powershell
# PowerShell example (from repository root)
$env:Jwt__Key = "dev-test-jwt-signing-key-32-bytes-minimum"
dotnet test backend/Server.Tests/Server.Tests.csproj
```

### Frontend Tests (`ClientApp/`)

The Angular project includes **41 Vitest spec files** (678 tests) configured via `@angular/build:unit-test` with `jsdom`:

```bash
cd ClientApp
npm test -- --watch=false

Test Files  41 passed (41)
   Tests  678 passed (678)
   Start at  09:56:32
   Duration  8.27s (environment 79%, tests 15%, transform 2%, setup 2%, import 2%)
```

## Build and Deployment

### Backend Build & Publish

```bash
dotnet build backend/Server/Server.csproj -c Release
dotnet publish backend/Server/Server.csproj -c Release -o ./publish/server
```

Before deploying to production:
- Supply `ConnectionStrings:DefaultConnection` and a strong `Jwt:Key` via environment variables or a secret manager.
- Update CORS origins in `backend/Server/Program.cs` (`AllowFrontend`) to match your production frontend origin.
- Verify the target host supports the `"Asia/Dhaka"` timezone ID used by `AuthService` and `NotificationService` (`TimeZoneInfo.FindSystemTimeZoneById("Asia/Dhaka")`).

### Frontend Build

```bash
cd ClientApp
npm run build
```

This outputs the production build artifacts to `ClientApp/dist/`.


## Troubleshooting

- **API fails to start (`Connection string 'DefaultConnection' was not found` or `IDX10703` JWT key length is zero):** `appsettings.json` has empty values by default. Configure `ConnectionStrings:DefaultConnection` and `Jwt:Key` using `dotnet user-secrets`, environment variables, or `backend/Server/appsettings.Development.json`.
- **SQL Server connection failure:** Confirm SQL Server is running, `RetailStoreDB` exists, and your connection string matches your local instance name and authentication mode.
- **CORS error in browser:** Ensure the Angular app runs on `http://localhost:4200` or update `AllowFrontend` in `backend/Server/Program.cs`.
- **`401 Unauthorized` or missing admin access:** Verify the `Authorization: Bearer <token>` header is present and the token has not expired (default 60 minutes). After promoting a user to `admin` in SQL Server, log out and log back in to obtain a new JWT with the updated role claim.
- **Swagger returns 404:** Swagger and `/openapi/v1.json` are enabled only when `ASPNETCORE_ENVIRONMENT=Development`.
- **Charts empty or Sales Analytics filter behavior:**
  - The UI `Filter` component anchors preset ranges (`All`, `Today`, `Last 7 Days`, `Last 30 Days`) to `2025-12-30`. Use **Select Range** if your data falls outside that window.
  - On Sales Analytics, selecting **All Stores** sends `storeId = 'ST001'` to the backend rather than querying across all stores.
- **Unsupported Node.js version:** Ensure Node.js matches Angular 22 requirements (`^22.22.3`, `^24.15.0`, or `>=26.0.0`).

## Contributing Guidelines

No `CONTRIBUTING.md` file is present in the repository. When contributing:

1. Create a feature branch from `develop`.
2. Follow formatting rules defined in `ClientApp/.editorconfig` and `ClientApp/.prettierrc`.
3. Verify both backend and frontend build and pass tests:
   - `dotnet build backend/Server/Server.csproj`
   - `dotnet test backend/Server.Tests/Server.Tests.csproj`
   - `cd ClientApp && npm run build && npm test -- --watch=false`
4. Keep `backend/Server/appsettings.Development.json` and any local secrets uncommitted.
5. Update `README.md` if endpoints, configuration keys, or project structure change.

## License

No `LICENSE` file is present in this repository, so no license is currently declared.
