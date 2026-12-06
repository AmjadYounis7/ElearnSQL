BEGIN;

INSERT INTO instructors (full_name, email)
VALUES
    ('Mira Haddad', 'mira@example.com'),
    ('Rami Khalil', 'rami.khalil@example.com'),
    ('Lina Mansour', 'lina.mansour@example.com'),
    ('Nour Saleh', 'nour.saleh@example.com')
ON CONFLICT (email) DO NOTHING
RETURNING instructor_id, full_name;

INSERT INTO students (full_name, email)
VALUES
    ('Amjad Younis', 'amjad@example.com'),
    ('Maya Ali', 'maya@example.com'),
    ('Jad Nasser', 'jad@example.com'),
    ('Sara Hamdan', 'sara@example.com')
ON CONFLICT (email) DO NOTHING
RETURNING student_id, full_name;

WITH sample_courses (course_code, title, instructor_email) AS (
    VALUES
        ('JAVA101', 'Java Basics', 'mira@example.com'),
        ('SQL101', 'SQL Foundations', 'rami.khalil@example.com'),
        ('WEB101', 'Web Design', 'lina.mansour@example.com'),
        ('PY101', 'Python Basics', 'nour.saleh@example.com')
)
INSERT INTO courses (course_code, title, instructor_id)
SELECT sample.course_code, sample.title, i.instructor_id
FROM sample_courses AS sample
JOIN instructors AS i ON i.email = sample.instructor_email
ON CONFLICT (course_code) DO NOTHING
RETURNING course_id, title, instructor_id;

WITH sample_lessons (course_code, lesson_no, title) AS (
    VALUES
        ('JAVA101', 1, 'Variables'),
        ('JAVA101', 2, 'Loops'),
        ('SQL101', 1, 'Reading Tables'),
        ('SQL101', 2, 'Joining Tables'),
        ('WEB101', 1, 'HTML Basics'),
        ('WEB101', 2, 'CSS Basics'),
        ('PY101', 1, 'Lists'),
        ('PY101', 2, 'Functions')
)
INSERT INTO lessons (course_id, lesson_no, title)
SELECT c.course_id, sample.lesson_no, sample.title
FROM sample_lessons AS sample
JOIN courses AS c ON c.course_code = sample.course_code
ON CONFLICT (course_id, lesson_no) DO NOTHING
RETURNING course_id, lesson_no, title;

WITH sample_enrollments (student_email, course_code) AS (
    VALUES
        ('amjad@example.com', 'JAVA101'),
        ('maya@example.com', 'JAVA101'),
        ('maya@example.com', 'SQL101'),
        ('jad@example.com', 'WEB101'),
        ('sara@example.com', 'PY101')
)
INSERT INTO enrollments (student_id, course_id)
SELECT s.student_id, c.course_id
FROM sample_enrollments AS sample
JOIN students AS s ON s.email = sample.student_email
JOIN courses AS c ON c.course_code = sample.course_code
ON CONFLICT (student_id, course_id) DO NOTHING
RETURNING student_id, course_id;

WITH sample_completions (student_email, course_code, lesson_no) AS (
    VALUES
        ('amjad@example.com', 'JAVA101', 1),
        ('amjad@example.com', 'JAVA101', 2),
        ('maya@example.com', 'JAVA101', 1),
        ('maya@example.com', 'SQL101', 1),
        ('maya@example.com', 'SQL101', 2),
        ('jad@example.com', 'WEB101', 1),
        ('jad@example.com', 'WEB101', 2),
        ('sara@example.com', 'PY101', 1)
)
INSERT INTO lesson_completions (student_id, course_id, lesson_no)
SELECT s.student_id, c.course_id, sample.lesson_no
FROM sample_completions AS sample
JOIN students AS s ON s.email = sample.student_email
JOIN courses AS c ON c.course_code = sample.course_code
ON CONFLICT (student_id, course_id, lesson_no) DO NOTHING
RETURNING student_id, course_id, lesson_no;

WITH sample_quizzes (quiz_no, title, is_final) AS (
    VALUES
        (1, 'Practice Quiz', FALSE),
        (2, 'Final Quiz', TRUE)
)
INSERT INTO quizzes (course_id, quiz_no, title, is_final)
SELECT c.course_id, q.quiz_no, q.title, q.is_final
FROM courses AS c
CROSS JOIN sample_quizzes AS q
WHERE c.course_code IN ('JAVA101', 'SQL101', 'WEB101', 'PY101')
ON CONFLICT (course_id, quiz_no) DO NOTHING
RETURNING course_id, quiz_no, title, is_final;

WITH sample_attempts (student_email, course_code, quiz_no, attempt_no, score) AS (
    VALUES
        ('amjad@example.com', 'JAVA101', 2, 1, 92),
        ('maya@example.com', 'JAVA101', 2, 1, 91),
        ('maya@example.com', 'SQL101', 2, 1, 70),
        ('jad@example.com', 'WEB101', 1, 1, 95),
        ('jad@example.com', 'WEB101', 2, 1, 65)
)
INSERT INTO quiz_attempts (student_id, course_id, quiz_no, attempt_no, score)
SELECT s.student_id, c.course_id, sample.quiz_no, sample.attempt_no, sample.score
FROM sample_attempts AS sample
JOIN students AS s ON s.email = sample.student_email
JOIN courses AS c ON c.course_code = sample.course_code
ON CONFLICT (student_id, course_id, quiz_no, attempt_no) DO NOTHING
RETURNING student_id, course_id, quiz_no, attempt_no, score;

COMMIT;
