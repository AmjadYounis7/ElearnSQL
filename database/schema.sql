CREATE TABLE admins (
    admin_id SERIAL PRIMARY KEY,
    full_name TEXT NOT NULL
);

CREATE TABLE instructors (
    instructor_id SERIAL PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE
);


CREATE TABLE students (
    student_id SERIAL PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE
);


CREATE TABLE courses (
    course_id SERIAL PRIMARY KEY,
    instructor_id INTEGER NOT NULL,
    course_code TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    description TEXT,

    FOREIGN KEY (instructor_id)
    REFERENCES instructors(instructor_id)
);




CREATE TABLE lessons (
    course_id INTEGER,
    lesson_no INTEGER CHECK (lesson_no > 0),
    title TEXT NOT NULL,

    PRIMARY KEY (course_id, lesson_no),

    FOREIGN KEY (course_id)
    REFERENCES courses(course_id)
);




CREATE TABLE enrollments (
    student_id INTEGER,
    course_id INTEGER,
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (student_id, course_id),

    FOREIGN KEY (student_id)
    REFERENCES students(student_id),

    FOREIGN KEY (course_id)
    REFERENCES courses(course_id)
);




CREATE TABLE lesson_completions (
    student_id INTEGER,
    course_id INTEGER,
    lesson_no INTEGER,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (student_id, course_id, lesson_no),

    FOREIGN KEY (student_id, course_id)
    REFERENCES enrollments(student_id, course_id),

    FOREIGN KEY (course_id, lesson_no)
    REFERENCES lessons(course_id, lesson_no)
);



CREATE TABLE quizzes (
    course_id INTEGER,
    quiz_no INTEGER CHECK (quiz_no > 0),
    title TEXT NOT NULL,
    is_final BOOLEAN NOT NULL DEFAULT FALSE,

    PRIMARY KEY (course_id, quiz_no),

    FOREIGN KEY (course_id)
    REFERENCES courses(course_id)
);




CREATE UNIQUE INDEX one_final_quiz_per_course
ON quizzes(course_id)
WHERE is_final = TRUE;



CREATE TABLE quiz_attempts (
    student_id INTEGER,
    course_id INTEGER,
    quiz_no INTEGER,
    attempt_no INTEGER CHECK (attempt_no > 0),
    score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (student_id, course_id, quiz_no, attempt_no),

    FOREIGN KEY (student_id, course_id)
    REFERENCES enrollments(student_id, course_id),

    FOREIGN KEY (course_id, quiz_no)
    REFERENCES quizzes(course_id, quiz_no)
);

CREATE TABLE accounts (
    account_id SERIAL PRIMARY KEY,
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL,

    student_id INTEGER UNIQUE REFERENCES students(student_id) ON DELETE CASCADE,
    instructor_id INTEGER UNIQUE REFERENCES instructors(instructor_id) ON DELETE CASCADE,
    admin_id INTEGER UNIQUE REFERENCES admins(admin_id) ON DELETE CASCADE,

    CHECK (num_nonnulls(student_id, instructor_id, admin_id) = 1)
);
CREATE UNIQUE INDEX accounts_email_unique
ON accounts (LOWER(email));