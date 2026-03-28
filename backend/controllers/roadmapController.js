const db = require('../config/db');

// Rule-based roadmap generator (AI simulation)
const generateRoadmapData = (goal, skillLevel) => {
  const roadmaps = {
    'web developer': {
      beginner: {
        title: 'Full Stack Web Developer Roadmap',
        estimatedTime: '12 months',
        phases: [
          {
            phase: 1, title: 'HTML & CSS Fundamentals', duration: '4 weeks',
            topics: ['HTML5 structure & semantic tags', 'CSS selectors, flexbox, grid', 'Responsive design & media queries', 'CSS animations & transitions'],
            resources: ['MDN Web Docs', 'freeCodeCamp', 'CSS Tricks'],
            project: 'Build a personal portfolio website'
          },
          {
            phase: 2, title: 'JavaScript Core', duration: '6 weeks',
            topics: ['Variables, data types, operators', 'Functions, scope, closures', 'DOM manipulation & events', 'Fetch API & async/await', 'ES6+ features'],
            resources: ['JavaScript.info', 'Eloquent JavaScript', 'You Don\'t Know JS'],
            project: 'Build a weather app using an API'
          },
          {
            phase: 3, title: 'React Framework', duration: '6 weeks',
            topics: ['Components & props', 'State & lifecycle with hooks', 'React Router for navigation', 'Context API for state management', 'API calls with axios'],
            resources: ['React Docs', 'Scrimba React Course', 'Egghead.io'],
            project: 'Build a task management app'
          },
          {
            phase: 4, title: 'Node.js & Express Backend', duration: '5 weeks',
            topics: ['Node.js fundamentals & NPM', 'Express.js REST APIs', 'Middleware & routing', 'Authentication with JWT', 'File uploads with Multer'],
            resources: ['Node.js Docs', 'Express Docs', 'Traversy Media'],
            project: 'Build a RESTful API for your task app'
          },
          {
            phase: 5, title: 'Databases', duration: '4 weeks',
            topics: ['SQL fundamentals & MySQL', 'CRUD operations', 'Relationships & JOINs', 'Mongoose with MongoDB basics', 'Database design & normalization'],
            resources: ['MySQL Tutorial', 'MongoDB University', 'SQLZoo'],
            project: 'Add full database integration to your API'
          },
          {
            phase: 6, title: 'Deployment & DevOps', duration: '3 weeks',
            topics: ['Git & GitHub workflow', 'Linux basics & SSH', 'Deploy to Vercel/Netlify/Render', 'Environment variables & security', 'Basic CI/CD concepts'],
            resources: ['Git Docs', 'Vercel Docs', 'DigitalOcean Tutorials'],
            project: 'Deploy your full stack app live'
          }
        ]
      },
      intermediate: {
        title: 'Advanced Full Stack Developer Roadmap',
        estimatedTime: '8 months',
        phases: [
          {
            phase: 1, title: 'Advanced React Patterns', duration: '4 weeks',
            topics: ['Custom hooks & reusability', 'Performance optimization (useMemo, useCallback)', 'React Query for server state', 'Zustand or Redux Toolkit', 'Testing with React Testing Library'],
            resources: ['Kent C. Dodds Blog', 'React Query Docs', 'Redux Toolkit Docs'],
            project: 'Refactor an existing app with advanced patterns'
          },
          {
            phase: 2, title: 'TypeScript', duration: '3 weeks',
            topics: ['Types, interfaces, generics', 'TypeScript with React', 'Type-safe APIs', 'Utility types', 'Declaration files'],
            resources: ['TypeScript Handbook', 'Total TypeScript', 'Matt Pocock courses'],
            project: 'Convert a JavaScript project to TypeScript'
          },
          {
            phase: 3, title: 'Advanced Backend Architecture', duration: '5 weeks',
            topics: ['MVC & Clean Architecture', 'Microservices basics', 'GraphQL with Apollo', 'WebSockets with Socket.io', 'Message queues (Redis, BullMQ)'],
            resources: ['System Design Primer', 'NestJS Docs', 'Redis Docs'],
            project: 'Build a real-time chat application'
          },
          {
            phase: 4, title: 'Cloud & Infrastructure', duration: '4 weeks',
            topics: ['Docker & containerization', 'AWS EC2, S3, RDS', 'Nginx reverse proxy', 'SSL certificates', 'Monitoring with Grafana'],
            resources: ['AWS Free Tier', 'Docker Docs', 'TechWorld with Nana'],
            project: 'Dockerize and deploy your app to AWS'
          }
        ]
      }
    },
    'data scientist': {
      beginner: {
        title: 'Data Science Career Roadmap',
        estimatedTime: '10 months',
        phases: [
          {
            phase: 1, title: 'Python for Data Science', duration: '4 weeks',
            topics: ['Python basics & data structures', 'NumPy for numerical computing', 'Pandas for data manipulation', 'Matplotlib & Seaborn for visualization', 'Jupyter Notebooks'],
            resources: ['Kaggle Python Course', 'Python for Data Analysis book', 'Real Python'],
            project: 'Exploratory data analysis on a public dataset'
          },
          {
            phase: 2, title: 'Statistics & Mathematics', duration: '4 weeks',
            topics: ['Descriptive statistics', 'Probability distributions', 'Hypothesis testing', 'Linear algebra basics', 'Calculus intuition for ML'],
            resources: ['Khan Academy Statistics', 'StatQuest YouTube', '3Blue1Brown'],
            project: 'Statistical analysis report on a dataset'
          },
          {
            phase: 3, title: 'Machine Learning Fundamentals', duration: '6 weeks',
            topics: ['Supervised vs unsupervised learning', 'Linear & logistic regression', 'Decision trees & random forests', 'K-means clustering', 'Model evaluation & cross-validation'],
            resources: ['Scikit-learn Docs', 'Andrew Ng ML Course', 'Hands-On ML book'],
            project: 'Predict house prices with regression'
          },
          {
            phase: 4, title: 'Deep Learning', duration: '5 weeks',
            topics: ['Neural network architecture', 'TensorFlow & Keras', 'CNNs for image classification', 'RNNs & LSTMs for sequences', 'Transfer learning'],
            resources: ['Fast.ai', 'Deep Learning Specialization', 'TensorFlow Docs'],
            project: 'Build an image classifier'
          },
          {
            phase: 5, title: 'SQL & Data Engineering', duration: '3 weeks',
            topics: ['Advanced SQL queries', 'Data warehousing concepts', 'ETL pipelines basics', 'Apache Spark introduction', 'Data cleaning best practices'],
            resources: ['Mode SQL Tutorial', 'DataCamp', 'Spark Docs'],
            project: 'Build a data pipeline for your dataset'
          }
        ]
      }
    },
    'mobile developer': {
      beginner: {
        title: 'Mobile App Developer Roadmap',
        estimatedTime: '9 months',
        phases: [
          {
            phase: 1, title: 'JavaScript & React Foundations', duration: '4 weeks',
            topics: ['JavaScript ES6+', 'React fundamentals', 'State management basics', 'Async operations', 'Component architecture'],
            resources: ['React Docs', 'JavaScript.info', 'Expo Docs'],
            project: 'Build a simple React web app'
          },
          {
            phase: 2, title: 'React Native Core', duration: '6 weeks',
            topics: ['React Native components & APIs', 'Expo setup & toolchain', 'Navigation with React Navigation', 'Styling with StyleSheet', 'Device APIs (camera, location, notifications)'],
            resources: ['React Native Docs', 'Expo Docs', 'William Candillon courses'],
            project: 'Build a notes app with local storage'
          },
          {
            phase: 3, title: 'State Management & Backend', duration: '4 weeks',
            topics: ['Redux Toolkit', 'React Query', 'Firebase integration', 'REST API calls', 'Authentication flows'],
            resources: ['Redux Toolkit Docs', 'Firebase Docs', 'Notifee for notifications'],
            project: 'Build a social feed app with Firebase'
          },
          {
            phase: 4, title: 'Publishing & Monetization', duration: '3 weeks',
            topics: ['App Store & Play Store submission', 'App signing & certificates', 'In-app purchases', 'Push notifications setup', 'Analytics with Firebase'],
            resources: ['Apple Developer Docs', 'Google Play Console', 'RevenueCat'],
            project: 'Publish your app to both stores'
          }
        ]
      }
    }
  };

  // Smart matching: find the closest goal
  const goalLower = goal.toLowerCase();
  let matchedRoadmap = null;
  let matchedKey = '';

  for (const key of Object.keys(roadmaps)) {
    if (goalLower.includes(key) || key.includes(goalLower.split(' ')[0])) {
      matchedKey = key;
      break;
    }
  }

  if (!matchedKey) {
    // Generic fallback roadmap
    return {
      title: `Learning Roadmap for: ${goal}`,
      estimatedTime: '6-12 months',
      phases: [
        {
          phase: 1, title: 'Foundations', duration: '4 weeks',
          topics: [`Core concepts of ${goal}`, 'Essential tools and setup', 'Best practices', 'Community resources'],
          resources: ['YouTube tutorials', 'Official documentation', 'Online communities'],
          project: `Build a starter project related to ${goal}`
        },
        {
          phase: 2, title: 'Intermediate Skills', duration: '6 weeks',
          topics: ['Advanced concepts', 'Real-world patterns', 'Performance & optimization', 'Testing & debugging'],
          resources: ['Udemy courses', 'Books & blogs', 'GitHub examples'],
          project: 'Build a complete project with all skills'
        },
        {
          phase: 3, title: 'Portfolio Projects', duration: '4 weeks',
          topics: ['Project planning', 'Implementation', 'Documentation', 'Deployment'],
          resources: ['Freelance platforms', 'Open source contribution', 'Portfolio sites'],
          project: 'Create 2-3 portfolio-worthy projects'
        },
        {
          phase: 4, title: 'Job Readiness', duration: '2 weeks',
          topics: ['Resume building', 'Technical interviews', 'System design basics', 'Networking strategies'],
          resources: ['LeetCode', 'Glassdoor', 'LinkedIn'],
          project: 'Apply to 10 jobs per week'
        }
      ]
    };
  }

  const level = skillLevel === 'advanced' ? 'intermediate' : skillLevel;
  matchedRoadmap = roadmaps[matchedKey][level] || roadmaps[matchedKey]['beginner'];
  return matchedRoadmap;
};

// @route   POST /api/roadmap/generate
// @desc    Generate AI roadmap
// @access  Private
const generateRoadmap = async (req, res) => {
  const { goal, skillLevel, timeAvailablePerWeek } = req.body;
  if (!goal) return res.status(400).json({ success: false, message: 'Please provide a learning goal.' });

  try {
    const roadmapData = generateRoadmapData(goal, skillLevel || 'beginner');

    // Adjust phase durations based on time available
    if (timeAvailablePerWeek && timeAvailablePerWeek < 10) {
      roadmapData.estimatedTime = 'Extended timeline recommended';
      roadmapData.note = `Based on ${timeAvailablePerWeek} hours/week, consider doubling the phase durations.`;
    }

    // Save to DB
    const [result] = await db.execute(
      'INSERT INTO roadmaps (user_id, goal, skill_level, roadmap_data) VALUES (?, ?, ?, ?)',
      [req.user.id, goal, skillLevel || 'beginner', JSON.stringify(roadmapData)]
    );

    // Award XP
    await db.execute('UPDATE users SET xp_points = xp_points + 30 WHERE id = ?', [req.user.id]);

    res.json({
      success: true,
      message: 'Roadmap generated! +30 XP',
      roadmapId: result.insertId,
      roadmap: { id: result.insertId, goal, skillLevel, ...roadmapData }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to generate roadmap.' });
  }
};

// @route   GET /api/roadmap/my-roadmaps
// @desc    Get user's saved roadmaps
// @access  Private
const getMyRoadmaps = async (req, res) => {
  try {
    const [roadmaps] = await db.execute(
      'SELECT id, goal, skill_level, created_at FROM roadmaps WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json({ success: true, roadmaps });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch roadmaps.' });
  }
};

// @route   GET /api/roadmap/:id
// @desc    Get specific roadmap
// @access  Private
const getRoadmapById = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM roadmaps WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Roadmap not found.' });
    const roadmap = rows[0];
    roadmap.roadmap_data = JSON.parse(roadmap.roadmap_data);
    res.json({ success: true, roadmap });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch roadmap.' });
  }
};

module.exports = { generateRoadmap, getMyRoadmaps, getRoadmapById };