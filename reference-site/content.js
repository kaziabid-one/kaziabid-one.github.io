// All the words in the opening. Change the text between the quotes and save.
const CONTENT = {
  name: "Kazi Abiduzzaman",
  headline: "Product mindset. User experience. Engineering thinking.",
  line: "I engineer systems around the people who use them.",
  // The logos that take turns at the top right. Remove or reorder these names.
  logos: ["React", "Next.js", "Node.js", "JavaScript", "TypeScript", "Python", "Express", "MySQL", "PostgreSQL", "Prisma", "Docker", "Git", "GitHub", "Figma", "Jest", "Postman"],
  // Phrases that take turns under your name. Change, add or remove them here.
  keywords: ["Scalable system design", "Load balancing and caching", "System architecture", "Database design", "REST API design", "Horizontal and vertical scaling", "Interfaces designed in Figma"],
  availability: "Open to software engineering internships and freelance projects.",
  cvButton: "Open my CV",
  emailButton: "Email me",
  menu: ["Projects", "Certificates", "Experience", "Design", "Contact"],

  // ---- Contact and links ----
  email: "kaziabidoff@gmail.com",
  cvFile: "", // put your CV here as cv.pdf (without your phone number) and write "cv.pdf"
  github: "https://github.com/kaziabidoff-gif",
  linkedin: "https://www.linkedin.com/in/kazi-abiduzzaman/",

  // ---- Projects: the sliding ribbon and the Projects section both use this list ----
  projectsTitle: "Projects",
  projectsIntro: "I look at what a product needs and what similar ones miss before I build.",
  projects: [
    { id: "rent-nest", name: "Rent & Nest", kind: "Rental marketplace for Bangladesh. Live and still improving.",
      text: "One place to find homes, stays and local experiences, with an assistant that reads a rental agreement and explains its risks in English or Bangla.",
      points: ["Lead a four-person team: plan features, assign tasks, then review, merge and deploy the work.", "Built the AI agreement analyser with TypeScript and the Gemini API.", "Treated the AI's answer as untrusted: the code validates it, checks its quotes against the pasted agreement and is covered by unit tests."],
      tools: "TypeScript, Gemini API", images: ["rentnest-desktop", "rentnest-phone"], note: "Pictures show a redesign concept.",
      links: [["Live site", "https://rent-nest-teal.vercel.app/listings"], ["Code", "https://github.com/kaziabidoff-gif/Rent-Nest"]] },
    { id: "butler", name: "Butler AI", kind: "Voice task assistant, built on the open-source Talorys. In personal use.",
      text: "I speak, and it keeps my tasks, deadlines and reminders.",
      points: ["Extended it in TypeScript with Claude Code: voice reminders, deadlines and questions about tasks.", "Fixed rules handle dates and commands. A language model is used only for what the code cannot answer.", "Deployed it online and set it up on a Mac and an iPhone with Siri and Apple Shortcuts."],
      tools: "TypeScript, Claude Code, Apple Shortcuts", images: ["butler-today", "butler-listening", "butler-speaking", "butler-tasks", "butler-chat", "butler-login"], phones: true,
      links: [["Code", "https://github.com/kaziabidoff-gif/Butler"]] },
    { id: "flow", name: "Flow AI", kind: "Voice typing app for Mac. Early version.",
      text: "Speech becomes text on the Mac itself, so what you say does not have to leave it.",
      points: ["Turns speech into text on the device with Whisper.", "Voice chat through the Claude API is in progress."],
      tools: "Whisper, Claude API", images: [],
      links: [["Code", "https://github.com/kaziabidoff-gif/FlowAI"]] },
    { id: "medisync", name: "MediSync", kind: "Healthcare management system.",
      text: "Patients book doctors and tests; doctors write prescriptions.",
      points: ["Led a four-person team on a React and Express system.", "Designed the database, 17 MySQL tables.", "Traced a server connection failure to a port conflict and fixed it."],
      tools: "React, Express, MySQL", images: ["medisync-2", "medisync-1"],
      links: [["Code", "https://github.com/kaziabidoff-gif/MedSync1"]] },
    { id: "fbms", name: "Franchise Brand Management System", kind: "Software Engineering course project.",
      text: "One source of truth for how every branch of a franchise shows up.",
      points: ["Led a four-person Scrum team.", "Built the login and role-based dashboards.", "Wrote the integration testing checklist."],
      tools: "Scrum, role-based access", images: ["fbms-2", "fbms-3", "fbms-1"],
      links: [["Code", "https://github.com/kaziabidoff-gif/franchise-brand-management-system"]] },
    { id: "noashal", name: "Noashal Roshui Ghor", kind: "Freelance website for a homemade food business.",
      text: "A Bangla menu and ordering site that the owner can update without a developer.",
      points: ["Designed and delivered the site for a real client."],
      tools: "Freelance", images: ["noashal-1", "noashal-2"],
      links: [["Live site", "https://noashal-roshui-ghor-website.vercel.app"]] }
  ],

  // ---- Certificates and education ----
  certificatesTitle: "Certificates and education",
  certificates: [
    ["Data Foundation with AI", "Certificate, Grameenphone Academy", "2026"],
    ["BSc in Computer Science and Engineering", "BRAC University. Courses include Software Engineering, System Analysis and Design, Database Systems and Computer Networks.", "Graduating July 2027"],
    ["Higher Secondary Certificate, Science", "Amanullah Mahabiddaloy. GPA 5.00 out of 5.00.", "2019 to 2021"]
  ],

  // ---- Experience ----
  experienceTitle: "Experience",
  experience: [
    ["Freelance web developer", "Delivered a website for a homemade food business that the client can update on their own.", "Independent"],
    ["Co-owner, HungryBunny café", "Ran daily operations, assigned tasks to staff and set up the workflow they followed.", "April 2024 to January 2026"],
    ["Private tutor", "Explained introductory Python, data structures and algorithms to university students.", "Independent"]
  ],

  // ---- Design work ----
  designTitle: "Design work",
  designIntro: "Interfaces designed in Figma, and the screens of my own apps. Open any picture to see all of it.",
  designs: [
    { name: "National Portal redesign", text: "An entry for the a2i UI Design Challenge, designed with Labiba Rahman.",
      images: ["a2i-1", "a2i-3", "a2i-2", "a2i-4"], mix: true },
    { name: "Rent & Nest redesign", text: "Screens for customers: exploring the map, booking, paying and checking an agreement.",
      images: ["rentnest-board-1", "rentnest-board-2", "rentnest-board-3", "rentnest-desktop"] },
    { name: "Butler AI interface", text: "A dark, voice-first interface for a personal assistant.",
      images: ["butler-login", "butler-today", "butler-listening", "butler-speaking", "butler-chat", "butler-tasks"], phones: true }
  ],

  // ---- Contact ----
  contactTitle: "Let's build something people enjoy using.",
  contactText: "Write to me about an internship or a freelance project.",
  copyButton: "Copy my address"
};
