# Melio

A web application for managing personal medical documents.
The name comes from Latin *melio* — "I improve".

Users upload medical documents and receive them automatically categorized,
with plain-language summaries of the medical terminology.

---

## Repository Structure

```
melio/
├── src/              React frontend
├── MelioServer/      ASP.NET Core backend
│   ├── Melio.API/    Controllers and configuration
│   ├── Melio.BLL/    Business logic and DTOs
│   └── Melio.DAL/    Entities and data access
└── README.md
```

---

## Tech Stack

**Frontend:** React, Vite, Tailwind CSS, Cloudinary, Google Gemini

**Backend:** ASP.NET Core Web API (.NET 8), Entity Framework Core 8, SQL Server 2022

---

## Architecture

Three layers, each depending only on the one below it through interfaces
registered with dependency injection:

```
Melio.API  →  Melio.BLL  →  Melio.DAL  →  SQL Server
```

Controllers stay thin. Business rules and validation live in the BLL.
The DAL contains queries only.

Errors are handled centrally by `ErrorHandlingMiddleware`, which maps
custom exceptions to the correct HTTP status codes. All database calls
are asynchronous.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/Documents` | List documents, optional `type` filter |
| GET | `/api/Documents/{id}` | Get a single document |
| POST | `/api/Documents` | Create a document |
| PUT | `/api/Documents/{id}` | Update a document |
| DELETE | `/api/Documents/{id}` | Delete a document |

The same operations are available under `/api/Doctors`.
All endpoints take `userId` as a query parameter — authentication is not
yet implemented.

Interactive documentation at `/swagger` when running in development.

---

## Getting Started

**Requirements:** .NET 8 SDK, SQL Server, Node.js 18+

**Backend**

1. Open `MelioServer/MelioServer.slnx` in Visual Studio
2. Adjust the connection string in `Melio.API/appsettings.json` if needed
   (SQL Server Express users: change the server to `localhost\\SQLEXPRESS`)
3. Run `Update-Database` in the Package Manager Console
4. Start the API — Swagger opens automatically

**Frontend**

```bash
npm install
npm run dev
```

Runs at `http://localhost:5173`, the origin allowed by the API's CORS policy.

---

## Authors

Tehila Hadad, Tamar Bar Hanin, Hedva Okanin