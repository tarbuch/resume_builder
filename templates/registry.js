// templates/registry.js
// Central registry for all resume sections, defining how they are rendered in the editor

window.Registry = {
  sections: {
    summary: {
      id: 'summary',
      title: 'Professional Summary',
      type: 'single',
      fields: [
        { key: 'summary', label: 'Summary text', type: 'textarea', rows: 5 }
      ]
    },
    skills: {
      id: 'skills',
      title: 'Technical Skills',
      type: 'repeatable',
      itemTemplate: { label: '', value: '' },
      fields: [
        { key: 'label', label: 'Category', type: 'text', placeholder: 'e.g. Languages' },
        { key: 'value', label: 'Skills', type: 'text', placeholder: 'e.g. Python, Java' }
      ]
    },
    experience: {
      id: 'experience',
      title: 'Experience',
      type: 'repeatable',
      itemTemplate: { title: '', company: '', location: '', dateStart: '', dateEnd: '', bullets: [], technologies: '' },
      fields: [
        { key: 'title', label: 'Job Title', type: 'text' },
        { key: 'company', label: 'Company', type: 'text' },
        { key: 'location', label: 'Location', type: 'text' },
        { key: 'dateStart', label: 'Start Date', type: 'text' },
        { key: 'dateEnd', label: 'End Date', type: 'text' },
        { key: 'bullets', label: 'Bullet Points (one per line)', type: 'textarea', isArray: true, rows: 4 },
        { key: 'technologies', label: 'Technologies Used', type: 'text' }
      ]
    },
    projects: {
      id: 'projects',
      title: 'Projects',
      type: 'repeatable',
      itemTemplate: { title: '', dateStart: '', dateEnd: '', technologies: '', description: '', bullets: [], url: '' },
      fields: [
        { key: 'title', label: 'Project Name', type: 'text' },
        { key: 'technologies', label: 'Technologies', type: 'text' },
        { key: 'dateStart', label: 'Start Date', type: 'text' },
        { key: 'dateEnd', label: 'End Date', type: 'text' },
        { key: 'url', label: 'Project URL', type: 'url' },
        { key: 'description', label: 'Short Description', type: 'textarea', rows: 2 },
        { key: 'bullets', label: 'Bullet Points (one per line)', type: 'textarea', isArray: true, rows: 3 }
      ]
    },
    education: {
      id: 'education',
      title: 'Education',
      type: 'repeatable',
      itemTemplate: { institution: '', degree: '', location: '', dateStart: '', dateEnd: '', gpa: '', bullets: [] },
      fields: [
        { key: 'institution', label: 'Institution', type: 'text' },
        { key: 'degree', label: 'Degree / Major', type: 'text' },
        { key: 'location', label: 'Location', type: 'text' },
        { key: 'dateStart', label: 'Start Date', type: 'text' },
        { key: 'dateEnd', label: 'End Date', type: 'text' },
        { key: 'gpa', label: 'GPA', type: 'text' },
        { key: 'bullets', label: 'Awards / Honors (one per line)', type: 'textarea', isArray: true, rows: 3 }
      ]
    },
    certifications: {
      id: 'certifications',
      title: 'Certifications',
      type: 'single',
      fields: [
        { key: 'certifications', label: 'Certifications (one per line)', type: 'textarea', isArray: true, rows: 4 }
      ]
    },
    achievements: {
      id: 'achievements',
      title: 'Achievements',
      type: 'single',
      fields: [
        { key: 'achievements', label: 'Achievements (one per line)', type: 'textarea', isArray: true, rows: 4 }
      ]
    },
    leadership: {
      id: 'leadership',
      title: 'Leadership',
      type: 'repeatable',
      itemTemplate: { title: '', organization: '', dateStart: '', dateEnd: '', bullets: [] },
      fields: [
        { key: 'title', label: 'Role', type: 'text' },
        { key: 'organization', label: 'Organization', type: 'text' },
        { key: 'dateStart', label: 'Start Date', type: 'text' },
        { key: 'dateEnd', label: 'End Date', type: 'text' },
        { key: 'bullets', label: 'Bullet Points (one per line)', type: 'textarea', isArray: true, rows: 3 }
      ]
    },
    hackathons: {
      id: 'hackathons',
      title: 'Hackathons',
      type: 'repeatable',
      itemTemplate: { title: '', date: '', location: '', placement: '', bullets: [] },
      fields: [
        { key: 'title', label: 'Hackathon Name', type: 'text' },
        { key: 'placement', label: 'Placement / Award', type: 'text' },
        { key: 'date', label: 'Date', type: 'text' },
        { key: 'location', label: 'Location', type: 'text' },
        { key: 'bullets', label: 'Details (one per line)', type: 'textarea', isArray: true, rows: 2 }
      ]
    },
    openSource: {
      id: 'openSource',
      title: 'Open Source',
      type: 'repeatable',
      itemTemplate: { project: '', role: '', url: '', bullets: [] },
      fields: [
        { key: 'project', label: 'Project Name', type: 'text' },
        { key: 'role', label: 'Role / Contribution', type: 'text' },
        { key: 'url', label: 'Repository URL', type: 'url' },
        { key: 'bullets', label: 'Contribution Details (one per line)', type: 'textarea', isArray: true, rows: 3 }
      ]
    },
    languages: {
      id: 'languages',
      title: 'Languages',
      type: 'repeatable',
      itemTemplate: { language: '', proficiency: '' },
      fields: [
        { key: 'language', label: 'Language', type: 'text' },
        { key: 'proficiency', label: 'Proficiency', type: 'text' }
      ]
    }
  }
};
