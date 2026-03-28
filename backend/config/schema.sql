-- ============================================================
-- IVEE Database Setup
-- Run this file in MySQL: source /path/to/schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS ivee_db;
USE ivee_db;

-- ==================== USERS ====================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('student', 'instructor', 'admin') DEFAULT 'student',
  avatar VARCHAR(255) DEFAULT NULL,
  bio TEXT DEFAULT NULL,
  xp_points INT DEFAULT 0,
  level INT DEFAULT 1,
  streak INT DEFAULT 0,
  last_login DATE DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ==================== COURSES ====================
CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(100) NOT NULL,
  difficulty ENUM('beginner', 'intermediate', 'advanced') DEFAULT 'beginner',
  thumbnail VARCHAR(255) DEFAULT NULL,
  instructor_id INT,
  duration_hours INT DEFAULT 0,
  total_lessons INT DEFAULT 0,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (instructor_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ==================== ENROLLMENTS ====================
CREATE TABLE IF NOT EXISTS enrollments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  progress INT DEFAULT 0,
  completed BOOLEAN DEFAULT FALSE,
  enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP DEFAULT NULL,
  UNIQUE KEY unique_enrollment (user_id, course_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- ==================== EXAMS ====================
CREATE TABLE IF NOT EXISTS exams (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  duration_minutes INT DEFAULT 60,
  total_marks INT DEFAULT 100,
  passing_marks INT DEFAULT 40,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- ==================== QUESTIONS ====================
CREATE TABLE IF NOT EXISTS questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  exam_id INT NOT NULL,
  question_text TEXT NOT NULL,
  option_a VARCHAR(255) NOT NULL,
  option_b VARCHAR(255) NOT NULL,
  option_c VARCHAR(255) NOT NULL,
  option_d VARCHAR(255) NOT NULL,
  correct_option ENUM('a', 'b', 'c', 'd') NOT NULL,
  marks INT DEFAULT 1,
  FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE
);

-- ==================== EXAM ATTEMPTS ====================
CREATE TABLE IF NOT EXISTS exam_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  exam_id INT NOT NULL,
  score INT DEFAULT 0,
  total_marks INT DEFAULT 0,
  passed BOOLEAN DEFAULT FALSE,
  tab_switches INT DEFAULT 0,
  violations TEXT DEFAULT NULL,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  submitted_at TIMESTAMP DEFAULT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE
);

-- ==================== COMMUNITY POSTS ====================
CREATE TABLE IF NOT EXISTS posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(100) DEFAULT 'general',
  upvotes INT DEFAULT 0,
  views INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ==================== COMMENTS ====================
CREATE TABLE IF NOT EXISTS comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT NOT NULL,
  user_id INT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ==================== POST VOTES ====================
CREATE TABLE IF NOT EXISTS post_votes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT NOT NULL,
  user_id INT NOT NULL,
  vote_type ENUM('up', 'down') NOT NULL,
  UNIQUE KEY unique_vote (post_id, user_id),
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ==================== ROADMAPS ====================
CREATE TABLE IF NOT EXISTS roadmaps (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  goal VARCHAR(255) NOT NULL,
  skill_level ENUM('beginner', 'intermediate', 'advanced') DEFAULT 'beginner',
  roadmap_data JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ==================== NOTIFICATIONS ====================
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ==================== SEED DATA ====================

-- Insert sample courses
INSERT INTO courses (title, description, category, difficulty, duration_hours, total_lessons) VALUES
('Python for Beginners', 'Learn Python from scratch with hands-on projects. Covers variables, loops, functions, OOP, and more.', 'Programming', 'beginner', 20, 40),
('Full Stack Web Development', 'Master React, Node.js, Express, and MySQL to build production-ready applications.', 'Web Development', 'intermediate', 50, 80),
('Data Science with Python', 'Pandas, NumPy, Matplotlib, Scikit-learn – become a data scientist from scratch.', 'Data Science', 'intermediate', 35, 55),
('Machine Learning Fundamentals', 'Understand core ML algorithms: regression, classification, clustering, and neural networks.', 'AI/ML', 'advanced', 40, 60),
('UI/UX Design Principles', 'Design beautiful interfaces. Figma, wireframing, prototyping, and user testing covered.', 'Design', 'beginner', 25, 35),
('DevOps & Cloud Basics', 'Docker, Kubernetes, CI/CD pipelines, and AWS fundamentals for modern developers.', 'DevOps', 'intermediate', 30, 45),
('JavaScript Mastery', 'Deep dive into JS: closures, async/await, event loop, ES6+, and the DOM.', 'Programming', 'intermediate', 28, 50),
('Cybersecurity Essentials', 'Learn ethical hacking, network security, OWASP top 10, and penetration testing basics.', 'Security', 'advanced', 32, 48);

-- Insert sample exams for courses
INSERT INTO exams (course_id, title, duration_minutes, total_marks, passing_marks) VALUES
(1, 'Python Basics Assessment', 45, 50, 25),
(2, 'Full Stack Mid-Term Exam', 90, 100, 50),
(3, 'Data Science Checkpoint', 60, 75, 38),
(4, 'ML Algorithms Quiz', 60, 80, 40);

-- Insert sample questions for exam 1
INSERT INTO questions (exam_id, question_text, option_a, option_b, option_c, option_d, correct_option, marks) VALUES
(1, 'Which keyword is used to define a function in Python?', 'function', 'def', 'fun', 'define', 'b', 2),
(1, 'What is the output of: print(type(3.14))?', '<class int>', '<class float>', '<class double>', '<class number>', 'b', 2),
(1, 'Which of the following is a mutable data type in Python?', 'tuple', 'string', 'list', 'int', 'c', 2),
(1, 'What does len([1, 2, 3, 4]) return?', '3', '4', '5', 'Error', 'b', 2),
(1, 'How do you start a comment in Python?', '//', '#', '/*', '--', 'b', 2),
(1, 'What is the correct way to create a dictionary in Python?', 'dict = [key:value]', 'dict = {key=value}', 'dict = {key:value}', 'dict = (key,value)', 'c', 2),
(1, 'Which loop is best when you know the number of iterations?', 'while', 'for', 'do-while', 'repeat', 'b', 2),
(1, 'What is a lambda function?', 'A named function', 'An anonymous function', 'A recursive function', 'A built-in function', 'b', 2),
(1, 'What does pip stand for?', 'Python Internet Protocol', 'Pip Installs Packages', 'Python Import Protocol', 'Package Index Python', 'b', 2),
(1, 'Which method removes the last element from a list?', 'remove()', 'delete()', 'pop()', 'splice()', 'c', 2),

-- Questions for exam 2
(2, 'What does REST stand for?', 'Remote Execution State Transfer', 'Representational State Transfer', 'Remote State Transfer', 'Response Entity State Transfer', 'b', 4),
(2, 'Which HTTP method is used to UPDATE a resource?', 'GET', 'POST', 'PUT', 'DELETE', 'c', 4),
(2, 'What is the purpose of JWT?', 'Database connection', 'Authentication token', 'CSS styling', 'File upload', 'b', 4),
(2, 'Which React hook manages side effects?', 'useState', 'useEffect', 'useContext', 'useReducer', 'b', 4),
(2, 'What is middleware in Express.js?', 'A database', 'A function that processes requests', 'A type of route', 'A frontend framework', 'b', 4);

SELECT 'IVEE Database Setup Complete! ✅' AS Status;