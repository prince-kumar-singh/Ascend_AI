/**
 * 📚 6-Month Career Roadmap Templates
 * Each template follows the Voyager methodology with capstone checkpoints
 */

export const roadmapTemplates = {
  
  // ============================================
  // 💻 SOFTWARE DEVELOPMENT (Full Stack Focus)
  // ============================================
  "Software Developer": {
    timeframe: "6 months",
    curriculum: [
      {
        order: 1,
        title: "Phase 1: Foundations (Month 1-2)",
        objective: "Master core programming fundamentals and web basics",
        learningSteps: [
          { 
            title: "Programming Fundamentals", 
            description: "Variables, data types, control flow, functions, and OOP concepts", 
            difficulty: "Easy", 
            resources: [
              { type: "course", title: "CS50 - Harvard's Intro to CS", url: "https://cs50.harvard.edu/x/", platform: "Harvard" },
              { type: "documentation", title: "JavaScript.info - The Modern JS Tutorial", url: "https://javascript.info/", platform: "JavaScript.info" },
              { type: "course", title: "freeCodeCamp - JavaScript Basics", url: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/", platform: "freeCodeCamp" }
            ] 
          },
          { 
            title: "Git & Version Control", 
            description: "Learn Git commands, branching, merging, and GitHub workflows", 
            difficulty: "Easy", 
            resources: [
              { type: "youtube", title: "Git & GitHub Crash Course - Traversy Media", url: "https://www.youtube.com/watch?v=SWYqp7iY_Tc", duration: "32m", platform: "YouTube" },
              { type: "practice", title: "Learn Git Branching - Interactive", url: "https://learngitbranching.js.org/", platform: "Interactive" },
              { type: "course", title: "GitHub Skills - Official Courses", url: "https://skills.github.com/", platform: "GitHub" }
            ] 
          },
          { 
            title: "HTML & CSS Mastery", 
            description: "Semantic HTML5, CSS3, Flexbox, Grid, and responsive design", 
            difficulty: "Easy", 
            resources: [
              { type: "course", title: "freeCodeCamp - Responsive Web Design", url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/", platform: "freeCodeCamp" },
              { type: "documentation", title: "CSS Flexbox Guide - CSS Tricks", url: "https://css-tricks.com/snippets/css/a-guide-to-flexbox/", platform: "CSS Tricks" },
              { type: "documentation", title: "CSS Grid Guide - CSS Tricks", url: "https://css-tricks.com/snippets/css/complete-guide-grid/", platform: "CSS Tricks" },
              { type: "youtube", title: "Kevin Powell - CSS YouTube", url: "https://www.youtube.com/@KevinPowell", platform: "YouTube" }
            ] 
          },
          { 
            title: "JavaScript Core", 
            description: "ES6+, DOM manipulation, events, async/await, and fetch API", 
            difficulty: "Medium", 
            resources: [
              { type: "course", title: "JavaScript30 - 30 Day Challenge", url: "https://javascript30.com/", duration: "30 days", platform: "Wes Bos" },
              { type: "documentation", title: "Eloquent JavaScript - Free Book", url: "https://eloquentjavascript.net/", platform: "Free Book" },
              { type: "youtube", title: "JavaScript ES6+ - Fireship", url: "https://www.youtube.com/watch?v=9emXNzqCKyg", duration: "12m", platform: "YouTube" },
              { type: "youtube", title: "Async JS Crash Course - Traversy", url: "https://www.youtube.com/watch?v=PoRJizFvM7s", duration: "25m", platform: "YouTube" }
            ] 
          },
          { 
            title: "Command Line & Dev Tools", 
            description: "Terminal navigation, npm/yarn, browser DevTools debugging", 
            difficulty: "Easy", 
            resources: [
              { type: "youtube", title: "Command Line Crash Course", url: "https://www.youtube.com/watch?v=uwAqEzhyjtw", duration: "30m", platform: "YouTube" },
              { type: "youtube", title: "NPM Crash Course - Traversy Media", url: "https://www.youtube.com/watch?v=jHDhaSSKmB0", duration: "24m", platform: "YouTube" },
              { type: "documentation", title: "Chrome DevTools - Official Docs", url: "https://developer.chrome.com/docs/devtools/", platform: "Chrome" }
            ] 
          },
          { 
            title: "Problem Solving Practice", 
            description: "Basic algorithms and data structures (arrays, strings, objects)", 
            difficulty: "Medium", 
            resources: [
              { type: "practice", title: "LeetCode - Easy Problems", url: "https://leetcode.com/problemset/all/?difficulty=EASY", platform: "LeetCode" },
              { type: "practice", title: "Codewars - JavaScript Katas", url: "https://www.codewars.com/?language=javascript", platform: "Codewars" },
              { type: "course", title: "NeetCode - Roadmap & Solutions", url: "https://neetcode.io/roadmap", platform: "NeetCode" },
              { type: "course", title: "freeCodeCamp - JS Algorithms", url: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/#basic-algorithm-scripting", platform: "freeCodeCamp" }
            ] 
          }
        ],
        capstoneProject: {
          title: "Personal Portfolio Website",
          description: "Build a responsive portfolio with HTML, CSS, and vanilla JavaScript featuring project showcases and contact form",
          requirements: [
            "Fully responsive design (mobile-first)",
            "Minimum 3 sections (Hero, Projects, Contact)",
            "Form validation with JavaScript",
            "Deployed on GitHub Pages or Netlify"
          ]
        }
      },
      {
        order: 2,
        title: "Phase 2: Frontend & Backend Development (Month 3-4)",
        objective: "Build full-stack applications with modern frameworks",
        learningSteps: [
          { 
            title: "React.js Fundamentals", 
            description: "Components, props, state, hooks (useState, useEffect), and React Router", 
            difficulty: "Medium", 
            resources: [
              { type: "documentation", title: "React Official Docs - Learn", url: "https://react.dev/learn", platform: "React.dev" },
              { type: "youtube", title: "Full React Course - freeCodeCamp", url: "https://www.youtube.com/watch?v=bMknfKXIFA8", duration: "12h", platform: "YouTube" },
              { type: "youtube", title: "React Hooks Explained - Fireship", url: "https://www.youtube.com/watch?v=TNhaISOUy6Q", duration: "12m", platform: "YouTube" }
            ] 
          },
          { 
            title: "State Management", 
            description: "Context API, useReducer, and introduction to Redux/Zustand", 
            difficulty: "Medium", 
            resources: [
              { type: "youtube", title: "React Context API - Net Ninja", url: "https://www.youtube.com/watch?v=6RhOzQciVwI", duration: "20m", platform: "YouTube" },
              { type: "youtube", title: "Redux Toolkit Tutorial", url: "https://www.youtube.com/watch?v=9zySeP5vH9c", duration: "1h", platform: "YouTube" },
              { type: "documentation", title: "Zustand - Simple State Management", url: "https://docs.pmnd.rs/zustand/getting-started/introduction", platform: "Zustand" }
            ] 
          },
          { 
            title: "Node.js & Express", 
            description: "Server setup, routing, middleware, REST API design principles", 
            difficulty: "Medium", 
            resources: [
              { type: "youtube", title: "Node.js Full Course - freeCodeCamp", url: "https://www.youtube.com/watch?v=Oe421EPjeBE", duration: "8h", platform: "YouTube" },
              { type: "youtube", title: "Express.js Crash Course - Traversy", url: "https://www.youtube.com/watch?v=L72fhGm1tfE", duration: "1h", platform: "YouTube" },
              { type: "youtube", title: "RESTful API Design Best Practices", url: "https://www.youtube.com/watch?v=-MTSQjw5DrM", duration: "15m", platform: "YouTube" }
            ] 
          },
          { 
            title: "Database Fundamentals", 
            description: "MongoDB with Mongoose ODM, CRUD operations, schema design", 
            difficulty: "Medium", 
            resources: [
              { type: "youtube", title: "MongoDB Crash Course - Traversy", url: "https://www.youtube.com/watch?v=-56x56UppqQ", duration: "1h", platform: "YouTube" },
              { type: "youtube", title: "Mongoose ODM Tutorial", url: "https://www.youtube.com/watch?v=DZBGEVgL2eE", duration: "45m", platform: "YouTube" },
              { type: "course", title: "MongoDB University - Free Courses", url: "https://learn.mongodb.com/", platform: "MongoDB" }
            ] 
          },
          { 
            title: "Authentication & Security", 
            description: "JWT tokens, bcrypt hashing, session management, CORS", 
            difficulty: "Hard", 
            resources: [
              { type: "youtube", title: "JWT Authentication Tutorial - Web Dev Simplified", url: "https://www.youtube.com/watch?v=mbsmsi7l3r4", duration: "30m", platform: "YouTube" },
              { type: "youtube", title: "Node.js Auth from Scratch", url: "https://www.youtube.com/watch?v=Ud5xKCYQTjM", duration: "2h", platform: "YouTube" },
              { type: "documentation", title: "OWASP Security Guidelines", url: "https://owasp.org/www-project-web-security-testing-guide/", platform: "OWASP" }
            ] 
          },
          { 
            title: "API Integration", 
            description: "Connecting frontend to backend, error handling, loading states", 
            difficulty: "Medium", 
            resources: [
              { type: "youtube", title: "Axios Crash Course", url: "https://www.youtube.com/watch?v=6LyagkoRWYA", duration: "25m", platform: "YouTube" },
              { type: "documentation", title: "React Query / TanStack Query", url: "https://tanstack.com/query/latest/docs/framework/react/overview", platform: "TanStack" },
              { type: "youtube", title: "Full Stack App Tutorial - MERN", url: "https://www.youtube.com/watch?v=O3BUHwfHf84", duration: "5h", platform: "YouTube" }
            ] 
          }
        ],
        capstoneProject: {
          title: "Task Management Application",
          description: "Full-stack MERN app with user authentication, CRUD operations, and real-time updates",
          requirements: [
            "User registration and login with JWT",
            "Create, read, update, delete tasks",
            "Task categories and priority levels",
            "Filter and search functionality",
            "Responsive React frontend with clean UI"
          ]
        }
      },
      {
        order: 3,
        title: "Phase 3: Advanced & Production Ready (Month 5-6)",
        objective: "Master advanced patterns, testing, and deployment",
        learningSteps: [
          { 
            title: "TypeScript", 
            description: "Type system, interfaces, generics, and TypeScript with React", 
            difficulty: "Medium", 
            resources: [
              { type: "documentation", title: "TypeScript Handbook - Official", url: "https://www.typescriptlang.org/docs/handbook/intro.html", platform: "TypeScript" },
              { type: "youtube", title: "TypeScript Full Course - freeCodeCamp", url: "https://www.youtube.com/watch?v=30LWjhZzg50", duration: "5h", platform: "YouTube" },
              { type: "documentation", title: "React TypeScript Cheatsheet", url: "https://react-typescript-cheatsheet.netlify.app/", platform: "GitHub" }
            ] 
          },
          { 
            title: "Testing", 
            description: "Unit testing with Jest, React Testing Library, API testing", 
            difficulty: "Hard", 
            resources: [
              { type: "documentation", title: "Jest Official Docs", url: "https://jestjs.io/docs/getting-started", platform: "Jest" },
              { type: "youtube", title: "React Testing Library Tutorial", url: "https://www.youtube.com/watch?v=7dTTFW7yACQ", duration: "1h", platform: "YouTube" },
              { type: "course", title: "Testing JavaScript - Kent C. Dodds", url: "https://testingjavascript.com/", platform: "TestingJS" }
            ] 
          },
          { 
            title: "Advanced React Patterns", 
            description: "Custom hooks, compound components, render props, performance optimization", 
            difficulty: "Hard", 
            resources: [
              { type: "youtube", title: "Advanced React Patterns - Kent C. Dodds", url: "https://www.youtube.com/watch?v=WV5s_8FbJB8", duration: "1h", platform: "YouTube" },
              { type: "youtube", title: "React Performance Optimization", url: "https://www.youtube.com/watch?v=0ympFmn6JhY", duration: "30m", platform: "YouTube" },
              { type: "documentation", title: "React Design Patterns - Patterns.dev", url: "https://www.patterns.dev/react", platform: "Patterns.dev" }
            ] 
          },
          { 
            title: "DevOps Basics", 
            description: "Docker containers, CI/CD pipelines with GitHub Actions", 
            difficulty: "Hard", 
            resources: [
              { type: "youtube", title: "Docker Crash Course - TechWorld", url: "https://www.youtube.com/watch?v=3c-iBn73dDE", duration: "3h", platform: "YouTube" },
              { type: "youtube", title: "GitHub Actions Tutorial - Fireship", url: "https://www.youtube.com/watch?v=eB0nUzAI7M8", duration: "8m", platform: "YouTube" },
              { type: "youtube", title: "CI/CD Pipeline Full Course", url: "https://www.youtube.com/watch?v=R8_veQiYBjI", duration: "4h", platform: "YouTube" }
            ] 
          },
          { 
            title: "Cloud Deployment", 
            description: "Deploy to AWS/Vercel/Railway, environment variables, domain setup", 
            difficulty: "Medium", 
            resources: [
              { type: "documentation", title: "Vercel Deployment Guide", url: "https://vercel.com/docs", platform: "Vercel" },
              { type: "documentation", title: "Railway.app - Easy Deploy", url: "https://docs.railway.app/", platform: "Railway" },
              { type: "youtube", title: "AWS for Beginners - freeCodeCamp", url: "https://www.youtube.com/watch?v=3hLmDS179YE", duration: "5h", platform: "YouTube" }
            ] 
          },
          { 
            title: "System Design Basics", 
            description: "Scalability concepts, caching, load balancing, microservices intro", 
            difficulty: "Hard", 
            resources: [
              { type: "github", title: "System Design Primer - GitHub", url: "https://github.com/donnemartin/system-design-primer", platform: "GitHub" },
              { type: "youtube", title: "System Design for Beginners", url: "https://www.youtube.com/watch?v=MbjObHmDbZo", duration: "1h", platform: "YouTube" },
              { type: "youtube", title: "ByteByteGo - System Design", url: "https://www.youtube.com/@ByteByteGo", platform: "YouTube" }
            ] 
          }
        ],
        capstoneProject: {
          title: "Production-Ready SaaS Application",
          description: "Build a complete SaaS product (e.g., expense tracker, booking system) with professional-grade code",
          requirements: [
            "TypeScript frontend and backend",
            "Minimum 80% test coverage",
            "CI/CD pipeline with automated tests",
            "Deployed to cloud with custom domain",
            "Documentation (README, API docs)",
            "Performance optimized (Lighthouse score 90+)"
          ]
        }
      }
    ]
  },

  // ============================================
  // 📊 DATA SCIENCE
  // ============================================
  "Data Scientist": {
    timeframe: "6 months",
    curriculum: [
      {
        order: 1,
        title: "Phase 1: Python & Math Foundations (Month 1-2)",
        objective: "Build strong programming and mathematical foundations for data science",
        learningSteps: [
          { title: "Python Programming", description: "Python syntax, data structures, functions, OOP, file handling", difficulty: "Easy", resources: [
            { type: "youtube", title: "Python Full Course", url: "https://www.youtube.com/watch?v=_uQrJ0TkZlc", duration: "6h", platform: "YouTube" },
            { type: "course", title: "Kaggle Python Course", url: "https://www.kaggle.com/learn/python", platform: "Kaggle" }
          ] },
          { title: "NumPy & Pandas", description: "Array operations, DataFrames, data cleaning, transformation, aggregation", difficulty: "Medium", resources: [
            { type: "youtube", title: "Pandas Complete Course", url: "https://www.youtube.com/watch?v=vmEHCJofslg", duration: "2h", platform: "YouTube" },
            { type: "course", title: "Kaggle Pandas Course", url: "https://www.kaggle.com/learn/pandas", platform: "Kaggle" }
          ] },
          { title: "Data Visualization", description: "Matplotlib, Seaborn, Plotly for creating insightful visualizations", difficulty: "Easy", resources: [
            { type: "course", title: "Kaggle Data Viz Course", url: "https://www.kaggle.com/learn/data-visualization", platform: "Kaggle" }
          ] },
          { title: "Statistics Fundamentals", description: "Descriptive stats, probability, distributions, hypothesis testing", difficulty: "Medium", resources: [
            { type: "youtube", title: "Statistics Full Course", url: "https://www.youtube.com/watch?v=xxpc-HPKN28", duration: "8h", platform: "YouTube" },
            { type: "course", title: "Khan Academy Statistics", url: "https://www.khanacademy.org/math/statistics-probability", platform: "Khan Academy" }
          ] },
          { title: "Linear Algebra Essentials", description: "Vectors, matrices, eigenvalues for ML algorithms understanding", difficulty: "Medium", resources: [
            { type: "youtube", title: "Essence of Linear Algebra", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab", duration: "3h", platform: "3Blue1Brown" }
          ] },
          { title: "SQL for Data Analysis", description: "Queries, joins, aggregations, window functions, database design", difficulty: "Medium", resources: [
            { type: "youtube", title: "SQL Full Course", url: "https://www.youtube.com/watch?v=HXV3zeQKqGY", duration: "4h", platform: "YouTube" },
            { type: "course", title: "Kaggle SQL Course", url: "https://www.kaggle.com/learn/intro-to-sql", platform: "Kaggle" }
          ] }
        ],
        capstoneProject: {
          title: "Exploratory Data Analysis Report",
          description: "Complete EDA on a real-world dataset (e.g., Kaggle) with insights and visualizations",
          requirements: [
            "Clean and preprocess raw dataset",
            "Minimum 10 meaningful visualizations",
            "Statistical analysis with conclusions",
            "Jupyter notebook with markdown documentation",
            "Presentation-ready summary report"
          ]
        }
      },
      {
        order: 2,
        title: "Phase 2: Machine Learning (Month 3-4)",
        objective: "Master classical ML algorithms and model development lifecycle",
        learningSteps: [
          { title: "Supervised Learning", description: "Linear/logistic regression, decision trees, random forests, SVM, KNN", difficulty: "Medium", resources: [
            { type: "youtube", title: "ML Course for Beginners", url: "https://www.youtube.com/watch?v=NWONeJKn6kc", duration: "10h", platform: "YouTube" },
            { type: "course", title: "Kaggle Intro to ML", url: "https://www.kaggle.com/learn/intro-to-machine-learning", platform: "Kaggle" }
          ] },
          { title: "Unsupervised Learning", description: "K-means clustering, hierarchical clustering, PCA, dimensionality reduction", difficulty: "Medium", resources: [
            { type: "youtube", title: "Unsupervised Learning - StatQuest", url: "https://www.youtube.com/watch?v=Gv9_4yMHFhI", duration: "30m", platform: "YouTube" }
          ] },
          { title: "Model Evaluation", description: "Train/test split, cross-validation, metrics (accuracy, F1, ROC-AUC)", difficulty: "Medium", resources: [
            { type: "youtube", title: "Cross Validation Explained", url: "https://www.youtube.com/watch?v=fSytzGwwBVw", duration: "15m", platform: "StatQuest" }
          ] },
          { title: "Feature Engineering", description: "Feature selection, encoding, scaling, handling imbalanced data", difficulty: "Hard", resources: [
            { type: "course", title: "Kaggle Feature Engineering", url: "https://www.kaggle.com/learn/feature-engineering", platform: "Kaggle" }
          ] },
          { title: "Scikit-Learn Mastery", description: "Pipelines, GridSearchCV, model persistence, advanced preprocessing", difficulty: "Medium", resources: [
            { type: "documentation", title: "Scikit-Learn User Guide", url: "https://scikit-learn.org/stable/user_guide.html", platform: "Scikit-Learn" }
          ] },
          { title: "Time Series Analysis", description: "Trend, seasonality, ARIMA, forecasting techniques", difficulty: "Hard", resources: [
            { type: "youtube", title: "Time Series Analysis", url: "https://www.youtube.com/watch?v=e8Yw4alG16Q", duration: "2h", platform: "YouTube" }
          ] }
        ],
        capstoneProject: {
          title: "End-to-End ML Prediction System",
          description: "Build a complete ML pipeline for a business problem (e.g., churn prediction, price forecasting)",
          requirements: [
            "Problem definition and data collection",
            "Feature engineering pipeline",
            "Compare minimum 3 algorithms",
            "Hyperparameter tuning with GridSearchCV",
            "Model evaluation report with business insights",
            "Save and load model for inference"
          ]
        }
      },
      {
        order: 3,
        title: "Phase 3: Deep Learning & Deployment (Month 5-6)",
        objective: "Learn neural networks and deploy ML models to production",
        learningSteps: [
          { title: "Deep Learning Fundamentals", description: "Neural networks, backpropagation, activation functions, optimizers", difficulty: "Hard", resources: [
            { type: "youtube", title: "Neural Networks from Scratch", url: "https://www.youtube.com/watch?v=Wo5dMEP_BbI", duration: "4h", platform: "3Blue1Brown" },
            { type: "course", title: "Fast.ai Practical DL", url: "https://course.fast.ai/", platform: "Fast.ai" }
          ] },
          { title: "TensorFlow/PyTorch", description: "Build and train neural networks, transfer learning, GPU utilization", difficulty: "Hard", resources: [
            { type: "youtube", title: "PyTorch Full Course", url: "https://www.youtube.com/watch?v=c36lUUr864M", duration: "10h", platform: "YouTube" },
            { type: "documentation", title: "TensorFlow Tutorials", url: "https://www.tensorflow.org/tutorials", platform: "TensorFlow" }
          ] },
          { title: "Computer Vision Basics", description: "CNNs, image classification, object detection fundamentals", difficulty: "Hard", resources: [
            { type: "course", title: "Kaggle Computer Vision", url: "https://www.kaggle.com/learn/computer-vision", platform: "Kaggle" }
          ] },
          { title: "NLP Fundamentals", description: "Text preprocessing, embeddings, RNNs, transformers introduction", difficulty: "Hard", resources: [
            { type: "course", title: "Hugging Face NLP Course", url: "https://huggingface.co/learn/nlp-course", platform: "Hugging Face" }
          ] },
          { title: "ML Deployment", description: "FastAPI/Flask APIs, Docker, model serving, monitoring", difficulty: "Medium", resources: [
            { type: "youtube", title: "Deploy ML Model to Production", url: "https://www.youtube.com/watch?v=SQ7kyhq6P6Y", duration: "30m", platform: "YouTube" }
          ] },
          { title: "MLOps Introduction", description: "Experiment tracking (MLflow), model versioning, CI/CD for ML", difficulty: "Hard", resources: [
            { type: "youtube", title: "MLOps Full Course", url: "https://www.youtube.com/watch?v=9BgIDqAzfuA", duration: "5h", platform: "DataTalks.Club" },
            { type: "github", title: "Made With ML", url: "https://madewithml.com/", platform: "Made With ML" }
          ] }
        ],
        capstoneProject: {
          title: "Deployed AI Application",
          description: "Build and deploy a deep learning application (image classifier, sentiment analyzer, or recommendation system)",
          requirements: [
            "Custom trained deep learning model",
            "REST API for model inference",
            "Docker containerized application",
            "Deployed to cloud (AWS/GCP/Heroku)",
            "Simple web interface for demo",
            "Documentation and model card"
          ]
        }
      }
    ]
  },

  // ============================================
  // 📋 PROJECT MANAGER
  // ============================================
  "Project Manager": {
    timeframe: "6 months",
    curriculum: [
      {
        order: 1,
        title: "Phase 1: PM Foundations (Month 1-2)",
        objective: "Understand project management fundamentals and methodologies",
        learningSteps: [
          { title: "Project Management Basics", description: "Project lifecycle, stakeholders, scope, time, cost, quality constraints", difficulty: "Easy", resources: [
            { type: "course", title: "Google Project Management Certificate", url: "https://www.coursera.org/professional-certificates/google-project-management", platform: "Coursera" }
          ] },
          { title: "Agile & Scrum Framework", description: "Agile manifesto, Scrum roles, ceremonies, artifacts, sprint planning", difficulty: "Medium", resources: [
            { type: "youtube", title: "Scrum in 20 Minutes", url: "https://www.youtube.com/watch?v=SWDhGSZNF9M", duration: "20m", platform: "YouTube" }
          ] },
          { title: "Kanban Methodology", description: "Kanban boards, WIP limits, flow optimization, continuous delivery", difficulty: "Easy", resources: [
            { type: "youtube", title: "Kanban Explained", url: "https://www.youtube.com/watch?v=iVaFVa7HYj4", duration: "10m", platform: "YouTube" }
          ] },
          { title: "Project Documentation", description: "Project charter, requirements docs, user stories, acceptance criteria", difficulty: "Easy", resources: [
            { type: "article", title: "Atlassian Agile Coach", url: "https://www.atlassian.com/agile", platform: "Atlassian" }
          ] },
          { title: "PM Tools Mastery", description: "Jira, Trello, Asana, MS Project, Notion for project tracking", difficulty: "Easy", resources: [
            { type: "documentation", title: "Jira Getting Started", url: "https://www.atlassian.com/software/jira/guides", platform: "Atlassian" }
          ] },
          { title: "Communication Fundamentals", description: "Stakeholder communication, status reports, meeting facilitation", difficulty: "Medium", resources: [
            { type: "youtube", title: "Effective Communication for PMs", url: "https://www.youtube.com/watch?v=gYN_fEdaDHQ", duration: "15m", platform: "YouTube" }
          ] }
        ],
        capstoneProject: {
          title: "Simulated Sprint Management",
          description: "Plan and document a complete 2-week sprint for a hypothetical product feature",
          requirements: [
            "Product backlog with prioritized user stories",
            "Sprint planning documentation",
            "Daily standup simulation logs",
            "Sprint review and retrospective reports",
            "Burndown chart and velocity tracking",
            "Stakeholder status report"
          ]
        }
      },
      {
        order: 2,
        title: "Phase 2: Leadership & Execution (Month 3-4)",
        objective: "Develop leadership skills and master project execution",
        learningSteps: [
          { title: "Team Leadership", description: "Motivation, delegation, conflict resolution, building high-performing teams", difficulty: "Medium", resources: [] },
          { title: "Risk Management", description: "Risk identification, assessment, mitigation strategies, risk registers", difficulty: "Medium", resources: [] },
          { title: "Stakeholder Management", description: "Stakeholder analysis, expectation management, influence strategies", difficulty: "Medium", resources: [] },
          { title: "Budget & Resource Management", description: "Cost estimation, resource allocation, tracking, earned value management", difficulty: "Hard", resources: [] },
          { title: "Quality Management", description: "Quality planning, assurance, control, continuous improvement", difficulty: "Medium", resources: [] },
          { title: "Technical Literacy", description: "Understanding SDLC, APIs, databases, cloud basics for tech PMs", difficulty: "Medium", resources: [] }
        ],
        capstoneProject: {
          title: "Complete Project Plan",
          description: "Create a comprehensive project plan for a real-world product (e.g., mobile app launch)",
          requirements: [
            "Project charter with objectives and success criteria",
            "Work breakdown structure (WBS)",
            "Gantt chart with dependencies and milestones",
            "Risk register with mitigation plans",
            "Resource allocation and budget estimate",
            "Communication plan and RACI matrix"
          ]
        }
      },
      {
        order: 3,
        title: "Phase 3: Advanced PM & Certification Prep (Month 5-6)",
        objective: "Master advanced techniques and prepare for PM certifications",
        learningSteps: [
          { title: "Scaled Agile (SAFe)", description: "SAFe principles, program increment planning, release trains", difficulty: "Hard", resources: [] },
          { title: "Product Management Overlap", description: "Product roadmaps, OKRs, metrics, product-market fit concepts", difficulty: "Medium", resources: [] },
          { title: "Change Management", description: "Managing organizational change, adoption strategies, resistance handling", difficulty: "Medium", resources: [] },
          { title: "Data-Driven PM", description: "Analytics, KPIs, dashboards, using data for decision making", difficulty: "Medium", resources: [] },
          { title: "PMP/PSM Certification Prep", description: "Exam domains, practice questions, study strategies", difficulty: "Hard", resources: [
            { type: "course", title: "PMP Exam Prep", url: "https://www.pmi.org/certifications/project-management-pmp", platform: "PMI" }
          ] },
          { title: "Portfolio Management", description: "Managing multiple projects, prioritization frameworks, resource optimization", difficulty: "Hard", resources: [] }
        ],
        capstoneProject: {
          title: "Portfolio Case Study & Certification",
          description: "Create a PM portfolio and pass a certification exam",
          requirements: [
            "Portfolio with 3 documented project case studies",
            "Each case study: problem, approach, outcomes, lessons learned",
            "Pass PSM I or CAPM practice exam (80%+ score)",
            "LinkedIn profile optimized for PM roles",
            "Mock interview preparation with STAR responses",
            "Networking: Connect with 10 PMs, join 2 communities"
          ]
        }
      }
    ]
  }
};

/**
 * Get template by role (fuzzy matching)
 */
export const getTemplateByRole = (role) => {
  const normalizedRole = role.toLowerCase();
  
  if (normalizedRole.includes('software') || normalizedRole.includes('developer') || normalizedRole.includes('engineer') || normalizedRole.includes('full stack') || normalizedRole.includes('frontend') || normalizedRole.includes('backend') || normalizedRole.includes('web')) {
    return { ...roadmapTemplates["Software Developer"], matchedRole: "Software Developer" };
  }
  
  if (normalizedRole.includes('data') || normalizedRole.includes('scientist') || normalizedRole.includes('machine learning') || normalizedRole.includes('ml') || normalizedRole.includes('ai') || normalizedRole.includes('analyst')) {
    return { ...roadmapTemplates["Data Scientist"], matchedRole: "Data Scientist" };
  }
  
  if (normalizedRole.includes('project') || normalizedRole.includes('manager') || normalizedRole.includes('scrum') || normalizedRole.includes('agile') || normalizedRole.includes('product')) {
    return { ...roadmapTemplates["Project Manager"], matchedRole: "Project Manager" };
  }
  
  // Default fallback
  return { ...roadmapTemplates["Software Developer"], matchedRole: "Software Developer" };
};

export default roadmapTemplates;
