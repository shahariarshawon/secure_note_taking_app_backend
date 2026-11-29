# Secure Note-Taking Application --- Requirements

**Document:** `requirement.md`\
**Status:** Approved project scope and working assumptions\
**Purpose:** Technical interview assignment

## 1. Project Overview

Build a secure REST API and a minimal functional frontend for a
note-taking platform. The backend must use **Node.js, Express, MongoDB,
Mongoose and JWT**. The application supports user and admin roles,
private notes, public posts, interest-based user grouping, pagination,
and efficient database queries.

The main evaluation priorities are backend correctness, security,
role-based access control, MongoDB aggregation, and a justified indexing
strategy. Frontend appearance is secondary.

## 2. Roles and Permissions

  ------------------------------------------------------------------------
  Capability          Guest               User                Admin
  ------------ ------------------- ------------------- -------------------
  Register /           Yes                 Yes                 Yes
  log in                                               

  Read public          Yes                 Yes                 Yes
  posts                                                

  Create notes         No                  Own                 Own

  List, read,          No                  Own                 Own
  update and                                           
  delete notes                                         

  View all             No                  No                  Yes
  users /                                              
  individual                                           
  user records                                         

  Create,              No                  No                  Yes
  update and                                           
  delete user                                          
  accounts                                             

  Assign or            No                  No                  Yes
  change user                                          
  roles                                                

  View all             No                  No          Yes (read-only for
  users' notes                                         other users' notes)

  Manage own           No                  Yes                 Yes
  interests                                            

  Create posts         No                  Yes                 Yes

  Update or            No                  Own                 Own
  delete posts                                         

  View users           No                  No                  Yes
  grouped by                                           
  interests                                            
  ------------------------------------------------------------------------

**Permission rules**

-   Public registration always creates a `user` account. A registrant
    cannot choose or submit an admin role.
-   Admin inherits all User capabilities.
-   Admin can view every user's notes but cannot update or delete
    another user's notes.
-   Admin can create, update, delete and list user accounts, including
    changing roles.
-   Only the owner can update or delete a post. Posts are publicly
    readable.
-   The interest-grouped user view is admin-only by default because it
    exposes profile information.
-   No user may change their own role through profile update or other
    user-controlled input.

## 3. Functional Requirements

### 3.1 Authentication and Profiles

-   **FR-01 --- Registration:** Allow public user registration with
    validated name, email and password. Enforce unique email addresses
    and hash passwords before storage.
-   **FR-02 --- Login:** Verify credentials and issue a signed JWT with
    an expiry.
-   **FR-03 --- Protected access:** Require a valid JWT for protected
    operations and enforce permissions on the server.
-   **FR-04 --- Profile:** An authenticated user can retrieve and update
    their own permitted profile fields, including interests. Role
    changes are excluded from self-service profile updates.
-   **FR-05 --- Admin bootstrap:** Create the initial administrator
    through a secure seed/bootstrap process. Credentials must come from
    environment variables or another secure secret source; never
    hard-code a default password or commit secrets. Hash the password
    and make the process safe to run intentionally without creating
    duplicate administrators.

### 3.2 Notes

-   **FR-06 --- Note CRUD:** Authenticated users can create, list,
    retrieve, update and delete their own notes.
-   **FR-07 --- Ownership:** A user must not read, update or delete
    another user's note, even if the note ID is known.
-   **FR-08 --- Admin note view:** Admin can list and retrieve all
    users' notes. This permission is read-only for notes owned by other
    users; admin can still manage their own notes.
-   **FR-09 --- Pagination:** User note lists and admin all-note lists
    must be paginated.

### 3.3 User Administration

-   **FR-10 --- User management:** Admin can create, list, retrieve,
    update and delete user accounts.
-   **FR-11 --- Role management:** Admin can assign or change roles.
    Public registration and ordinary profile updates cannot grant admin
    privileges.
-   **FR-12 --- Pagination:** Admin user lists must be paginated.

### 3.4 Interests Aggregation

-   **FR-13 --- Interests:** Store each user's interests as an array of
    values. Users can update their own interests.
-   **FR-14 --- Group users:** Provide an admin-only view that groups
    users by each interest. A user with multiple interests appears in
    each applicable group.
-   **FR-15 --- Exact aggregation constraint:** Implement this scenario
    with exactly **one `User.aggregate()` call**. Do not use separate
    `find()`, `countDocuments()` or other collection methods to assemble
    the result.
-   **FR-16 --- Aggregation pagination:** Apply pagination to the
    grouped-interest results inside that same aggregation pipeline. Any
    required pagination metadata must also be calculated within the
    pipeline rather than by a separate query.

### 3.5 Public Posts and `$lookup`

-   **FR-17 --- Post CRUD:** Authenticated users can create, retrieve,
    update and delete their own posts.
-   **FR-18 --- Public visibility:** Anyone, including unauthenticated
    visitors, can read posts. Only an authenticated owner can update or
    delete a post.
-   **FR-19 --- User posts aggregation:** Provide an endpoint to
    retrieve posts belonging to a specified user using one aggregation
    pipeline containing a `$lookup` stage. Do not assemble the result
    using separate collection queries.
-   **FR-20 --- Post pagination:** Public post lists and user-specific
    post results must support pagination. For user-specific results,
    pagination must be implemented within the aggregation pipeline.

### 3.6 API Behaviour

-   **FR-21 --- Consistent responses:** Use appropriate HTTP status
    codes and a consistent JSON response/error structure.
-   **FR-22 --- Validation:** Validate request bodies, route parameters,
    IDs, roles and query parameters before database operations.
-   **FR-23 --- List operations:** Every REST API list endpoint must
    support pagination, including notes, users, posts, admin notes and
    grouped-interest results.

## 4. Data Model

Use three primary Mongoose collections:

  -----------------------------------------------------------------------
  Collection              Main fields             Relationship
  ----------------------- ----------------------- -----------------------
  `Users`                 `_id`, `name`, `email`, One user has many notes
                          `password`, `role`,     and posts
                          `interests`, timestamps 

  `Notes`                 `_id`, `userId`,        `userId` references
                          `title`, `content`,     `Users._id`
                          timestamps              

  `Posts`                 `_id`, `userId`,        `userId` references
                          `title`, `content`,     `Users._id`
                          timestamps              
  -----------------------------------------------------------------------

Notes and posts are separate collections so they can grow and be queried
independently. Do not return password hashes in API responses. Use
Mongoose timestamps where appropriate.

## 5. Pagination Standard

All list endpoints must accept validated `page` and `limit` query
parameters.

-   Default: `page=1`, `limit=10`.
-   Maximum page size: `limit=100`.
-   Reject non-integer, zero or negative values.
-   Use a deterministic sort, initially `_id` descending, to make
    pagination stable.
-   Return the requested page, page size and relevant pagination
    metadata.
-   For the two constrained aggregation scenarios, pagination must
    remain inside the single required aggregation pipeline.

These defaults can be adjusted if implementation testing identifies a
justified need.

## 6. Indexing Requirements and Constraints

All custom indexes must be declared visibly with **Mongoose
`schema.index()`**. Do not add indexes without a specific query or
constraint to justify them.

  --------------------------------------------------------------------------
  Collection              Required custom index      Supports
  ----------------------- -------------------------- -----------------------
  Users                   `{ email: 1 }` with        Login lookup and
                          `unique: true`             duplicate-email
                                                     prevention

  Notes                   `{ userId: 1, _id: -1 }`   A user's notes, sorted
                                                     and paginated

  Posts                   `{ userId: 1, _id: -1 }`   `$lookup` by user and
                                                     user-specific post
                                                     pagination
  --------------------------------------------------------------------------

-   MongoDB's built-in `_id` index supports direct document lookups and
    global `_id`-ordered lists; do not recreate it.
-   The `Posts.userId` index supports the foreign-key lookup from the
    Users-to-Posts aggregation.
-   A full users-by-interest grouping operation may need to scan the
    Users collection. Do not add an `interests` index solely on the
    assumption that it will accelerate an unfiltered `$unwind`/`$group`
    operation.
-   Confirm index use with `explain("executionStats")` against
    representative queries and aggregation pipelines.
-   Add another index only if a demonstrated query pattern requires it
    and its benefit outweighs its write/storage cost.

## 7. Security and Validation Requirements

### Required

-   Hash passwords with bcrypt or Argon2; never store plaintext
    passwords.
-   Keep JWT secrets and database credentials in environment variables.
-   Set JWT expiry and verify signatures on protected requests.
-   Enforce authentication, role checks and resource ownership on the
    backend.
-   Prevent mass assignment and privilege escalation; allowlist fields
    users may update.
-   Validate email, password, role, ObjectId, note/post fields,
    interests and pagination inputs.
-   Avoid exposing password hashes, secrets, stack traces or sensitive
    internal details in responses.
-   Use centralized error handling and safe database query construction.

### Recommended hardening

-   Rate-limit registration and login endpoints.
-   Use Helmet security headers and a restrictive CORS allowlist.
-   Set request-body size limits.
-   Apply input sanitization and protect against NoSQL injection.
-   Use HTTPS in production and avoid logging credentials or JWTs.
-   Prevent accidental deletion or demotion of the last active
    administrator.

## 8. Non-Functional Requirements

-   **Maintainability:** Keep routes, controllers, services, models,
    middleware, configuration and validation responsibilities clearly
    separated where useful.
-   **Reliability:** Handle invalid input, missing records, database
    failures and authorization failures consistently.
-   **Performance:** Use pagination, justified indexes and efficient
    aggregation pipelines.
-   **Compatibility:** Frontend must communicate with the deployed REST
    API.
-   **Deployment:** Host MongoDB on MongoDB Atlas, backend on Render (or
    an equivalent reliable host), and frontend on Vercel or Netlify.
-   **Configuration:** Provide an `.env.example`; never commit real
    secrets.
-   **Documentation:** Provide setup instructions, environment-variable
    names, API documentation and safe test-account instructions.

## 9. Minimum Acceptance Criteria

The project is acceptable when:

1.  Public registration creates only User accounts, passwords are
    hashed, and login returns a valid expiring JWT.
2.  Protected endpoints reject missing, invalid and expired tokens.
3.  Users can perform CRUD only on their own notes; admin can view all
    notes but cannot modify another user's notes.
4.  Admin can create, list, retrieve, update and delete users and change
    their roles.
5.  Users can update their interests, and the admin interest view groups
    users correctly.
6.  Interest grouping uses exactly one `User.aggregate()` call, with
    pagination and any metadata inside that pipeline.
7.  Posts support the agreed CRUD permissions and are publicly readable.
8.  Retrieving a user's posts uses one aggregation pipeline with
    `$lookup`; user-specific results are paginated within that pipeline.
9.  Every list endpoint supports validated pagination.
10. Custom indexes are declared with `schema.index()`, justified against
    query patterns and checked with execution plans.
11. API responses do not expose password hashes or secrets.
12. Frontend and backend are deployed and the main flows work in
    production.

## 10. Out of Scope

Unless the employer requests them or time remains after all required
work is complete, do not implement email verification, password reset,
refresh-token rotation, multi-factor authentication, real-time
collaboration, file attachments, note sharing, or elaborate frontend
styling.

## 11. Delivery Requirements

Submit the work by replying **Reply All** to the original employer
email, not by starting a new thread. Include:

-   Frontend GitHub repository URL.
-   Backend GitHub repository URL.
-   Live frontend URL.
-   Live backend API URL (if applicable).

Ensure the project runs locally and prepare to explain the architecture,
authorization rules, aggregation pipelines, indexes, validation and
deployment during the interview.
