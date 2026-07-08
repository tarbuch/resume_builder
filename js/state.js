// state.js — Manages resume data state, undo/redo history, and profiles

const DEFAULT_JSON = {
  activeProfileId: "default",
  profiles: {
    "default": {
      id: "default",
      name: "Software Engineer",
      template: "template1",
      header: {
        name: "TANMAY GOEL",
        role: "Software Engineer Intern",
        phone: "+91 912345678",
        email: "tgoelXX@gmail.com",
        linkedinLabel: "LinkedIn",
        linkedinUrl: "https://linkedin.com/in/tanmay",
        githubLabel: "GitHub",
        githubUrl: "https://github.com/tanmay",
        portfolioLabel: "Portfolio",
        portfolioUrl: "https://tanmay.dev",
        location: "Bengaluru"
      },
      summary: "Software engineer with 1+ year of experience in full-stack web development and applied machine learning. B.Tech graduate (GPA: 9.06) with strong expertise in Python, Django, React, SQL, MongoDB, and ML libraries including Pandas, NumPy, and Scikit-Learn. Proven ability to build CI/CD pipelines, optimize backend systems, and deliver high-accuracy models.",
      education: [
        {
          id: "edu-1",
          institution: "GL Bajaj Institute of Technology and Management",
          degree: "Bachelor of Technology",
          location: "Greater Noida, UP",
          dateStart: "Aug 2018",
          dateEnd: "Jun 2022",
          gpa: "9.06/10.0",
          bullets: []
        }
      ],
      skills: [
        { id: "sk-1", label: "Programming Languages", value: "Python, C, C++" },
        { id: "sk-2", label: "Frontend & Frameworks", value: "ReactJS, Django" },
        { id: "sk-3", label: "Databases & Platforms", value: "MongoDB, SQL, PyCharm, Jupyter Notebook, Visual Studio Code, IntelliJ IDE" },
        { id: "sk-4", label: "Platforms: Library", value: "Pandas, NumPy, Scikit-Learn, Matplotlib" },
        { id: "sk-5", label: "Others", value: "Rapport building, strong stakeholder management, people management, excellent communication" }
      ],
      experience: [
        {
          id: "exp-1",
          title: "Software Engineer Intern",
          company: "National Instruments",
          location: "Bengaluru",
          dateStart: "Jul 2021",
          dateEnd: "Jun 2022",
          bullets: [
            "Built and maintained web server components and APIs, enabling reliable feature delivery.",
            "Designed and managed CI/CD pipelines to handle releases, reducing manual effort by 20 hours/week and improving deployment consistency.",
            "Fixed 15 major bugs over 8 months, strengthening quality and lowering defects.",
            "Delivered features with 0 post-release bugs, increasing usage by over 23%.",
            "Optimized API endpoints by refactoring caching and parallelism, cutting average latency from 350ms to 120ms, delivering a 66% faster response and smoother UX.",
            "Built horizontal scaling to support 4x peak concurrency, achieving 99.97% uptime and enabling 2x faster recovery after failures within minutes during peak loads."
          ],
          technologies: "Python, Django, SQL, MongoDB, CI/CD"
        },
        {
          id: "exp-2",
          title: "Research Intern",
          company: "IIT Guwahati",
          location: "Bengaluru",
          dateStart: "Mar 2021",
          dateEnd: "Jun 2021",
          bullets: [
            "Applied networking expertise to mitigate security threats, eliminating 75% of identified risks.",
            "Researched Network-on-Chip (NoC) architectures and presented a report on vulnerabilities and remediation strategies.",
            "Built and hosted a traffic-capture application; generated insights to improve usage areas and guide optimization initiatives.",
            "Engineered API optimizations to cut response time by 40% faster delivering efficiency gains for internal tools and workflows globally across teams.",
            "Developed a minimal viable feature for report sharing that boosted collaboration and added 50 new users within two weeks across the team sprint.",
            "Implemented lightweight microservice packaging to handle peak loads achieving 99.9% uptime and smoother user experiences during stress tests across the internal dev infrastructure."
          ],
          technologies: "Python, Pandas, SQL"
        }
      ],
      projects: [
        {
          id: "proj-1",
          title: "Paper2Code Prediction",
          dateStart: "Dec 2023",
          dateEnd: "Feb 2024",
          technologies: "Python, ML",
          description: "Developed and deployed an ML model to forecast student academic performance on preprocessed datasets.",
          bullets: [
            "Delivered 96% accuracy by evaluating classification vs regression approaches; enhanced data quality by 33% through robust cleaning and encoding.",
            "Identified key drivers via feature analysis, enabling targeted interventions and improving outcomes by 73%."
          ],
          url: ""
        },
        {
          id: "proj-2",
          title: "Credit Card Fraud Detection",
          dateStart: "Sep 2023",
          dateEnd: "Oct 2023",
          technologies: "Python, Scikit-Learn",
          description: "Built a logistic regression model with feature engineering; used under-sampling and ensembles to address class imbalance. Achieved 87% model precision and minimized false positives by 16% through rigorous feature engineering and hyperparameter tuning.",
          bullets: [
            "Implemented under-sampling and ensemble techniques, improving performance by 15%, optimizing efficiency by 23%, and raising precision by 6%."
          ],
          url: ""
        },
        {
          id: "proj-3",
          title: "Heart Disease Prediction",
          dateStart: "July 2023",
          dateEnd: "Aug 2023",
          technologies: "Python, ML",
          description: "Developed a logistic model to predict heart disease; implemented HIPAA-compliant encryption across healthcare solutions.",
          bullets: [
            "Built a logistic model achieving 97% precision and enhanced healthcare outcomes by 26% through precise predictions.",
            "Implemented HIPAA-compliant data encryption, decreasing data breach incidents by 40% and ensuring patient privacy."
          ],
          url: ""
        }
      ],
      certifications: [
        "Programming in Python (Meta)",
        "Introduction to Data Analyst (IBM)",
        "Foundations: Data, Data, Everywhere (Google)"
      ],
      languages: [
        { id: "lang-1", language: "English", proficiency: "Native" },
        { id: "lang-2", language: "Hindi", proficiency: "Fluent" }
      ],
      achievements: [],
      leadership: [],
      hackathons: [],
      openSource: [],
      customSections: [],
      sectionOrder: [
        "summary", "skills", "experience", "projects", "education", "certifications",
        "achievements", "leadership", "hackathons", "openSource", "languages"
      ],
      sectionVisibility: {
        "summary": true,
        "skills": true,
        "experience": true,
        "projects": true,
        "education": true,
        "certifications": true,
        "achievements": false,
        "leadership": false,
        "hackathons": false,
        "openSource": false,
        "languages": false
      },
      sectionTitles: {
        "summary": "PROFESSIONAL SUMMARY",
        "skills": "TECHNICAL SKILLS",
        "experience": "PROFESSIONAL EXPERIENCE (1+ YEARS)",
        "projects": "PROJECTS",
        "education": "EDUCATION",
        "certifications": "CERTIFICATIONS",
        "achievements": "ACHIEVEMENTS",
        "leadership": "LEADERSHIP",
        "hackathons": "HACKATHONS",
        "openSource": "OPEN SOURCE",
        "languages": "LANGUAGES"
      }
    }
  }
};

window.State = {
  data: JSON.parse(JSON.stringify(DEFAULT_JSON)),
  history: [],
  historyIndex: -1,

  getProfile() {
    return this.data.profiles[this.data.activeProfileId];
  },

  updateProfile(newProfileData, pushHistory = true) {
    this.data.profiles[this.data.activeProfileId] = newProfileData;
    if (pushHistory) this.pushHistory();
    if (window.Main) window.Main.render();
  },

  // Deep path setter: "header.name", "experience[0].title", "sectionVisibility.summary"
  setValue(path, value, pushHistory = true) {
    const profile = this.getProfile();
    const parts = path.split('.');
    let target = profile;

    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (/\[\d+\]/.test(part)) {
        const arrName = part.replace(/\[\d+\]/, '');
        const idx = parseInt(part.match(/\[(\d+)\]/)[1]);
        target = target[arrName][idx];
      } else {
        target = target[part];
      }
    }

    const last = parts[parts.length - 1];
    if (/\[\d+\]/.test(last)) {
      const arrName = last.replace(/\[\d+\]/, '');
      const idx = parseInt(last.match(/\[(\d+)\]/)[1]);
      target[arrName][idx] = value;
    } else {
      target[last] = value;
    }

    if (pushHistory) this.pushHistory();
    if (window.Main) window.Main.render();
  },

  getValue(path) {
    const profile = this.getProfile();
    const parts = path.split('.');
    let target = profile;
    for (let i = 0; i < parts.length; i++) {
      if (!target) return undefined;
      const part = parts[i];
      if (/\[\d+\]/.test(part)) {
        const arrName = part.replace(/\[\d+\]/, '');
        const idx = parseInt(part.match(/\[(\d+)\]/)[1]);
        target = target[arrName][idx];
      } else {
        target = target[part];
      }
    }
    return target;
  },

  pushHistory() {
    const clone = JSON.stringify(this.data);
    if (this.historyIndex >= 0 && this.history[this.historyIndex] === clone) return;

    if (this.historyIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIndex + 1);
    }

    this.history.push(clone);
    this.historyIndex = this.history.length - 1;

    if (this.history.length > 50) {
      this.history.shift();
      this.historyIndex--;
    }

    this.updateUndoRedoButtons();
    if (window.Storage) window.Storage.save();
  },

  undo() {
    if (this.historyIndex > 0) {
      this.historyIndex--;
      this.data = JSON.parse(this.history[this.historyIndex]);
      this.updateUndoRedoButtons();
      if (window.Main) { window.Main.rebuildEditor(); window.Main.render(); }
      if (window.Storage) window.Storage.save();
    }
  },

  redo() {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex++;
      this.data = JSON.parse(this.history[this.historyIndex]);
      this.updateUndoRedoButtons();
      if (window.Main) { window.Main.rebuildEditor(); window.Main.render(); }
      if (window.Storage) window.Storage.save();
    }
  },

  updateUndoRedoButtons() {
    const undoBtn = document.getElementById('undoBtn');
    const redoBtn = document.getElementById('redoBtn');
    if (undoBtn) undoBtn.disabled = this.historyIndex <= 0;
    if (redoBtn) redoBtn.disabled = this.historyIndex >= this.history.length - 1;
  },

  init() {
    this.pushHistory();
  },

  reset() {
    this.data = JSON.parse(JSON.stringify(DEFAULT_JSON));
    this.history = [];
    this.historyIndex = -1;
    this.pushHistory();
    if (window.Main) { window.Main.updateProfileDropdown(); window.Main.rebuildEditor(); window.Main.render(); }
  },

  addProfile(name) {
    const id = 'prof-' + Date.now();
    const newProfile = JSON.parse(JSON.stringify(this.getProfile()));
    newProfile.id = id;
    newProfile.name = name;
    this.data.profiles[id] = newProfile;
    this.data.activeProfileId = id;
    this.pushHistory();
    if (window.Main) { window.Main.updateProfileDropdown(); window.Main.rebuildEditor(); window.Main.render(); }
  },

  switchProfile(id) {
    if (this.data.profiles[id]) {
      this.data.activeProfileId = id;
      this.pushHistory();
      if (window.Main) { window.Main.rebuildEditor(); window.Main.render(); }
    }
  }
};
