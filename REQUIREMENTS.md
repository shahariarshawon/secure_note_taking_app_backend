# Secure Note-Taking Application
## Software Requirements Specification

**Project:** Secure Note-Taking Application  
**Document:** Requirements Specification  
**Status:** Finalized for Development

## 1. Project Overview

The objective of this project is to develop a secure note-taking application with a RESTful backend API and a functional frontend. The application will support user authentication, role-based access control, personal note management, administrative user management, and public post functionality.

The backend will be developed using Node.js and Express.js, with MongoDB as the database and Mongoose for database operations. JWT will be used for authentication, and passwords will be securely hashed before storage.

The primary focus of the project is backend functionality, security, database indexing, aggregation pipelines, and API optimization. The frontend will provide the necessary interface to demonstrate and interact with the backend features.

## 2. User Roles and Permissions

The application will support two roles: **User** and **Admin**.

### 2.1 User

An authenticated user will be able to:

- Register and log in.
- View and update permitted personal profile information.
- Create, view, update, and delete their own notes.
- Manage their own interests.
- Create public posts.
- View publicly available posts.
- Update and delete their own posts.

Users will not be allowed to access administrative functionality or other users' private notes.

### 2.2 Admin

The Admin role will inherit all User permissions and additionally allow administrators to:

- Create, view, update, and delete user accounts.
- List all registered users.
- Assign or modify user roles.
- View all users' notes.
- View users grouped by their interests.

Administrators will have read-only access to notes belonging to other users. They will retain full CRUD permissions over their own notes.

## 3. Functional Requirements

### 3.1 Authentication and Authorization

- The application must support user registration and login.
- Passwords must be hashed using bcrypt before being stored.
- Successful login must generate a signed JWT with an appropriate expiration time.
- Protected endpoints must verify the JWT before processing requests.
- Role-based middleware must restrict administrative operations to authorized administrators.
- Public registration must always assign the `user` role. Users must not be able to register themselves as administrators.
- The initial administrator account must be created through a secure seed process using environment-based credentials.
- Users must not be able to modify their own roles through profile updates.

### 3.2 User and Profile Management

- Users must be able to retrieve and update their permitted profile information.
- User profiles must contain an array of interests, such as `chess`, `reading`, or `photography`.
- Users must be able to update their own interests.
- Administrators must be able to create, list, update, and delete user accounts.
- Administrators must be able to change user roles.
- User listing endpoints must support pagination.

### 3.3 Note Management

Authenticated users must be able to perform the following operations on their own notes:

- Create a note.
- Retrieve a list of their notes.
- Retrieve an individual note.
- Update an existing note.
- Delete a note.

Each note must be associated with its owner through a user reference.

The backend must verify ownership before allowing a user to access, update, or delete a note.

Administrators must be able to view all users' notes through a separate administrative endpoint. This access will be read-only for notes belonging to other users.

Both personal and administrative note-listing endpoints must support pagination.

### 3.4 Public Post Management

The application will include a separate Posts collection.

- Authenticated users must be able to create posts.
- All visitors, including unauthenticated users, must be able to view public posts.
- Users must be able to update and delete their own posts.
- Users must not be able to modify or delete posts belonging to others.
- Administrators will have the same post permissions as ordinary users.

The application must provide an endpoint to retrieve posts belonging to a particular user using a single MongoDB aggregation pipeline containing a `$lookup` stage.

This operation must not depend on separate collection queries to assemble the result.

### 3.5 User Grouping by Interests

The application must provide an administrative view that groups registered users according to their interests.

For example, users interested in chess must appear under the Chess group, while users interested in reading must appear under the Reading group.

A user with multiple interests must appear in every relevant group.

This functionality must be implemented using exactly one `User.aggregate()` call. No separate `find()`, `countDocuments()`, or other collection methods may be used to construct the result.

Pagination and any required pagination metadata must be handled within the same aggregation pipeline.

## 4. Database Requirements

The application will use MongoDB with Mongoose and maintain three primary collections.

| Collection | Main fields |
|---|---|
| Users | `_id`, `name`, `email`, `password`, `role`, `interests`, `createdAt`, `updatedAt` |
| Notes | `_id`, `userId`, `title`, `content`, `createdAt`, `updatedAt` |
| Posts | `_id`, `userId`, `title`, `content`, `createdAt`, `updatedAt` |

The `userId` field in the Notes and Posts collections will reference the corresponding user document.

Notes and posts will be maintained separately from user profiles to allow independent retrieval, management, and pagination.

Mongoose timestamps will be enabled where appropriate.

## 5. Database Indexing and Optimization

Database indexes must be created using the Mongoose `schema.index()` method so that their definitions are clearly visible during code review.

Only indexes that are necessary to support the application's actual queries and constraints should be implemented.

The initial indexing strategy will include:

| Collection | Proposed index | Purpose |
|---|---|---|
| Users | `{ email: 1 }` (unique) | Login and duplicate-email prevention |
| Notes | `{ userId: 1, _id: -1 }` | User-specific note retrieval and pagination |
| Posts | `{ userId: 1, _id: -1 }` | User-specific post retrieval and `$lookup` support |

MongoDB's default `_id` index will be used for direct document lookups. It will not be recreated.

The interest-grouping aggregation will be evaluated separately because a full-collection grouping operation may still require scanning user documents.

Index effectiveness will be examined using MongoDB's `explain("executionStats")` functionality.

No additional indexes will be introduced without a clear query-based justification.

## 6. API Pagination Requirements

All REST API list operations must support pagination.

The following initial defaults will be used:

- Default page: `1`
- Default limit: `10`
- Maximum limit: `100`
- Invalid, zero, and negative pagination values must be rejected.
- Results must use a deterministic sorting order.

Pagination must be supported for:

- User listings.
- Personal note listings.
- Administrative note listings.
- Public post listings.
- User-specific post retrieval.
- Grouped-interest results.

For the two required aggregation scenarios, pagination must be implemented within the respective aggregation pipeline.

## 7. Security and Input Validation

The application must implement appropriate security and validation measures.

### Required validation

- Validate email formats and enforce unique email addresses.
- Enforce minimum password requirements.
- Validate MongoDB ObjectId parameters.
- Validate note and post titles and content.
- Validate user roles and interest values.
- Validate pagination parameters.
- Prevent unauthorized access to other users' resources.
- Prevent users from modifying restricted fields, particularly their roles.
- Ensure password hashes and sensitive information are excluded from API responses.
- Use centralized error handling and appropriate HTTP status codes.

### Additional security measures

The following measures will also be implemented where appropriate:

- Rate limiting for authentication endpoints.
- Helmet for HTTP security headers.
- Restrictive CORS configuration.
- Request body size limits.
- Protection against NoSQL injection.
- Secure environment variable management.
- HTTPS for production deployment.
- Safe error responses without exposing internal stack traces.
- Protection against accidental deletion or demotion of the last active administrator.

## 8. Non-Functional Requirements

The application must meet the following quality requirements:

- **Security:** Authentication, authorization, password protection, and resource ownership must be enforced on the backend.
- **Performance:** Database queries must use appropriate indexes and pagination.
- **Maintainability:** The backend must follow a clear, modular structure with separated responsibilities.
- **Reliability:** Errors and invalid requests must be handled consistently.
- **Scalability:** Notes and posts must be stored independently to support future growth.
- **Usability:** The frontend must provide a straightforward interface for the application's main features.
- **Deployment:** Both frontend and backend must be accessible through their respective live URLs.

## 9. Technology Stack and Deployment

| Component | Technology |
|---|---|
| Backend | Node.js, Express.js v5 |
| Language | TypeScript |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT + HTTP-only cookies |
| Validation | Zod |
| Password hashing | bcrypt |
| Package manager | pnpm |
| Frontend | React |
| API testing | Postman |
| Database inspection | MongoDB Compass |
| Version control | Git and GitHub |
| Database hosting | MongoDB Atlas |
| Backend hosting | Render |
| Frontend hosting | Vercel |

Environment-specific credentials and secrets must be stored securely and must not be committed to GitHub.

## 10. Acceptance Criteria

The project will be considered complete when the following conditions are satisfied:

1. Users can register and log in securely.
2. Passwords are hashed and JWT authentication works correctly.
3. Role-based access control prevents unauthorized administrative access.
4. Users can perform CRUD operations only on their own notes.
5. Administrators can manage users and view all users' notes without modifying other users' notes.
6. User interests can be maintained and users can be grouped by interests.
7. Interest grouping uses exactly one `User.aggregate()` call, including pagination.
8. Posts are publicly readable and users can manage their own posts.
9. Retrieving a particular user's posts uses a single aggregation pipeline with `$lookup`.
10. Every list operation supports pagination.
11. Necessary indexes are defined using `schema.index()` and their effectiveness is verified.
12. Additional security and input validation measures are implemented.
13. The frontend and backend are deployed and their integration is verified.
14. The application can run locally and can be demonstrated during the technical interview.

## 11. Project Scope Limitations

The project will focus on the requirements specified in the technical assignment.

Features such as email verification, password recovery, multi-factor authentication, refresh-token rotation, real-time collaboration, and file attachments are outside the initial scope unless explicitly requested or time permits after completing the mandatory requirements.

## 12. Submission Requirements

The completed project must be submitted by replying to all recipients in the original assignment email.

The submission must contain:

- Frontend GitHub repository URL.
- Backend GitHub repository URL.
- Live frontend website URL.
- Live backend API URL, where applicable.

The development environment must remain functional so that the application can be demonstrated locally during the technical interview.