# Online Learning API

A three-person Express and PostgreSQL class project. Each course belongs to an instructor and has lessons and quizzes. The system records which students enroll, which lessons they finish and how they score on quizzes.

**Start with [TEAM-GUIDE.md](TEAM-GUIDE.md).** It gives each person their first file, their order of work, the SQL relationships to check and Postman requests to prove their part works.

This is the starting commit. All TypeScript and SQL files are empty so the three teammates can write the project themselves. The npm and TypeScript setup, local database configuration and an importable Postman collection with three empty folders are supplied. The API will accept requests once the team implements the server and routes.

## Who works where

| Teammate | Owns | First task |
| --- | --- | --- |
| Person 1 · Authentication and setup | Shared Express files, auth, database setup, final README and combined Postman export | Copy the previous schema and sample data, connect to PostgreSQL and make a public health check work. |
| Person 2 · Course content | Instructors, courses, lessons and quizzes | Open the instructors table in the old schema and implement one create-and-read flow. |
| Person 3 · Student progress | Students, enrollments, lesson completions and quiz attempts | Open the students table and implement one create-and-read flow. Use an existing course from the seed data for the first enrollment. |

## Find your files

| Path | Contents |
| --- | --- |
| `src/app.ts`, `src/server.ts` | Express middleware and route mounting in app, startup and listening in server. |
| `src/db/database.ts`, `src/errors/httpError.ts` | One PostgreSQL pool and the shared error type. |
| `src/middleware/` | `authenticate.ts`, `authorize.ts`, `errorHandler.ts`. |
| `src/auth/` | `authRoutes.ts`, `authController.ts`, `authService.ts`, `authRepository.ts`. |
| `src/course-content/` | `courseContentRoutes.ts` groups `instructors/`, `courses/`, `lessons/` and `quizzes/`. |
| `src/student-progress/` | `studentProgressRoutes.ts` groups `students/`, `enrollments/`, `lesson-completions/` and `quiz-attempts/`. |
| Each entity folder | Four files, following the groceries example. For courses they are `courseRoutes.ts`, `courseController.ts`, `courseService.ts` and `courseRepository.ts`. |
| `database/` | Copy the previous design into `schema.sql` and its sample rows into `seed.sql`. Put the updated ERD in `erd/` if the schema changes. |
| `postman/` | Import `online-learning.postman_collection.json` in Postman. Each person fills their own folder. |

## Put this starter on GitHub

1. Unzip the download. Open the folder that directly contains this README and `package.json`.
2. On GitHub create an empty repository, for example `online-learning-api`. The starter already contains a README and a .gitignore.
3. In a terminal in the extracted folder, run the commands below. Replace YOUR-REPOSITORY-URL with the URL GitHub gives you. Using Git includes the empty source files and the hidden setup files.
4. Give both teammates collaborator access if they will push branches to the same repo. They can click **Code → Download ZIP** to view the files, or use **Code → HTTPS** and `git clone` to contribute changes.

```sh
git init -b main
git add .
git commit -m "Add online learning project structure"
git remote add origin YOUR-REPOSITORY-URL
git push -u origin main
```

## Local setup

Use Node.js 22 or later, npm, PostgreSQL and Postman. The project uses Express 5, TypeScript, pg, Argon2, jsonwebtoken and cookie-parser. Docker Compose is optional for starting PostgreSQL.

1. Run `npm ci` in the project root. Copy `.env.example` to `.env`. Use a local password in both `POSTGRES_PASSWORD` and `DATABASE_URL`. Set `JWT_SECRET` to a private random value. Generate one locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Each teammate can use their own local values.
2. With Docker, run `docker compose up -d db`. Once Person 1 has added the original SQL, use the commands below on a fresh local database. Run them in Bash or Git Bash. They use the example database name and user. If either changed, use your local values.
3. With an existing PostgreSQL installation, create a local database, point `DATABASE_URL` at it and run the same two SQL files in order using psql or your SQL editor. Inspect the original scripts before running them against a database that already has data.
4. Once Person 1 implements the server, run `npm run dev` and open `http://localhost:3000/health`. For a compiled run, use `npm run build`, then `npm start`.

```sh
docker compose exec -T db psql -v ON_ERROR_STOP=1 -U learning -d online_learning < database/schema.sql
docker compose exec -T db psql -v ON_ERROR_STOP=1 -U learning -d online_learning < database/seed.sql
```

## Planned authentication and access

Registration creates an ordinary account. Login sets an expiring JWT in an HttpOnly cookie called `session`. Postman keeps the cookie and sends it on later requests to the same host. The middleware verifies it and sets `req.userId`. Logout clears the cookie. Use one host consistently during testing, such as `localhost`.

| Method | Endpoint | Expected result |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account, 201. |
| POST | `/api/auth/login` | Check the submitted password, set the cookie and return safe user fields, 200. |
| GET | `/api/auth/me` | Return the signed-in user's account, 200. |
| POST | `/api/auth/logout` | Clear the current cookie, 200. |

**Suggested classroom access rule.** Registered users can read the course catalogue and their own account. Admins can also edit the catalogue and manage all student and progress records. This keeps student profiles and grades private and makes each endpoint's Postman checks clear. Create one local admin by promoting a test account in SQL after registration. The registration body cannot select a privileged role. Login accounts and student records have separate purposes in this version.

## Planned CRUD endpoints

Every row below uses the same five operations. `POST` on the collection creates a record (201). `GET` on the collection lists a page (200). `GET`, `PUT` and `DELETE` on the item URL read (200), replace editable fields (200) and remove (204 with an empty body). A list returns `data`, `total`, `page` and `totalPages`. Use `?page=1&limit=10` as the default example.

| Owner | Collection URL | Example item URL | Meaning of the example key |
| --- | --- | --- | --- |
| 2 | `/api/instructors` | `/api/instructors/3` | Instructor 3 |
| 2 | `/api/courses` | `/api/courses/8` | Course 8 |
| 2 | `/api/lessons` | `/api/lessons/8-2` | Course 8, lesson 2 |
| 2 | `/api/quizzes` | `/api/quizzes/8-1` | Course 8, quiz 1 |
| 3 | `/api/students` | `/api/students/4` | Student 4 |
| 3 | `/api/enrollments` | `/api/enrollments/4-8` | Student 4, course 8 |
| 3 | `/api/lesson-completions` | `/api/lesson-completions/4-8-2` | Student 4, course 8, lesson 2 |
| 3 | `/api/quiz-attempts` | `/api/quiz-attempts/4-8-1-2` | Student 4, course 8, quiz 1, attempt 2 |

The original schema is the source of truth. These numbers illustrate the URL convention. Check each table's actual primary key before coding, especially how it identifies a quiz attempt. If a table uses a different key, update the corresponding row above and the matching Postman example together. A dash lets a multi-column key fit the assignment's single `/:id` route without changing the database.

## Before submission

Person 1 replaces the starter notes with the final setup and verified endpoint list. Persons 2 and 3 supply their tested Postman requests. Submit the GitHub repo with working source, the collection, `.env.example` and the updated ERD when the database design changes. Keep local `.env` private.
