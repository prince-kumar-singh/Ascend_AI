/**
 * 📝 Phase Quiz Templates for Career Roadmaps
 * Each phase has 10 questions covering the learning material
 */

export const softwareDeveloperQuizzes = {
  // ============================================
  // PHASE 1: Foundations Quiz
  // ============================================
  phase1: {
    title: "Foundations Assessment",
    description: "Test your knowledge of programming fundamentals, Git, HTML/CSS, and JavaScript basics",
    timeLimit: 900, // 15 minutes
    passThreshold: 80,
    questions: [
      {
        question: "What is the correct way to declare a constant variable in JavaScript?",
        options: ["var PI = 3.14", "let PI = 3.14", "const PI = 3.14", "constant PI = 3.14"],
        correctAnswer: 2,
        explanation: "The 'const' keyword is used to declare constants in JavaScript that cannot be reassigned.",
        difficulty: "Easy"
      },
      {
        question: "Which Git command is used to create a new branch?",
        options: ["git new branch", "git branch <name>", "git create branch", "git checkout branch"],
        correctAnswer: 1,
        explanation: "git branch <name> creates a new branch. Use 'git checkout -b <name>' to create and switch to it.",
        difficulty: "Easy"
      },
      {
        question: "What does CSS Flexbox property 'justify-content: space-between' do?",
        options: [
          "Centers items horizontally",
          "Distributes items with equal space between them",
          "Aligns items to the start",
          "Wraps items to next line"
        ],
        correctAnswer: 1,
        explanation: "space-between distributes items evenly with the first item at the start and last at the end.",
        difficulty: "Medium"
      },
      {
        question: "What is the output of: console.log(typeof [])",
        options: ["array", "object", "undefined", "list"],
        correctAnswer: 1,
        explanation: "In JavaScript, arrays are objects. typeof [] returns 'object'.",
        difficulty: "Medium"
      },
      {
        question: "Which HTML5 element is used for navigation links?",
        options: ["<navigation>", "<nav>", "<menu>", "<links>"],
        correctAnswer: 1,
        explanation: "The <nav> element is the semantic HTML5 element for navigation sections.",
        difficulty: "Easy"
      },
      {
        question: "What does 'async/await' help with in JavaScript?",
        options: [
          "Making code run faster",
          "Handling asynchronous operations more readably",
          "Creating multiple threads",
          "Defining classes"
        ],
        correctAnswer: 1,
        explanation: "async/await provides a cleaner syntax for handling Promises and asynchronous code.",
        difficulty: "Medium"
      },
      {
        question: "What is the time complexity of accessing an element in an array by index?",
        options: ["O(n)", "O(log n)", "O(1)", "O(n²)"],
        correctAnswer: 2,
        explanation: "Array access by index is O(1) - constant time, as arrays have direct memory access.",
        difficulty: "Medium"
      },
      {
        question: "Which CSS property is used to make a website responsive?",
        options: ["@responsive", "@media", "@screen", "@device"],
        correctAnswer: 1,
        explanation: "@media queries allow you to apply CSS based on device characteristics like screen width.",
        difficulty: "Easy"
      },
      {
        question: "What is the purpose of the 'git pull' command?",
        options: [
          "Upload local changes to remote",
          "Download and merge remote changes",
          "Create a new repository",
          "Delete a branch"
        ],
        correctAnswer: 1,
        explanation: "git pull fetches changes from the remote repository and merges them into your local branch.",
        difficulty: "Easy"
      },
      {
        question: "What does the spread operator (...) do in JavaScript?",
        options: [
          "Multiplies numbers",
          "Expands iterables into individual elements",
          "Creates a new function",
          "Defines rest parameters only"
        ],
        correctAnswer: 1,
        explanation: "The spread operator expands arrays/objects into individual elements, useful for copying or merging.",
        difficulty: "Medium"
      }
    ]
  },

  // ============================================
  // PHASE 2: Frontend & Backend Quiz
  // ============================================
  phase2: {
    title: "Full-Stack Development Assessment",
    description: "Test your knowledge of React, Node.js, Express, MongoDB, and API development",
    timeLimit: 900,
    passThreshold: 80,
    questions: [
      {
        question: "What hook is used to manage side effects in React functional components?",
        options: ["useState", "useEffect", "useContext", "useReducer"],
        correctAnswer: 1,
        explanation: "useEffect is used for side effects like data fetching, subscriptions, and DOM manipulation.",
        difficulty: "Easy"
      },
      {
        question: "In Express.js, what does middleware do?",
        options: [
          "Stores data in database",
          "Processes requests before they reach route handlers",
          "Renders HTML pages",
          "Connects to frontend"
        ],
        correctAnswer: 1,
        explanation: "Middleware functions have access to request/response objects and can modify them or end the cycle.",
        difficulty: "Medium"
      },
      {
        question: "What is the correct way to update state in React based on previous state?",
        options: [
          "setCount(count + 1)",
          "setCount(prev => prev + 1)",
          "count = count + 1",
          "this.setState(count + 1)"
        ],
        correctAnswer: 1,
        explanation: "Using a callback function ensures you're working with the latest state value.",
        difficulty: "Medium"
      },
      {
        question: "What does MongoDB's 'findOneAndUpdate' method return by default?",
        options: [
          "The updated document",
          "The original document before update",
          "The update count",
          "A boolean"
        ],
        correctAnswer: 1,
        explanation: "By default, it returns the original document. Use { new: true } option to get the updated one.",
        difficulty: "Medium"
      },
      {
        question: "What HTTP status code indicates 'Unauthorized'?",
        options: ["400", "401", "403", "404"],
        correctAnswer: 1,
        explanation: "401 means authentication is required. 403 means authenticated but not authorized.",
        difficulty: "Easy"
      },
      {
        question: "What is the purpose of React's 'key' prop in lists?",
        options: [
          "Styling list items",
          "Helping React identify which items changed",
          "Sorting the list",
          "Filtering items"
        ],
        correctAnswer: 1,
        explanation: "Keys help React's reconciliation algorithm identify changes, additions, and removals efficiently.",
        difficulty: "Medium"
      },
      {
        question: "What does JWT stand for?",
        options: [
          "JavaScript Web Token",
          "JSON Web Token",
          "Java Web Token",
          "JSON Write Token"
        ],
        correctAnswer: 1,
        explanation: "JSON Web Token is a compact, URL-safe means of representing claims between parties.",
        difficulty: "Easy"
      },
      {
        question: "Which Mongoose method is used to define a relationship between collections?",
        options: ["ref", "link", "join", "connect"],
        correctAnswer: 0,
        explanation: "The 'ref' property in schema definitions creates references to other collections for population.",
        difficulty: "Medium"
      },
      {
        question: "What is the Context API used for in React?",
        options: [
          "Making HTTP requests",
          "Sharing state without prop drilling",
          "Handling forms",
          "Routing between pages"
        ],
        correctAnswer: 1,
        explanation: "Context provides a way to pass data through the component tree without manually passing props.",
        difficulty: "Medium"
      },
      {
        question: "What does CORS stand for and why is it important?",
        options: [
          "Cross-Origin Resource Sharing - controls cross-domain requests",
          "Common Origin Request Service - manages API calls",
          "Central Operation Response System - handles responses",
          "Cross-Origin Redirect Service - handles redirects"
        ],
        correctAnswer: 0,
        explanation: "CORS is a security mechanism that controls which domains can access your API resources.",
        difficulty: "Medium"
      }
    ]
  },

  // ============================================
  // PHASE 3: Advanced & Production Quiz
  // ============================================
  phase3: {
    title: "Advanced Development Assessment",
    description: "Test your knowledge of TypeScript, Testing, DevOps, and System Design",
    timeLimit: 900,
    passThreshold: 80,
    questions: [
      {
        question: "What is the difference between 'interface' and 'type' in TypeScript?",
        options: [
          "No difference, they're the same",
          "Interface can be extended, type cannot",
          "Interface for objects, type for primitives only",
          "Interface can be extended/merged, type is more flexible for unions"
        ],
        correctAnswer: 3,
        explanation: "Interfaces support declaration merging and extension. Types support unions, intersections more elegantly.",
        difficulty: "Medium"
      },
      {
        question: "What is the purpose of 'describe' and 'it' in Jest?",
        options: [
          "Define variables and functions",
          "Group tests and define individual test cases",
          "Import and export modules",
          "Mock functions and modules"
        ],
        correctAnswer: 1,
        explanation: "'describe' groups related tests, 'it' (or 'test') defines individual test cases.",
        difficulty: "Easy"
      },
      {
        question: "What is a Docker container?",
        options: [
          "A virtual machine",
          "A lightweight, isolated environment running an application",
          "A type of database",
          "A cloud server"
        ],
        correctAnswer: 1,
        explanation: "Containers package an application with its dependencies, isolated from other containers and the host.",
        difficulty: "Medium"
      },
      {
        question: "What does CI/CD stand for?",
        options: [
          "Code Integration/Code Deployment",
          "Continuous Integration/Continuous Delivery",
          "Central Integration/Central Delivery",
          "Common Integration/Common Deployment"
        ],
        correctAnswer: 1,
        explanation: "CI/CD automates building, testing, and deploying code changes frequently and reliably.",
        difficulty: "Easy"
      },
      {
        question: "What TypeScript utility type makes all properties optional?",
        options: ["Optional<T>", "Partial<T>", "Maybe<T>", "Nullable<T>"],
        correctAnswer: 1,
        explanation: "Partial<T> constructs a type with all properties of T set to optional.",
        difficulty: "Medium"
      },
      {
        question: "What is the purpose of load balancing?",
        options: [
          "Reducing code size",
          "Distributing traffic across multiple servers",
          "Compressing files",
          "Encrypting data"
        ],
        correctAnswer: 1,
        explanation: "Load balancers distribute incoming traffic across multiple servers to improve availability and performance.",
        difficulty: "Medium"
      },
      {
        question: "What is React.memo used for?",
        options: [
          "Storing component state",
          "Memoizing component to prevent unnecessary re-renders",
          "Creating memos/notes in the app",
          "Memorizing user data"
        ],
        correctAnswer: 1,
        explanation: "React.memo is a higher-order component that memoizes the result, skipping re-render if props unchanged.",
        difficulty: "Medium"
      },
      {
        question: "What is the purpose of GitHub Actions?",
        options: [
          "Managing GitHub issues",
          "Automating workflows like CI/CD",
          "Creating GitHub repositories",
          "Managing team permissions"
        ],
        correctAnswer: 1,
        explanation: "GitHub Actions automates workflows like testing, building, and deploying code on events like push/PR.",
        difficulty: "Easy"
      },
      {
        question: "What is horizontal scaling?",
        options: [
          "Adding more CPU to a server",
          "Adding more servers to handle load",
          "Increasing RAM",
          "Upgrading storage"
        ],
        correctAnswer: 1,
        explanation: "Horizontal scaling (scaling out) adds more machines. Vertical scaling (scaling up) adds more resources to one machine.",
        difficulty: "Medium"
      },
      {
        question: "What does 'expect().toHaveBeenCalledWith()' test in Jest?",
        options: [
          "If a function exists",
          "If a mock function was called with specific arguments",
          "If a variable has a value",
          "If a component rendered"
        ],
        correctAnswer: 1,
        explanation: "toHaveBeenCalledWith verifies that a mock function was called with specific arguments.",
        difficulty: "Medium"
      }
    ]
  }
};

export const dataScienceQuizzes = {
  phase1: {
    title: "Python & Math Foundations Assessment",
    description: "Test your knowledge of Python, NumPy, Pandas, and Statistics",
    timeLimit: 900,
    passThreshold: 80,
    questions: [
      {
        question: "What does pandas DataFrame.groupby() do?",
        options: [
          "Sorts the data",
          "Groups data for aggregation operations",
          "Filters rows",
          "Joins two DataFrames"
        ],
        correctAnswer: 1,
        explanation: "groupby splits data into groups based on criteria, allowing aggregate operations on each group.",
        difficulty: "Medium"
      },
      {
        question: "What is the difference between mean and median?",
        options: [
          "They're the same",
          "Mean is average, median is middle value",
          "Mean is middle value, median is average",
          "Both are modes"
        ],
        correctAnswer: 1,
        explanation: "Mean is the sum divided by count. Median is the middle value when sorted. Median is robust to outliers.",
        difficulty: "Easy"
      },
      {
        question: "What NumPy function creates an array of zeros?",
        options: ["np.empty()", "np.zeros()", "np.null()", "np.blank()"],
        correctAnswer: 1,
        explanation: "np.zeros(shape) creates an array filled with zeros of the specified shape.",
        difficulty: "Easy"
      },
      {
        question: "What is a p-value in hypothesis testing?",
        options: [
          "Probability of the hypothesis being true",
          "Probability of observing results if null hypothesis is true",
          "Percentage of data points",
          "Power of the test"
        ],
        correctAnswer: 1,
        explanation: "P-value is the probability of obtaining results at least as extreme as observed, assuming null hypothesis is true.",
        difficulty: "Medium"
      },
      {
        question: "How do you handle missing values in pandas?",
        options: [
          "df.remove_na()",
          "df.dropna() or df.fillna()",
          "df.delete_missing()",
          "df.clean()"
        ],
        correctAnswer: 1,
        explanation: "dropna() removes rows with missing values, fillna() replaces them with specified values.",
        difficulty: "Easy"
      },
      {
        question: "What is a normal distribution?",
        options: [
          "Data distributed randomly",
          "Bell-shaped symmetric distribution",
          "Data with equal frequencies",
          "Distribution with no outliers"
        ],
        correctAnswer: 1,
        explanation: "Normal distribution is bell-shaped, symmetric around the mean, with 68% of data within 1 standard deviation.",
        difficulty: "Medium"
      },
      {
        question: "What SQL clause is used to filter grouped results?",
        options: ["WHERE", "HAVING", "FILTER", "GROUP FILTER"],
        correctAnswer: 1,
        explanation: "HAVING filters groups after GROUP BY, while WHERE filters rows before grouping.",
        difficulty: "Medium"
      },
      {
        question: "What does correlation coefficient measure?",
        options: [
          "Causation between variables",
          "Linear relationship strength between variables",
          "Difference between variables",
          "Sum of variables"
        ],
        correctAnswer: 1,
        explanation: "Correlation (-1 to 1) measures the strength and direction of linear relationship. It doesn't imply causation.",
        difficulty: "Medium"
      },
      {
        question: "What is vectorization in NumPy?",
        options: [
          "Creating vectors",
          "Operating on entire arrays without loops",
          "Converting data to vectors",
          "Plotting vectors"
        ],
        correctAnswer: 1,
        explanation: "Vectorization applies operations to entire arrays at once, which is much faster than Python loops.",
        difficulty: "Medium"
      },
      {
        question: "Which plot is best for showing distribution of a single variable?",
        options: ["Scatter plot", "Histogram", "Line plot", "Bar chart"],
        correctAnswer: 1,
        explanation: "Histograms show frequency distribution of a single variable by dividing data into bins.",
        difficulty: "Easy"
      }
    ]
  },
  phase2: {
    title: "Machine Learning Assessment",
    description: "Test your knowledge of ML algorithms, evaluation metrics, and Scikit-Learn",
    timeLimit: 900,
    passThreshold: 80,
    questions: [
      {
        question: "What is overfitting?",
        options: [
          "Model performs well on all data",
          "Model learns training data too well, fails on new data",
          "Model is too simple",
          "Model trains too fast"
        ],
        correctAnswer: 1,
        explanation: "Overfitting occurs when a model memorizes training data including noise, performing poorly on unseen data.",
        difficulty: "Easy"
      },
      {
        question: "When should you use classification vs regression?",
        options: [
          "Classification for continuous, regression for categories",
          "Classification for categories, regression for continuous values",
          "They're interchangeable",
          "Classification for numbers, regression for text"
        ],
        correctAnswer: 1,
        explanation: "Classification predicts discrete categories (spam/not spam). Regression predicts continuous values (price).",
        difficulty: "Easy"
      },
      {
        question: "What does cross-validation do?",
        options: [
          "Validates user input",
          "Evaluates model on multiple train/test splits",
          "Crosses out invalid data",
          "Validates between two models"
        ],
        correctAnswer: 1,
        explanation: "Cross-validation splits data into k folds, training on k-1 and testing on 1, rotating through all folds.",
        difficulty: "Medium"
      },
      {
        question: "What is the purpose of feature scaling?",
        options: [
          "Reducing number of features",
          "Bringing features to similar ranges",
          "Increasing feature importance",
          "Creating new features"
        ],
        correctAnswer: 1,
        explanation: "Scaling (normalization/standardization) prevents features with larger ranges from dominating the model.",
        difficulty: "Medium"
      },
      {
        question: "What metric is best for imbalanced classification?",
        options: ["Accuracy", "F1-Score or AUC-ROC", "MSE", "R-squared"],
        correctAnswer: 1,
        explanation: "With imbalanced data, accuracy is misleading. F1-Score and AUC-ROC better capture performance.",
        difficulty: "Medium"
      },
      {
        question: "What is the difference between bagging and boosting?",
        options: [
          "They're the same",
          "Bagging trains in parallel, boosting trains sequentially",
          "Bagging uses one model, boosting uses multiple",
          "Bagging is for classification only"
        ],
        correctAnswer: 1,
        explanation: "Bagging (Random Forest) trains models in parallel on random subsets. Boosting trains sequentially, focusing on errors.",
        difficulty: "Hard"
      },
      {
        question: "What does PCA do?",
        options: [
          "Predicts class labels",
          "Reduces dimensions while preserving variance",
          "Clusters data points",
          "Handles missing values"
        ],
        correctAnswer: 1,
        explanation: "Principal Component Analysis reduces dimensionality by projecting data onto directions of maximum variance.",
        difficulty: "Medium"
      },
      {
        question: "What is regularization?",
        options: [
          "Making data regular",
          "Adding penalty to prevent overfitting",
          "Regular training schedule",
          "Normalizing outputs"
        ],
        correctAnswer: 1,
        explanation: "Regularization (L1/L2) adds penalty terms to the loss function to prevent overfitting by constraining model complexity.",
        difficulty: "Medium"
      },
      {
        question: "How does K-Means clustering work?",
        options: [
          "Assigns points to K nearest neighbors",
          "Iteratively assigns points to nearest centroid and updates centroids",
          "Creates K decision trees",
          "Uses K features for clustering"
        ],
        correctAnswer: 1,
        explanation: "K-Means iteratively assigns points to nearest centroid, then recalculates centroids until convergence.",
        difficulty: "Medium"
      },
      {
        question: "What is the bias-variance tradeoff?",
        options: [
          "Choosing between two models",
          "Balance between underfitting (high bias) and overfitting (high variance)",
          "Trading speed for accuracy",
          "Balancing training and test data"
        ],
        correctAnswer: 1,
        explanation: "High bias = underfitting (too simple). High variance = overfitting (too complex). We seek the optimal balance.",
        difficulty: "Hard"
      }
    ]
  },
  phase3: {
    title: "Deep Learning & Deployment Assessment",
    description: "Test your knowledge of neural networks, frameworks, and MLOps",
    timeLimit: 900,
    passThreshold: 80,
    questions: [
      {
        question: "What is backpropagation?",
        options: [
          "Moving data backwards",
          "Algorithm to calculate gradients for weight updates",
          "Type of neural network",
          "Backward data loading"
        ],
        correctAnswer: 1,
        explanation: "Backpropagation calculates gradients of the loss with respect to weights using the chain rule for optimization.",
        difficulty: "Medium"
      },
      {
        question: "What is the purpose of activation functions?",
        options: [
          "Activating the network",
          "Introducing non-linearity to learn complex patterns",
          "Speeding up training",
          "Reducing parameters"
        ],
        correctAnswer: 1,
        explanation: "Activation functions (ReLU, Sigmoid) add non-linearity, enabling networks to learn complex relationships.",
        difficulty: "Medium"
      },
      {
        question: "What is a CNN best suited for?",
        options: [
          "Time series data",
          "Image/spatial data processing",
          "Text generation",
          "Tabular data"
        ],
        correctAnswer: 1,
        explanation: "Convolutional Neural Networks excel at image tasks using convolution layers that detect spatial patterns.",
        difficulty: "Easy"
      },
      {
        question: "What does dropout do during training?",
        options: [
          "Drops slow training examples",
          "Randomly deactivates neurons to prevent overfitting",
          "Removes layers",
          "Decreases learning rate"
        ],
        correctAnswer: 1,
        explanation: "Dropout randomly sets neuron outputs to zero during training, preventing co-adaptation and reducing overfitting.",
        difficulty: "Medium"
      },
      {
        question: "What is transfer learning?",
        options: [
          "Transferring data between models",
          "Using pre-trained models on new tasks",
          "Moving models between computers",
          "Transferring gradients"
        ],
        correctAnswer: 1,
        explanation: "Transfer learning uses knowledge from pre-trained models (on large datasets) for new, related tasks.",
        difficulty: "Easy"
      },
      {
        question: "What is the vanishing gradient problem?",
        options: [
          "Gradients becoming too large",
          "Gradients approaching zero, stopping learning in deep networks",
          "Memory running out",
          "Network disappearing"
        ],
        correctAnswer: 1,
        explanation: "In deep networks, gradients can become extremely small during backprop, preventing earlier layers from learning.",
        difficulty: "Hard"
      },
      {
        question: "What is MLflow used for?",
        options: [
          "Building ML models",
          "Experiment tracking, model management, and deployment",
          "Data preprocessing",
          "Feature engineering"
        ],
        correctAnswer: 1,
        explanation: "MLflow is an MLOps platform for tracking experiments, packaging code, and deploying models.",
        difficulty: "Medium"
      },
      {
        question: "What format is commonly used for serving ML models?",
        options: ["PDF", "ONNX or SavedModel", "JPEG", "XML"],
        correctAnswer: 1,
        explanation: "ONNX (Open Neural Network Exchange) and TensorFlow SavedModel are standard formats for model deployment.",
        difficulty: "Medium"
      },
      {
        question: "What is a REST API in the context of ML deployment?",
        options: [
          "A resting state for models",
          "HTTP endpoints to serve model predictions",
          "A type of neural network",
          "Data storage format"
        ],
        correctAnswer: 1,
        explanation: "REST APIs expose model inference via HTTP endpoints, allowing applications to get predictions.",
        difficulty: "Easy"
      },
      {
        question: "What is model drift?",
        options: [
          "Model moving to different server",
          "Degradation of model performance over time due to data changes",
          "Model becoming faster",
          "Network latency"
        ],
        correctAnswer: 1,
        explanation: "Model drift occurs when the relationship between inputs and outputs changes, requiring model retraining.",
        difficulty: "Medium"
      }
    ]
  }
};

export const projectManagerQuizzes = {
  phase1: {
    title: "PM Foundations Assessment",
    description: "Test your knowledge of project management basics, Agile, and Scrum",
    timeLimit: 900,
    passThreshold: 80,
    questions: [
      {
        question: "What are the four phases of the project lifecycle?",
        options: [
          "Plan, Do, Check, Act",
          "Initiation, Planning, Execution, Closure",
          "Start, Middle, End, Review",
          "Design, Build, Test, Deploy"
        ],
        correctAnswer: 1,
        explanation: "The standard project lifecycle includes Initiation, Planning, Execution (with Monitoring/Control), and Closure.",
        difficulty: "Easy"
      },
      {
        question: "What is a Sprint in Scrum?",
        options: [
          "A long-term goal",
          "A time-boxed iteration (usually 2-4 weeks)",
          "A type of meeting",
          "A project phase"
        ],
        correctAnswer: 1,
        explanation: "A Sprint is a fixed-length iteration where a team works to complete a set of committed work items.",
        difficulty: "Easy"
      },
      {
        question: "Who is responsible for the Product Backlog in Scrum?",
        options: ["Scrum Master", "Development Team", "Product Owner", "Stakeholders"],
        correctAnswer: 2,
        explanation: "The Product Owner owns and prioritizes the Product Backlog, representing stakeholder needs.",
        difficulty: "Easy"
      },
      {
        question: "What is a user story?",
        options: [
          "A user's biography",
          "A short description of a feature from the user's perspective",
          "A bug report",
          "A technical specification"
        ],
        correctAnswer: 1,
        explanation: "User stories follow: 'As a [user], I want [feature] so that [benefit]' - focusing on user value.",
        difficulty: "Easy"
      },
      {
        question: "What is WIP limit in Kanban?",
        options: [
          "Maximum project duration",
          "Maximum items in a workflow stage at once",
          "Minimum team size",
          "Budget limit"
        ],
        correctAnswer: 1,
        explanation: "WIP (Work In Progress) limits cap how many items can be in each column, preventing overload.",
        difficulty: "Medium"
      },
      {
        question: "What is the purpose of a Daily Standup?",
        options: [
          "Planning the entire sprint",
          "Quick sync on progress, plans, and blockers",
          "Reviewing completed work",
          "Training team members"
        ],
        correctAnswer: 1,
        explanation: "Daily Standups are brief (15 min) syncs where team shares: done yesterday, doing today, any blockers.",
        difficulty: "Easy"
      },
      {
        question: "What is a burndown chart?",
        options: [
          "Chart showing team burnout",
          "Visual of remaining work vs time in a sprint",
          "Cost tracking chart",
          "Risk assessment diagram"
        ],
        correctAnswer: 1,
        explanation: "Burndown charts show remaining work (story points) over the sprint timeline, tracking progress.",
        difficulty: "Medium"
      },
      {
        question: "What does the Scrum Master do?",
        options: [
          "Manages the team directly",
          "Facilitates Scrum, removes impediments, coaches the team",
          "Owns the product",
          "Writes code"
        ],
        correctAnswer: 1,
        explanation: "The Scrum Master is a servant-leader who facilitates ceremonies, removes blockers, and coaches on Scrum.",
        difficulty: "Medium"
      },
      {
        question: "What is the difference between Agile and Waterfall?",
        options: [
          "No difference",
          "Agile is iterative/adaptive, Waterfall is sequential/predictive",
          "Waterfall is faster",
          "Agile has no planning"
        ],
        correctAnswer: 1,
        explanation: "Waterfall follows sequential phases. Agile delivers incrementally with flexibility to adapt.",
        difficulty: "Medium"
      },
      {
        question: "What are acceptance criteria?",
        options: [
          "Team hiring standards",
          "Conditions a user story must meet to be considered done",
          "Sprint goals",
          "Project milestones"
        ],
        correctAnswer: 1,
        explanation: "Acceptance criteria define specific conditions that must be met for a user story to be accepted as complete.",
        difficulty: "Medium"
      }
    ]
  },
  phase2: {
    title: "Leadership & Execution Assessment",
    description: "Test your knowledge of team leadership, risk management, and project execution",
    timeLimit: 900,
    passThreshold: 80,
    questions: [
      {
        question: "What is a RACI matrix?",
        options: [
          "Risk assessment tool",
          "Chart defining Responsible, Accountable, Consulted, Informed roles",
          "Budget tracking matrix",
          "Time management tool"
        ],
        correctAnswer: 1,
        explanation: "RACI clarifies roles: Responsible (does work), Accountable (owner), Consulted, Informed.",
        difficulty: "Medium"
      },
      {
        question: "What is the risk response strategy 'Mitigate'?",
        options: [
          "Accept the risk",
          "Reduce likelihood or impact of the risk",
          "Transfer risk to another party",
          "Avoid the risk entirely"
        ],
        correctAnswer: 1,
        explanation: "Mitigation involves taking actions to reduce the probability or impact of a risk occurring.",
        difficulty: "Medium"
      },
      {
        question: "What is Earned Value Management (EVM)?",
        options: [
          "Tracking team earnings",
          "Method to measure project performance using scope, schedule, and cost",
          "Revenue tracking",
          "Bonus calculation"
        ],
        correctAnswer: 1,
        explanation: "EVM integrates scope, schedule, and cost baselines to assess project performance and forecast outcomes.",
        difficulty: "Hard"
      },
      {
        question: "What is a stakeholder register?",
        options: [
          "Sign-in sheet for meetings",
          "Document listing stakeholders, their interests, and influence",
          "Financial ledger",
          "Team roster"
        ],
        correctAnswer: 1,
        explanation: "A stakeholder register identifies stakeholders, their expectations, interests, and influence on the project.",
        difficulty: "Medium"
      },
      {
        question: "What is the critical path?",
        options: [
          "The most important tasks",
          "Longest sequence of dependent tasks determining project duration",
          "Path to project approval",
          "High-risk tasks"
        ],
        correctAnswer: 1,
        explanation: "The critical path is the longest path through the project network; delays here delay the project.",
        difficulty: "Medium"
      },
      {
        question: "What does 'scope creep' mean?",
        options: [
          "Team members leaving",
          "Uncontrolled expansion of project scope",
          "Budget reduction",
          "Timeline compression"
        ],
        correctAnswer: 1,
        explanation: "Scope creep is gradual expansion of scope without corresponding changes to time, budget, or resources.",
        difficulty: "Easy"
      },
      {
        question: "How should conflicts be managed in a team?",
        options: [
          "Ignore them",
          "Address early, focus on issues not people, seek win-win",
          "Let management decide",
          "Remove conflicting members"
        ],
        correctAnswer: 1,
        explanation: "Effective conflict resolution addresses issues early, focuses on problems not personalities, and seeks collaborative solutions.",
        difficulty: "Medium"
      },
      {
        question: "What is a Work Breakdown Structure (WBS)?",
        options: [
          "Team organization chart",
          "Hierarchical decomposition of project deliverables",
          "Budget breakdown",
          "Risk breakdown"
        ],
        correctAnswer: 1,
        explanation: "WBS breaks down the project into smaller, manageable components for planning and tracking.",
        difficulty: "Medium"
      },
      {
        question: "What is the purpose of a change control process?",
        options: [
          "Prevent all changes",
          "Formally evaluate and manage project changes",
          "Track team changes",
          "Control version numbers"
        ],
        correctAnswer: 1,
        explanation: "Change control ensures changes are formally requested, evaluated, approved, and documented.",
        difficulty: "Medium"
      },
      {
        question: "What makes an effective project status report?",
        options: [
          "Maximum detail",
          "Clear, concise summary of progress, issues, and next steps",
          "Technical specifications",
          "Daily updates only"
        ],
        correctAnswer: 1,
        explanation: "Effective reports are concise, highlight key metrics, progress, risks, and upcoming milestones for stakeholders.",
        difficulty: "Easy"
      }
    ]
  },
  phase3: {
    title: "Advanced PM & Certification Assessment",
    description: "Test your knowledge of SAFe, product management, and PM certification concepts",
    timeLimit: 900,
    passThreshold: 80,
    questions: [
      {
        question: "What is SAFe (Scaled Agile Framework)?",
        options: [
          "A security protocol",
          "Framework for scaling Agile across large organizations",
          "A project management software",
          "A certification body"
        ],
        correctAnswer: 1,
        explanation: "SAFe provides guidance for scaling Agile practices across teams, programs, and portfolios in large enterprises.",
        difficulty: "Medium"
      },
      {
        question: "What is a PI (Program Increment) in SAFe?",
        options: [
          "Personal improvement plan",
          "Time-boxed planning interval (8-12 weeks)",
          "Performance indicator",
          "Project initiation"
        ],
        correctAnswer: 1,
        explanation: "A Program Increment is an 8-12 week timebox during which an Agile Release Train delivers incremental value.",
        difficulty: "Medium"
      },
      {
        question: "What are OKRs?",
        options: [
          "Operational Key Reports",
          "Objectives and Key Results",
          "Organizational Knowledge Requirements",
          "Outcome Key Ratios"
        ],
        correctAnswer: 1,
        explanation: "OKRs define ambitious Objectives with measurable Key Results to track goal achievement.",
        difficulty: "Easy"
      },
      {
        question: "What is product-market fit?",
        options: [
          "Physical product dimensions",
          "When a product satisfies strong market demand",
          "Market research process",
          "Product pricing strategy"
        ],
        correctAnswer: 1,
        explanation: "Product-market fit occurs when a product meets a strong market need, indicated by organic growth and retention.",
        difficulty: "Medium"
      },
      {
        question: "What is the iron triangle of project management?",
        options: [
          "Team, tools, process",
          "Scope, time, cost (quality in center)",
          "Plan, execute, close",
          "Risk, issue, change"
        ],
        correctAnswer: 1,
        explanation: "The iron triangle (triple constraint) shows scope, time, and cost are interdependent. Change one, others are affected.",
        difficulty: "Easy"
      },
      {
        question: "What is a retrospective's primary purpose?",
        options: [
          "Blame team members",
          "Continuous improvement through reflection",
          "Plan next sprint",
          "Review metrics"
        ],
        correctAnswer: 1,
        explanation: "Retrospectives focus on what went well, what didn't, and how the team can improve in the next iteration.",
        difficulty: "Easy"
      },
      {
        question: "What is a product roadmap?",
        options: [
          "Physical directions to product",
          "High-level visual timeline of product evolution and features",
          "Detailed technical specification",
          "Marketing plan"
        ],
        correctAnswer: 1,
        explanation: "A product roadmap communicates the vision, direction, and planned evolution of a product over time.",
        difficulty: "Easy"
      },
      {
        question: "What is velocity in Agile?",
        options: [
          "Speed of development",
          "Amount of work completed per sprint (story points)",
          "Time to market",
          "Team size"
        ],
        correctAnswer: 1,
        explanation: "Velocity measures story points completed per sprint, used for forecasting future capacity.",
        difficulty: "Medium"
      },
      {
        question: "What does PMP certification demonstrate?",
        options: [
          "Product management skills",
          "Project management competence per PMI standards",
          "Programming ability",
          "Scrum mastery"
        ],
        correctAnswer: 1,
        explanation: "PMP (Project Management Professional) certifies competence in leading projects per PMI's standards.",
        difficulty: "Easy"
      },
      {
        question: "What is the difference between a program and a project?",
        options: [
          "No difference",
          "A program is a group of related projects managed together",
          "A program is smaller than a project",
          "Programs don't have managers"
        ],
        correctAnswer: 1,
        explanation: "A program is a collection of related projects managed coordinatedly to achieve benefits not possible individually.",
        difficulty: "Medium"
      }
    ]
  }
};

export const getQuizzesForRole = (role) => {
  const normalizedRole = role.toLowerCase();
  
  if (normalizedRole.includes('software') || normalizedRole.includes('developer') || normalizedRole.includes('engineer')) {
    return softwareDeveloperQuizzes;
  }
  
  if (normalizedRole.includes('data') || normalizedRole.includes('scientist') || normalizedRole.includes('ml') || normalizedRole.includes('analyst')) {
    return dataScienceQuizzes;
  }
  
  if (normalizedRole.includes('project') || normalizedRole.includes('manager') || normalizedRole.includes('scrum')) {
    return projectManagerQuizzes;
  }
  
  return softwareDeveloperQuizzes;
};

export default { softwareDeveloperQuizzes, dataScienceQuizzes, projectManagerQuizzes, getQuizzesForRole };
