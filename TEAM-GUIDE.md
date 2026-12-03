# Build the online learning API together

Start with one row you can create and read back. When that works, add update, delete and pagination to the same table. Then repeat the pattern for the other tables you own.

## First 15 minutes together

1. **Share the old database.** Person 1 copies the original schema and seed into `database/` and shares that commit on `main`. If anyone already has the original SQL, they can use it locally immediately. For each table, read its primary key, foreign keys, required columns, editable fields and constraints. Check the example keys in the README against that SQL.
2. **Choose real test rows.** Look up one instructor, one course taught by that instructor, one lesson and one quiz in that course, and one student. Write their actual keys in the Postman collection variables or in your own local notes. Person 3 can use those rows even while Person 2's HTTP endpoints are empty.
3. **Make one branch each.** After cloning, run `git switch -c person-1-auth`, `git switch -c person-2-content` or `git switch -c person-3-progress` according to your role.
4. **Agree on what you import.** Person 1 exports `pool` from `src/db/database.ts`, `HttpError` from `src/errors/httpError.ts`, `authenticate` from `src/middleware/authenticate.ts` and `authorizeAdmin` from `src/middleware/authorize.ts`. Person 2 exports `courseContentRoutes` and Person 3 exports `studentProgressRoutes` from their group route files. Use named exports just as the groceries features do. For local imports use the `.js` ending shown in the groceries `app.ts`. You write `.ts` source files and TypeScript produces the matching `.js` files on build.

| While Person 1 builds the server | What Person 2 can do now | What Person 3 can do now |
| --- | --- | --- |
| The shared pool and login are in progress | Read the instructors and courses definitions, try their SQL in the local database, write `instructorRepository.ts` and prepare request bodies in Postman. | Read the students and enrollments definitions, try their SQL with existing rows, write `studentRepository.ts` and prepare request bodies in Postman. |
| The shared setup is merged | Merge `origin/main` into the content branch. Connect the instructor service, controller and router. | Merge `origin/main` into the progress branch. Connect the student service, controller and router. |
| Login and admin checks are ready | Sign in with a local test account and try your own course-content requests. | Sign in with a local admin and try your own progress requests against seeded course data. |

Each person works on their own local database. Sharing the same starting SQL keeps the relationships consistent and lets everyone change test rows independently.

## Person 1 · Accounts, login and shared setup

Your first milestone is `GET /health`. Your second is a login cookie that lets a teammate call a protected endpoint. You own `src/app.ts` and the shared setup so both teammates can add features without editing the same file.

| Order | Where you work | What to do and how to tell it works |
| --- | --- | --- |
| 1 | `database/schema.sql`, `database/seed.sql`, `src/db/database.ts` | Restore the old schema and seed. Add login storage if needed. The demo's users table has an ID, name, unique email and password hash. Add a role with an ordinary default for the suggested admin checks. Normalize emails consistently and enforce uniqueness in PostgreSQL. Export one pg pool using `DATABASE_URL`. Try `SELECT 1` on startup to check the connection. |
| 2 | `src/app.ts`, `src/server.ts` | Load .env, check the database URL and JWT settings, then configure `express.json()` and `cookieParser()`. Add the public health route. Start the listener on `PORT` in server.ts. Verify that Postman gets 200 from `/health`. |
| 3 | `src/errors/httpError.ts`, `src/middleware/errorHandler.ts` | Follow the grocery example. A service can throw `new HttpError(400, 'Invalid course ID.')`. The final middleware returns the status and `{ "error": "..." }`. Handle duplicate keys and broken relationships deliberately. Hide database details in unexpected 500 responses. Handle unknown routes with 404. |
| 4 | Shared branch handoff | Publish the shared files early. To mount unfinished feature groups, put just an exported empty Express Router in each of the two group route files during this first commit. Tell Persons 2 and 3 to pull this commit before editing those two files. From then on each group file belongs to its feature owner. |
| 5 | `src/auth/authRepository.ts`, `authService.ts` | The repository inserts a user, finds one by normalized email for login, and fetches public fields by ID for `me`. The service validates real field types, trimmed name length, email format and password length before SQL. Hash the password with `argon2.hash`. At login use `argon2.verify` with the stored hash. Use the same 401 message for an unknown email and a wrong password. |
| 6 | `src/auth/authController.ts`, `authRoutes.ts` | Wire register, login, me and logout. On valid login, sign a JWT containing the account's `userId` with `JWT_SECRET` and an expiration. Return only safe fields such as ID, name and email. Keep password hashes and tokens out of JSON. Set the token in the HttpOnly `session` cookie. |
| 7 | `src/middleware/authenticate.ts`, `authorize.ts` | Read `req.cookies.session`, verify the token with the signing algorithm used at login, check the user ID and set `req.userId` before `next()`. The demo shows how to add this field to the Express Request type. Return 401 for missing, invalid or expired tokens. `authorizeAdmin` checks the role of the verified account and returns 403 if it lacks permission. |
| 8 | Postman and project handoff | Register and log in with an ordinary account. Create another local test account and promote it to your chosen admin role directly in the local database. Share the instructions for doing this. Every teammate uses their own password and secret. Export the tested Authentication requests. |

**Mount order in app.ts.** Put the public health check and `/api/auth` router first. Inside the auth router protect `/me` and `/logout` with `authenticate`. Then put `app.use('/api', authenticate)` before the two group routers mounted at `/api`. Person 2 applies `authorizeAdmin` to catalogue writes. Person 3 applies it to the four private progress route prefixes. Put 404 handling and then the error handler last. Add the protected mounts once the real auth middleware is ready.

**Cookie details for local Postman tests.** Use the name `session`, path `/`, HttpOnly and SameSite Lax. Enable Secure for HTTPS deployment and allow HTTP in local development. Read `JWT_EXPIRES_IN_SECONDS` as a positive integer. Give JWT that number of seconds and set cookie `maxAge` to the value multiplied by 1,000. For logout clear `session` using the same path and cookie settings, omitting its lifetime.

**Done when** register returns 201, repeating the email returns 409, a bad password returns 401, login sets a cookie, `me` returns the correct account, and after logout the same Postman client gets 401 on `me`. Test a short expiration locally and restore the normal setting. Confirm a regular account receives 403 on an admin operation.

## Person 2 · What is available to learn?

Own `src/course-content/`. Take **instructors first, courses second, then lessons and quizzes**. A course can reference an instructor. Lessons and quizzes belong to courses. This order gives you real parent rows for each test.

| Folder | What you implement | One test that catches a real mistake |
| --- | --- | --- |
| `instructors/` | Five CRUD endpoints using the actual instructor columns. Validate required names and any lengths or formats in the old design. Select only catalogue-safe fields for reads. | Create an instructor, save the returned key, then fetch that instructor by key. A missing required field gives 400. |
| `courses/` | Five CRUD endpoints. Validate the course fields and its instructor reference according to the old schema. Return the stored record on create and update. | Create a course for the new instructor, then try a nonexistent instructor key. The invalid relationship must produce a clear client error. |
| `lessons/` | Five CRUD endpoints. Where lessons are numbered per course, use course ID and lesson number in item lookups, updates and deletes. | Create lesson 1 in two different courses. Updating one must leave the other unchanged. |
| `quizzes/` | Five CRUD endpoints. Keep each quiz with its course. Validate `is_final` as a boolean where it occurs in your schema. | Fetch quiz 1 in two courses and verify the correct record each time. An invalid value for `is_final` gives 400. |

**How the four files work together.** For `POST /api/courses`, `courseRoutes.ts` matches POST and applies the admin check. `courseController.ts` reads `req.body` and later sends 201. `courseService.ts` checks the fields and calls the repository. `courseRepository.ts` runs a parameterized INSERT using `pool.query` and returns the saved row. The controller then responds with `{ data: savedCourse }`. Add one layer at a time. The grocery equivalents are `groceryRoutes.ts`, `groceryController.ts`, `groceryService.ts` and `groceryRepository.ts`.

These lines belong to the course routes file after its imports. The group router mounts this router at `/courses`, and Person 1 mounts the group at `/api`.

```ts
export const courseRoutes = Router()

courseRoutes.get('/', courseController.list)
courseRoutes.get('/:id', courseController.get)
courseRoutes.post('/', authorizeAdmin, courseController.create)
courseRoutes.put('/:id', authorizeAdmin, courseController.update)
courseRoutes.delete('/:id', authorizeAdmin, courseController.delete)
```

For a quiz lookup, the repository can use the same SQL style as the groceries example. The service has already checked the two numbers before calling this function.

```ts
export const quizRepository = {
  async findById(courseId: number, quizNo: number) {
    const result = await pool.query(
      'SELECT course_id, quiz_no, is_final FROM quizzes WHERE course_id = $1 AND quiz_no = $2',
      [courseId, quizNo],
    )
    return result.rows[0] ?? null
  },
}
```

For course 8, quiz 1, PostgreSQL receives 8 for `$1` and 1 for `$2`. If the result is empty, the service turns that into a 404. Select the remaining quiz fields from your group's schema when you implement the full response.

**Done when** all four routers are mounted in `courseContentRoutes.ts`, all 20 CRUD operations are saved in the Course Content Postman folder, catalogue reads work after login, and writes require admin. Give Person 3 the keys for one instructor's course, a lesson and a quiz for the final joint test.

## Person 3 · Who studied what?

Own `src/student-progress/`. Start with **students**, then **enrollments**, then **lesson completions** and **quiz attempts**. You can build the entire feature with the old SQL data while Person 2 is still writing course routes.

| Folder | What you implement | One test that catches a real mistake |
| --- | --- | --- |
| `students/` | Five CRUD endpoints for student profiles. Use the profile fields in the old schema. Person 1 owns account passwords and login. | Create a student and fetch it. If the schema enforces a unique field, confirm that submitting a duplicate gives 409. |
| `enrollments/` | Five CRUD endpoints for a student's membership in a course. Check that both parent rows exist and enforce the existing unique student/course relationship. | Enroll the same student in the same course twice. The second request should give 409. |
| `lesson-completions/` | Five CRUD endpoints recording which lesson the student finished. Check enrollment and look up the lesson using its own course key. | Enroll a student in course A, then try to record a lesson that exists only in course B as a lesson in A. Reject it. |
| `quiz-attempts/` | Five CRUD endpoints for individual attempts. Check enrollment, the quiz's course, the attempt key and the allowed score range. Validate any dates present in your design. | Save two permitted attempts for the same student and quiz. Fetch or update attempt 2 and verify that attempt 1 still has its original score. |

**Your first enrollment.** Find a seeded student and course with `SELECT` in your local database. Check whether the pair is already enrolled. Pick an unused pair, create the enrollment, then read it back using both keys. Once this works in SQL, put the queries in `enrollmentRepository.ts`. Have the service validate the keys, the controller send 201 and the route connect POST to the controller. Repeat with one update, list and delete. For PUT, update a real non-key field, such as an enrollment date if your schema has one. If a join table contains only keys, accept a full PUT of the same existing relationship as an unchanged representation and document that behavior. Keep the primary key stable.

**Your earlier completion rule.** The `completed_courses` view reports a course as complete when the student finishes all its lessons and has at least one passing attempt on its final quiz (score of 70 or higher). Keep the original view in the schema. Confirm the result changes when the final requirement is met. The view is calculated from the records you own, so it does not need a separate writable CRUD module.

**Done when** the four route prefixes are registered in `studentProgressRoutes.ts`, each prefix uses `authorizeAdmin`, and all 20 operations are saved in the Student Progress Postman folder. Verify both 401 with no login and 403 with an ordinary login. Your last test should follow one student from enrollment through a lesson and a quiz attempt.

## Rules all three people use

- **Single records.** A successful read or update returns `{ "data": ... }`. A missing record gives 404. A malformed key or invalid body gives 400. A duplicate or conflicting relationship gives 409. A successful delete gives 204 with an empty body.
- **Compound keys.** For `GET /api/lessons/8-2`, Express receives `req.params.id` as `"8-2"`. The service checks there are two positive integer parts. The repository uses `WHERE course_id = $1 AND lesson_no = $2` with values `[8, 2]`, if those are the names in your schema. Use every key part for GET, PUT and DELETE. Reject missing or extra parts with 400.
- **Pagination.** Default to page 1, limit 10. Validate both as positive integers and cap allowed limit at 100 by returning 400 for a larger value. The repository counts matching rows and gets one page ordered by the full primary key with LIMIT and OFFSET. Offset is `(page - 1) * limit`; total pages is `Math.ceil(total / limit)`. Return numbers for totals. For 12 rows, `?page=2&limit=10` should return the last two, with `total: 12`, `page: 2`, `totalPages: 2`. Page 3 should return an empty data array and the same total.
- **Validation and SQL.** Validate bodies, route keys and query fields before database operations. Check formats, lengths, numeric ranges and dates against the original design. Use pg placeholders for values. Keep foreign keys and uniqueness constraints in PostgreSQL so concurrent requests cannot create invalid records.
- **Deleting related rows.** Check the original foreign key delete rule. If a parent still has children and the constraint restricts deletion, return 409. If it cascades, verify the expected dependent rows are removed. Use disposable rows in your own local database for delete tests.

## Put the three parts together

1. Person 1 merges shared setup and auth early. On each feature branch, run `git fetch origin` then `git merge origin/main` to use that work. Each person commits and pushes their own branch with `git push -u origin HEAD`, then opens a pull request into `main`.
2. Each teammate imports the starter Postman collection locally and fills only their named folder. Export your own copy under a personal filename and give it to Person 1. Person 1 imports the copies, copies each populated folder into one collection and exports the result to `postman/online-learning.postman_collection.json`. Person 1 alone commits that final file. Use local Postman variables for test passwords and clear any secret values before exporting.
3. In a fresh local database, sign in as admin. Create an instructor → course → lesson and final quiz. Create a student, enroll them in that course, record the lesson and then the quiz score. Use IDs from actual responses. List, update and delete disposable rows for every entity, and verify the pagination example and error cases.
4. Compare the collection with the rubric. The baseline is **44 requests** for four auth actions and five CRUD actions on each of eight entities. Add your negative and pagination checks. Person 1 verifies the README setup from a fresh clone, updates the endpoint list with the final keys, and includes an updated ERD if the schema changed.

## Class examples to keep open

- The uploaded groceries ZIP has the exact four-file feature pattern under `react/backend/src/groceries/`. Its `app.ts`, `server.ts`, database pool and error handler are the references for shared setup.
- For the password hash, login cookie and four auth actions, see [the teacher's auth routes](https://github.com/un-yehya-qassim/auth/blob/main/auth-demo2/routes/auth.ts).
- For the request user ID and the admin check, see [authenticate.ts](https://github.com/un-yehya-qassim/auth/blob/main/auth-demo2/middleware/authenticate.ts) and [authorize.ts](https://github.com/un-yehya-qassim/auth/blob/main/auth-demo2/middleware/authorize.ts).
- The Express reference explains the options for setting and clearing cookies. [Express response API](https://expressjs.com/en/5x/api/response/)
