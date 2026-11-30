# Secure Note-Taking Application
## System Architecture

### 1. Architecture Overview

The application follows a **Modular Layered Architecture** using Node.js, Express.js, TypeScript and MongoDB.

The system has three main layers:

- **Frontend:** React handles user interaction and displays application data.
- **Backend:** Express.js manages API requests, authentication, authorization, validation and business logic.
- **Database:** MongoDB stores user accounts, notes and posts, with Mongoose managing schemas and database operations.

The frontend communicates with the backend through REST APIs over HTTPS. All database operations are handled by the backend.

### 2. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Backend | Node.js, Express.js v5 |
| Language | TypeScript |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT + HTTP-only cookies |
| Validation | Zod |
| Password hashing | bcrypt |
| Package manager | pnpm |
| API testing | Postman |
| Version control | Git, GitHub |
| Backend deployment | Render |
| Frontend deployment | Vercel |

### 3. Backend Architecture

The backend uses a modular structure to keep different responsibilities separate.

```text
src/
├── config/          # Database connection and env validation
├── middlewares/     # Auth guard and global error handler
├── models/          # Mongoose schemas (User, Note, Post)
├── modules/
│   ├── auth/        # Register, login, logout (controller, service, routes, validation)
│   ├── note/        # Note CRUD (controller, service, routes, validation)
│   ├── post/        # Post CRUD + aggregation (controller, service, routes, validation)
│   ├── profile/     # User profile view/update (controller, service, routes, validation)
│   └── admin/       # Admin-only management (controller, service, routes, validation)
├── scripts/
│   └── seedAdmin.ts # Initial admin seed script
├── types/           # Express type augmentations
├── utils/           # AppError, asyncHandler, JWT, cookie, password helpers
├── app.ts           # Express app setup (middleware, routes)
└── server.ts        # HTTP server entry point

dist/                # Compiled JavaScript output (TypeScript build)
.env.example         # Environment variable template
tsconfig.json        # TypeScript compiler configuration
package.json
```

Each layer has a specific responsibility:

- **Modules:** Each feature (auth, note, post, profile, admin) is self-contained with its own routes, controller, service and validation.
- **Middlewares:** Handle authentication, role-based authorization and global error handling.
- **Models:** Define database schemas and indexes.
- **Utils:** Shared helpers — JWT signing/verification, password hashing, cookie management and error classes.
- **Config:** Manage database connection and environment variable validation.

This structure provides separation of concerns without introducing unnecessary architectural complexity.

### 4. Database Design

The application will use three main collections.

| Collection | Main fields |
|---|---|
| Users | name, email, password, role, interests, status |
| Notes | userId, title, content |
| Posts | userId, title, content |

Notes and posts will be stored separately from user documents. Both collections will reference their respective owners through `userId`.

This approach allows independent retrieval, pagination and management of notes and posts.

### 5. Authentication and Authorization

Authentication will use JWT stored in HTTP-only cookies.

Public visitors can register using their own email address and password. The backend will validate the information, hash the password and automatically assign the `user` role.

The initial administrator will be created through a secure seed process. Administrators can also create accounts by providing an initial password.

For protected requests, the backend will:

1. Verify the JWT signature and expiration.
2. Retrieve the current user from MongoDB.
3. Check account status.
4. Apply the appropriate role and permission checks.

Role-based authorization and resource ownership will be handled separately. Users can manage only their own notes and posts, while administrators can view everyone's notes without modifying other users' notes.

HTTP-only cookies will use appropriate Secure and SameSite settings. CSRF protection and restrictive CORS configuration will be implemented, particularly because the frontend and backend will use separate hosting platforms.

### 6. User Account Management

User deletion will be implemented through account deactivation rather than permanent deletion.

Deactivated accounts will no longer be able to authenticate, but their existing notes and posts will be retained. Their historical records will remain accessible to administrators, and their public posts will remain visible.

Administrators will be able to reactivate deactivated accounts.

The system will also prevent the accidental deactivation or demotion of the last active administrator.

### 7. API and Aggregation Design

The API will be organized into authentication, user, note, admin and post modules.

All list endpoints will support validated pagination, using a default page size of 10 and a maximum of 100 records.

Two aggregation operations require particular attention:

**Interest-based user grouping**

The backend will group active users according to their interests using `$match`, `$unwind`, `$group`, `$sort` and `$facet` where appropriate.

Pagination will apply to the interest groups, with all matching users included in each group. The operation will use exactly one `User.aggregate()` call.

**User-specific posts**

The backend will retrieve a user's posts through a single aggregation pipeline containing `$lookup`, connecting `Users._id` with `Posts.userId`. Post pagination and total-count calculation will remain within the pipeline.

Neither operation will use separate collection queries to assemble its results.

### 8. Database Indexing

Custom indexes will be defined using Mongoose's `schema.index()` method.

The initial indexing strategy is:

| Collection | Index | Purpose |
|---|---|---|
| Users | Unique `email` | Login and duplicate prevention |
| Notes | `{ userId: 1, _id: -1 }` | User-specific note listing |
| Posts | `{ userId: 1, _id: -1 }` | User-specific post retrieval and `$lookup` |

MongoDB's existing `_id` index will be used for direct document lookups.

Indexes will be evaluated using `explain("executionStats")`. Additional indexes will only be introduced when justified by actual query requirements.

### 9. Frontend and Deployment

The React frontend will provide registration, login, note management, public posts and administrative dashboards.

The backend will remain responsible for all security and permission enforcement. Frontend route protection will only improve the user experience.

The production environment will use:

- **Vercel:** React frontend.
- **Render:** Express backend.
- **MongoDB Atlas:** Database.

Environment variables will be used for database credentials, JWT secrets and deployment configuration. Production communication will use HTTPS, with appropriate CORS and cookie settings.

### 10. Development Approach

Development will proceed module by module, with each feature tested before moving to the next.

The implementation will prioritize authentication, authorization, database integrity, aggregation requirements, pagination and indexing before frontend improvements.

Postman and automated tests will be used to verify functionality, security and API behaviour. The final application must work in both local and deployed environments.

---

**End of Architecture Document**