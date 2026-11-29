# Meena Bazar Retail Store Performance Dashboard

A full-stack retail analytics application for Meena Bazar. It turns store sales data into dashboards, store/category/product breakdowns, and CSV reports. It also includes authenticated data management for customers, products, stores, orders, transactions and users, and real-time in-app notifications.

The repository has three main parts:

- `ClientApp/` — Angular single-page application.
- `Server/` — ASP.NET Core minimal API with JWT authentication and EF Core.
- `demo_database/` — SQL Server backups, SQL scripts and an ERD.

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Database](#database)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [How to Run](#how-to-run)
- [Available Commands](#available-commands)
- [Usage](#usage)
- [API Reference](#api-reference)
- [Troubleshooting](#troubleshooting)
- [Known Limitations](#known-limitations)
- [Contributing](#contributing)
- [License](#license)

## Project Overview

The dashboard is built around a sample retail dataset with customers, products, stores, orders and order line items. It answers questions such as:

- How much revenue did we make, and how many transactions were completed?
- Which stores, categories, products and brands perform best?
- How do sales change over time?
- What do the customer, product and transaction records look like?
- Who changed or added a record?

A typical workflow is: sign up/sign in → review the dashboard → filter sales → explore or edit records → export a CSV report.

New user accounts are created with the `user` role. Admin-only UI features (the Users table and delete buttons) require an account whose `user_role` is `admin`.

## Key Features

- **Dashboard overview** — metric cards (customers, products, stores, orders, total sales, transactions, average basket value and average daily sales), a daily/monthly/yearly trend chart, a paginated product ranking, a category donut chart and a brand bar chart.
- **Sales analytics** — date-range and store filters, KPI cards, a daily sales trend, a paginated product chart and a category donut chart.
- **Sales breakdown** — category, store and product performance views, including a paginated store × category table.
- **Data explorer** — searchable, sortable and paginated tables for customers, products, stores, orders, transactions and users. Records can be edited and deleted after confirmation.
- **Add data** — forms for creating customers, products and stores. The API generates the record IDs.
- **Authentication and roles** — registration and login, hashed passwords, JWT bearer tokens, route guards and role-based controls.
- **Notifications** — a notification panel with an unread count and read state. New notifications are pushed to open clients over SignalR.
- **CSV export** — client-side report generation from the dashboard, Sales Analytics and Sales Breakdown pages.
- **Responsive UI** — collapsible sidebar, mobile navigation, loading states, error states and toast messages.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 22.2 (standalone components and signals), TypeScript 6.0 |
| HTTP and state | Angular `HttpClient`, RxJS 7.8, Angular signals |
| Charts | Chart.js 4.6 |
| UI helpers | Custom CSS, Font Awesome 6.5, ngx-toastr 20 |
| Real-time notification | `@microsoft/signalr` 11 |
| Backend | ASP.NET Core Minimal APIs on .NET 10 (`net10.0`) |
| Data access | Entity Framework Core 10.0.13 with the SQL Server provider |
| Authentication | JWT Bearer 10.0.14 and ASP.NET Core Identity `PasswordHasher` |
| API documentation | `Microsoft.AspNetCore.OpenApi` 10.0.12 and Swashbuckle (Swagger) 10.3.1 |
| Logging | NLog 6.2.2 |
| Database | Microsoft SQL Server (SQL Server Express in development) |
| Frontend tests | Vitest 5 through the Angular unit-test builder |
| Tooling | Angular CLI 22.2.2, npm 11.19.0, Prettier 3.8.1 |

## Architecture

```text
Browser
  │
  │  Angular 22 SPA at http://localhost:4200
  │  HTTP requests + "Authorization: Bearer <JWT>"
  ▼
ASP.NET Core minimal API at http://localhost:5253
  │
  ├── Endpoint groups (Server/routes)
  │     /auth, /analytics, /customers, /products, /stores,
  │     /sales, /transactions, /users, /notifications
  │
  ├── Service interfaces (Server/interfaces)
  ├── Business services (Server/services)
  ├── EF Core DbContext (Server/data)
  │
  ├── JWT authentication + role checks
  ├── CORS policy for http://localhost:4200
  └── SignalR hub at /hubs/notifications
  │
  ▼
SQL Server database RetailStoreDB
```

**Backend flow.** Each file in `Server/routes` maps an endpoint group. Endpoints call a service through an interface (for example `IAnalyticsService`), and the service uses `ApplicationDbContext` to query or update SQL Server. Paginated list endpoints return a shared `PaginatedResponse<T>` shape. Most endpoint groups call `RequireAuthorization()`, so they require a valid JWT.

**Frontend flow.** A page component calls a page-level service such as `SalesService` or `UserService`. That service stores data and loading/error state in Angular signals, and calls a core HTTP service (`AnalyticsService` or `OperationsService`). A functional HTTP interceptor reads the token from `AuthService.authData` and adds the `Bearer` header. `authGuard` protects application routes, and `roleGuard` keeps non-admin users out of the Users page.

**Real-time notifications.** The client connects to the `/hubs/notifications` SignalR hub. When a notification is created, `NotificationService` emits a `ReceiveNotification` event to connected clients. The notification panel updates its list and unread count without a page refresh.

## Project Structure

```text
.
├── ClientApp/                         Angular application
│   ├── public/                        Static assets (favicon)
│   ├── src/
│   │   ├── app/
│   │   │   ├── auth/                  Login/signup page, guards, auth models and service
│   │   │   ├── core/                  HTTP services, JWT interceptor, shared models
│   │   │   ├── layout/                Sidebar, topbar and page header
│   │   │   ├── pages/
│   │   │   │   ├── components/        Dashboard, sales analytics, sales breakdown,
│   │   │   │   │                      add data, data explorer, settings, profile, 404
│   │   │   │   ├── services/          Sales, user, notification, report and toast services
│   │   │   │   └── shared/            Filter component and filter/report models
│   │   │   ├── shared/                Charts, table, modal, dialog, loading and CSV utilities
│   │   │   ├── app.config.ts          Application providers
│   │   │   ├── app.routes.ts          Route definitions
│   │   │   └── app.ts                 Root component
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── styles.css
│   ├── angular.json
│   ├── package.json
│   └── tsconfig*.json
├── Server/                            ASP.NET Core API
│   ├── data/                          ApplicationDbContext
│   ├── dtos/                          Request and response contracts
│   ├── hubs/                          SignalR notification hub
│   ├── interfaces/                    Service interfaces
│   ├── models/                        Entity and analytics models
│   ├── routes/                        Minimal API endpoint groups
│   ├── services/                      Business logic
│   ├── Properties/launchSettings.json Development launch profiles
│   ├── appsettings.json               Connection string, JWT and logging settings
│   ├── NLog.config                    NLog targets and rules
│   ├── Program.cs                     Application startup and endpoint registration
│   └── Server.csproj                  .NET 10 project file
├── demo_database/                     Database assets
│   ├── sql/                           Schema, data-quality and KPI queries
│   ├── RetailStoreDB.bak              Full sample database backup
│   ├── RetailStoreDB_minimal.bak      Smaller sample backup
│   └── retail-store-ERD.png           Entity relationship diagram
└── README.md
```

## Database

The API expects a SQL Server database with the following tables.

| Table | Purpose | Important columns |
|---|---|---|
| `DemoCustomers` | Customer profiles | `customer_id`, `first_name`, `last_name`, `email`, `city`, `signup_date`, `loyalty_tier`, `customer_segment` |
| `DemoProducts` | Products and pricing | `product_id`, `product_name`, `category`, `brand`, `unit_cost`, `unit_price`, `vat_rate` |
| `DemoStores` | Retail store locations | `store_id`, `store_name`, `city` |
| `DemoSales` | Order headers | `order_id`, `order_datetime`, `store_id`, `customer_id`, `order_channel`, `payment_method`, `order_status`, `subtotal`, `discount_total`, `vat_total`, `delivery_fee`, `total_amount` |
| `DemoTransactions` | Order line items | `order_item_id`, `order_id`, `product_id`, `quantity`, `unit_price`, `discount_amount`, `line_net_amount`, `line_vat_amount` |
| `DemoUsers` | Application accounts | `user_id`, `user_name`, `user_email`, `user_password_hash`, `user_role`, `user_signup`, `user_last_login_at`, `user_last_active_at` |
| `DemoNotifications` | In-app notifications | `notification_id`, `user_id`, `message`, `isRead`, `createdAt` |


![Retail store ERD](demo_database/retail-store-ERD.png)

**Database assets**

- `demo_database/RetailStoreDB.bak` — full sample database.
- `demo_database/sql/1.tables.sql` — schema for the five retail tables only.
- `demo_database/sql/2.null_value_checking.sql` — null checks for the source data.
- `demo_database/sql/3.duplicate_value_checking.sql` — duplicate checks for the source data.
- `demo_database/sql/4.business_sales_kpi.sql` — example KPI queries for the retail dataset.


## Prerequisites

| Requirement | Details |
|---|---|
| .NET SDK | .NET 10 SDK. The project targets `net10.0`. |
| Node.js | Angular 22 declares support for Node `^22.22.3`, `^24.15.0` or `>=26.0.0`. |
| npm | npm 11 `npm@11.19.0`. |
| SQL Server | SQL Server Express or another SQL Server instance, and SQL Server Management Studio (SSMS) for restoring the backup. |
| Git | To clone the repository. |
| Free ports | `5253` for the API and `4200` for the Angular development server. |

## Installation

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd Meena-Bazar-Retail-Store-Performance-Dashboard
```

### 2. Restore the database

Using SQL Server Management Studio:

1. Connect to your SQL Server instance.
2. Right-click **Databases** → **Restore Database…**.
3. Choose **Device** → **Add** and select `demo_database/RetailStoreDB.bak`.
4. Set the destination database name to `RetailStoreDB`.
5. Click **OK** to restore.

The `.bak` files are sample inputs; the API reads and writes the restored database. The backup was created on SQL Server 2025. If your SQL Server is older and cannot restore it, create an empty `RetailStoreDB` database, run `demo_database/sql/1.tables.sql` in it to create the retail tables. The database will start empty, so you will need to add data before the charts show results. The first account can then be created from the signup page. New accounts receive the `user` role.

### 3. Install the backend dependencies

From the repository root:

```bash
dotnet restore Server/Server.csproj
```

### 4. Install the frontend dependencies

```bash
cd ClientApp
npm install
```

## Configuration

### Backend settings

The main settings are in [`Server/appsettings.json`](Server/appsettings.json). `Server/appsettings.Development.json` contains the same development values and additional EF Core log filters. That development file is ignored by Git, so a fresh clone may not contain it; `appsettings.json` is enough to run the API.

| Setting | Current development value | Purpose |
|---|---|---|
| `ConnectionStrings:DefaultConnection` | `Server=YOUR_SERVER_NAME;Database=RetailStoreDB;Trusted_Connection=True;TrustServerCertificate=True` | Change the `Server=` value to match your SQL Server instance. |
| `Jwt:Key` | A sample signing key | Symmetric key used to sign JWTs. Replace it outside development. |
| `Jwt:Issuer` | `RetailStore` | Expected token issuer. |
| `Jwt:Audience` | `RetailStoreUsers` | Expected token audience. |
| `Jwt:ExpiresInMinutes` | `60` | Token lifetime in minutes. |
| `Logging:LogLevel` | `Information` / `Warning` filters | Built-in ASP.NET Core logging levels. |

### Frontend settings

The Angular app has no `.env` file or `environment.ts`. The API URLs are hard-coded in these files:

| File | Value |
|---|---|
| [`ClientApp/src/app/auth/services/auth-service.ts`](ClientApp/src/app/auth/services/auth-service.ts) | `http://localhost:5253/auth` |
| [`ClientApp/src/app/core/services/analytics-service.ts`](ClientApp/src/app/core/services/analytics-service.ts) | `http://localhost:5253/analytics` |
| [`ClientApp/src/app/core/services/operations-service.ts`](ClientApp/src/app/core/services/operations-service.ts) | `http://localhost:5253` |
| [`ClientApp/src/app/pages/services/notification-service.ts`](ClientApp/src/app/pages/services/notification-service.ts) | `http://localhost:5253/hubs/notifications` |

If you change the API port, update all four files. Also add the frontend origin to the CORS policy in [`Server/Program.cs`](Server/Program.cs). The current policy allows only `http://localhost:4200`.

## How to Run

> **Before running the client:** fix the compile error described in [Troubleshooting](#the-angular-client-does-not-compile). The API can be started once the database is restored.

### 1. Start the API

From the repository root:

```bash
dotnet run --project Server
```

The `http` launch profile serves the API at `http://localhost:5253`. You should see a message such as `Now listening on: http://localhost:5253`.

Useful URLs while the API is running in Development:

- Swagger UI: <http://localhost:5253/swagger>
- OpenAPI document: <http://localhost:5253/openapi/v1.json>

### 2. Start the Angular client

Open a second terminal:

```bash
cd ClientApp
npm start
```

Open <http://localhost:4200> in a browser. The Angular development server uses port 4200, which matches the API's CORS policy.

### 3. Create an account and sign in

Open the login page and switch to **Signup**. The signup form requires a name, a valid email address, a password of at least 8 characters and a matching confirmation. After signup you are signed in and taken to the dashboard.

### 4. Optional: create an admin account

Registration always creates a `user` account. There is no admin UI. To test admin features, promote an existing account in SQL Server:

```sql
UPDATE dbo.DemoUsers
SET user_role = 'admin'
WHERE user_email = 'you@example.com';
```

Sign out and sign in again so the new role is included in the JWT.

## Available Commands

### Backend

Run these from the repository root.

| Command | Description |
|---|---|
| `dotnet restore Server/Server.csproj` | Restore NuGet packages. |
| `dotnet build Server/Server.csproj` | Build the API. |
| `dotnet run --project Server` | Run the API using the `http` profile at `http://localhost:5253`. |
| `dotnet run --project Server --launch-profile https` | Run the `https` profile, which also exposes `https://localhost:7049`. |

The Angular client is configured for the `http` profile. If you use the `https` profile, update the client API URLs and trust the ASP.NET Core development certificate.

### Frontend

Run these from `ClientApp/`.

| Command | Description |
|---|---|
| `npm install` | Install dependencies. |
| `npm start` | Run `ng serve` at `http://localhost:4200`. |
| `npm run build` | Create a production build in `ClientApp/dist/`. |
| `npm run watch` | Build in development configuration and watch for changes. |
| `npm test` | Run the Angular unit tests with Vitest. |
| `npm run ng -- <args>` | Run Angular CLI commands through npm. |

## Usage

### Sign in and dashboard

After login, `/dashboard` shows:

- Entity cards: total customers, products, stores and orders.
- KPI cards: total sales, transactions, average basket value and average daily sales.
- A trend chart that switches between daily, monthly and yearly data.
- A paginated product sales ranking, a category donut chart and a brand ranking.
- **Refresh** reloads the dashboard data.
- **Export** downloads a consolidated CSV report.

### Sales Analytics

Open **Sales Analytics** from the sidebar. The page supports:

- Time ranges: All, Today, Last 7 Days, Last 30 Days or a custom range.
- A store selector.
- KPI cards for the selected range.
- A daily sales trend, a paginated product ranking and a category donut chart.
- A CSV export that includes the selected store and date range.

### Sales Breakdown

**Sales Breakdown** shows the category, store and product views for a date range. The page includes a category bar chart, a store donut chart, a product ranking and a paginated store × category table. The export contains the category, store and product sections.

### Add Data

**Add Data** has three tabs:

- **Customer** — first name, last name, email and city.
- **Product** — product name, category, brand, unit cost, unit price and VAT rate.
- **Store** — store name and city.

The server generates IDs (`CUST00001`, `P00001`, `ST001`), sets new customers to the Bronze tier and the New Customer segment, saves the record and redirects to the matching Data Explorer page. A notification is created for the signed-in user.

### Data Explorer

The **Data Explorer** menu opens separate pages for Customers, Products, Stores, Orders, Transactions and Users (`/data-explorer/<type>`).

- Tables use server-side search and pagination (10 rows per page), with click-to-sort columns applied to the current page.
- The edit button opens a form with the fields allowed for that record type.
- The delete button asks for confirmation.
- **Users** is visible only to admins and is protected by `roleGuard`.
- In the UI, a normal `user` can update customers and orders; admins can update every table. Delete actions and the Users page are admin-only in the UI.
- Updates and deletes create notifications for the signed-in user.

### Settings

**Settings** lets the signed-in user update their name and email address. The form includes current password, new password and confirmation fields; the new password must be at least 8 characters and match the confirmation. The user role is read-only on this page.

### Notifications

The bell icon in the topbar opens the notification panel. It shows the latest 20 notifications and an unread count. Clicking an unread notification marks it as read. New notifications arrive over SignalR without a page refresh.

### CSV reports

The Dashboard, Sales Analytics and Sales Breakdown pages can export CSV files. The files use UTF-8 with a byte-order mark, and include a generated date. Example filenames:

- `sales_overview_2025-12-30.csv`
- `sales_report_all_stores_2025-12-30.csv`
- `sales_breakdown_2025-12-30.csv`

## API Reference

The API is a JSON REST API. The base URL in development is `http://localhost:5253`.

### Conventions

- Every API group except `/auth` calls `RequireAuthorization()`, so `/auth/register` and `/auth/login` are the only anonymous REST endpoints. Authenticated requests use `Authorization: Bearer <token>`.
- Paginated list endpoints return this shape:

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

- For `/stores/search`, `/sales/search` and `/transactions/search`, `pageNumber` and `pageSize` are required query parameters.
- Common status codes are `200` (success), `201` (created), `204` (deleted/updated with no body), `400` (invalid input), `401` (missing or invalid token), `403` (not allowed), `404` (not found) and `409` (conflict, such as a duplicate email).

Swagger is the live source of truth while the API is running: <http://localhost:5253/swagger>.

### Authentication

| Method | Endpoint | Notes |
|---|---|---|
| `POST` | `/auth/register` | Body: `user_name`, `user_email`, `password`. Returns a JWT and user details. A duplicate email returns `409`. |
| `POST` | `/auth/login` | Body: `user_email`, `password`. Returns a JWT and user details. Invalid credentials return `401`. |

Example login:

```bash
curl -X POST http://localhost:5253/auth/login \
  -H "Content-Type: application/json" \
  -d '{"user_email":"you@example.com","password":"your-password"}'
```

The response has this shape:

```json
{
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOi...",
    "userId": "U00001",
    "userName": "Your Name",
    "userEmail": "you@example.com",
    "role": "user",
    "expiresAt": "2026-11-26T18:00:00"
  }
}
```

Use the token in later requests:

```bash
curl http://localhost:5253/analytics/kpis \
  -H "Authorization: Bearer <token>"
```

In Windows PowerShell, use `curl.exe` for these examples, or use `Invoke-RestMethod` with an `Authorization` header.

### Analytics

All analytics endpoints require authentication.

| Method | Endpoint | Notes |
|---|---|---|
| `GET` | `/analytics/entitycount` | Counts of customers, products, distinct categories, stores and orders. |
| `GET` | `/analytics/kpis` | Total sales, transactions, average basket value and average daily sales. Completed orders only. |
| `GET` | `/analytics/kpis/filtered?startDate&endDate&storeId` | Same KPIs for a date range and optional store. Completed orders only. |
| `GET` | `/analytics/stores?startDate&endDate` | Sales and transaction totals per store. Includes all order statuses. |
| `GET` | `/analytics/products?pageNumber&pageSize&startDate&endDate` | Paginated product sales. Includes all order statuses. |
| `GET` | `/analytics/categories?startDate&endDate` | Category sales. Completed orders only. |
| `GET` | `/analytics/brands` | Brand sales. Includes all order statuses. |
| `GET` | `/analytics/store-category?pageNumber&pageSize&storeId&startDate&endDate` | Paginated store × category sales. Completed orders only. |
| `GET` | `/analytics/store-product?pageNumber&pageSize&storeId&startDate&endDate` | Paginated store × product sales. Completed orders only. |
| `GET` | `/analytics/daily-trend` | Daily sales totals. Completed orders only. |
| `GET` | `/analytics/monthly-trend` | Monthly sales totals. Includes all order statuses. |
| `GET` | `/analytics/yearly-trend` | Yearly sales totals. Includes all order statuses. |
| `GET` | `/analytics/daily-sales/filtered?startDate&endDate&storeId` | Daily sales per store in a date range. Completed orders only. |
| `GET` | `/analytics/store-category/filtered?startDate&endDate&storeId` | Store × category sales in a date range. Completed orders only. |

For `/analytics/products`, `/analytics/store-category` and `/analytics/store-product`, `pageNumber` and `pageSize` are required. For the filtered endpoints, `startDate` and `endDate` are required.

### Customers, Products and Stores

All endpoints in these groups require authentication.

**Customers — `/customers`**

| Method | Endpoint | Notes |
|---|---|---|
| `GET` | `/customers?pageNumber=1&pageSize=10` | Paginated list. `pageSize` is capped at 100. |
| `GET` | `/customers/{customer_id}` | One customer. |
| `GET` | `/customers/search?searchTerm&pageNumber&pageSize` | Search across customer fields. |
| `POST` | `/customers` | Create a customer. The server assigns `customer_id`. |
| `PUT` | `/customers/{customer_id}` | Update a customer. The body `customer_id` must match the URL. |
| `DELETE` | `/customers/{customer_id}` | Delete a customer. |

**Products — `/products`**

| Method | Endpoint | Notes |
|---|---|---|
| `GET` | `/products?pageNumber=1&pageSize=10` | Paginated list. |
| `GET` | `/products/{product_id}` | One product. |
| `GET` | `/products/search?searchTerm&pageNumber&pageSize` | Search across product fields. |
| `POST` | `/products` | Create a product. The server assigns `product_id`. |
| `PUT` | `/products/{product_id}` | Update a product. The body `product_id` must match the URL. |
| `DELETE` | `/products/{product_id}` | Delete a product. |

**Stores — `/stores`**

| Method | Endpoint | Notes |
|---|---|---|
| `GET` | `/stores` | All stores, without pagination. Used by the filter dropdown. |
| `GET` | `/stores/paginated?pageNumber=1&pageSize=10` | Paginated list. |
| `GET` | `/stores/{store_id}` | One store. |
| `GET` | `/stores/search?searchTerm&pageNumber&pageSize` | Search stores. `pageNumber` and `pageSize` are required here. |
| `POST` | `/stores` | Create a store. The server assigns `store_id`. |
| `PUT` | `/stores/{store_id}` | Update a store. The body `store_id` must match the URL. |
| `DELETE` | `/stores/{store_id}` | Delete a store. |


**Orders — `/sales`**

| Method | Endpoint | Notes |
|---|---|---|
| `GET` | `/sales?pageNumber=1&pageSize=10` | Paginated order list. |
| `GET` | `/sales/{order_id}` | One order. |
| `GET` | `/sales/search?searchTerm&pageNumber&pageSize` | Search orders. |
| `POST` | `/sales` | Create an order. The caller supplies `order_id`. |
| `PUT` | `/sales/{order_id}` | Update store, customer, channel, payment method and status. |
| `DELETE` | `/sales/{order_id}` | Delete an order. |

**Order line items — `/transactions`**

| Method | Endpoint | Notes |
|---|---|---|
| `GET` | `/transactions?pageNumber&pageSize` | Paginated list. Both query parameters are required. |
| `GET` | `/transactions/{order_item_id}` | One line item. |
| `GET` | `/transactions/search?searchTerm&pageNumber&pageSize` | Search line items. |
| `POST` | `/transactions` | Create a line item. The caller supplies `order_item_id`. |
| `PUT` | `/transactions/{order_item_id}` | Update order, product, quantity, unit price and discount. |
| `DELETE` | `/transactions/{order_item_id}` | Delete a line item. |

### Users and Notifications

All endpoints in these groups require authentication.

**Users — `/users`**

| Method | Endpoint | Notes |
|---|---|---|
| `GET` | `/users?pageNumber=1&pageSize=10` | Paginated user list. Admin only. |
| `GET` | `/users/{user_id}` | One user. The user can read their own record; admins can read any record. |
| `GET` | `/users/search?searchTerm&pageNumber&pageSize` | Search users. Admin only. |
| `PUT` | `/users/{user_id}` | Update name, email and optionally password. Users can update themselves; only admins can change roles. |
| `DELETE` | `/users/{user_id}` | Delete a user. Admin only. |

**Notifications — `/notifications`**

| Method | Endpoint | Notes |
|---|---|---|
| `GET` | `/notifications` | Latest 20 notifications with the user's name. |
| `POST` | `/notifications` | Body: `user_id`, `message`, `isRead`. Creates a notification and broadcasts it over SignalR. |
| `PUT` | `/notifications/{notification_id}` | Mark a notification as read. |

### SignalR hub

- URL: `http://localhost:5253/hubs/notifications`
- Server-to-client event: `ReceiveNotification`
- The client starts the connection from the topbar and reconnects automatically.
- The hub is mapped without `RequireAuthorization()` in the current code, so it does not require a token.

## Troubleshooting

### The API cannot connect to SQL Server

Check that SQL Server is running and that the instance name in `ConnectionStrings:DefaultConnection` is correct. The default value uses the `INTERN-IT\SQLEXPRESS` instance and Windows authentication, so the account running `dotnet run` must have access to `RetailStoreDB`.

### Browser shows a CORS error

The API allows only `http://localhost:4200`. Start the Angular development server on port 4200, or update the `AllowFrontend` policy in [`Server/Program.cs`](Server/Program.cs) and the hard-coded API URLs described in [Configuration](#configuration).

### API returns `401 Unauthorized`

- Make sure the request includes `Authorization: Bearer <token>`.
- Tokens expire after 60 minutes. Sign in again to get a new one.
- If you changed `Jwt:Key`, old tokens are no longer valid.
- If you promoted an account to admin, sign out and sign in again so the role claim is refreshed.

### Swagger returns 404

Swagger and the OpenAPI document are mapped only when the environment is `Development`. Run the API with the `http` or `https` launch profile, or set `ASPNETCORE_ENVIRONMENT=Development`.

### `npm start` reports an unsupported Node.js version

Install a supported Node.js version: 22.22.3+ (22.x), 24.15.0+ (24.x) or 26+.

### Charts are empty or the date filter shows no data

- Confirm the database contains rows in `DemoSales` and `DemoTransactions`.
- The UI date ranges are anchored to 30 December 2025 (see [Known Limitations](#known-limitations)). Choose a custom range that overlaps the sample data.
- On Sales Analytics, choosing **All Stores** sends `ST001` rather than querying every store. Select a specific store to see that store's data.

### Notifications do not appear

- Confirm the API is running on port 5253.
- Check the browser console for a SignalR connection error and confirm that `http://localhost:5253/hubs/notifications` is reachable.
- Confirm the `DemoNotifications` table exists.

### Warning about the HTTPS port

The `http` launch profile does not configure an HTTPS port. ASP.NET Core may log a warning that it could not determine the HTTPS port for redirection. This is expected in development; the Angular client calls the HTTP URL.

## Known Limitations

- **Manual database setup.** There are no EF Core migrations, and the bundled backups do not include the authentication or notification tables.
- **Manual admin promotion.** Registration always creates a `user`; there is no API or UI for assigning the admin role.
- **Development secrets.** `appsettings.json` contains a sample JWT signing key and a local connection string. Replace them and use environment variables or a secret store before deploying.

## Contributing

There is no `CONTRIBUTING.md` yet. If you want to contribute:

1. Create a feature branch from `develop`.
2. Keep changes focused and follow the existing folder structure.
3. Build the API with `dotnet build Server/Server.csproj`.
4. Fix and verify the Angular build, then run `npm test` from `ClientApp/` (the specs are mostly placeholders).
5. Follow the existing formatting. The client uses `.editorconfig` and `.prettierrc`.
6. Update this README when you change configuration, commands or API behavior.
7. Do not commit local secrets or `Server/appsettings.Development.json`, which is ignored by Git.

## License

No `LICENSE` file is present in this repository, so no license is declared. Add a license before distributing or reusing the code outside this project.
