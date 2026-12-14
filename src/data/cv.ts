/** CV entries on /about/. Newest first. Teaching in full lives in courses.yaml. */
export interface CvEntry {
  period: string;
  title: string;
  organisation: string;
  location?: string;
  url?: string;
  note?: string;
}

export const experience: CvEntry[] = [
  {
    period: "2024 – now",
    title: "PhD researcher",
    organisation: "University of Groningen & Università dell'Aquila",
    location: "Groningen & L'Aquila",
    note: "Researching the energy efficiency of microservice architectures.",
  },
  {
    period: "2016 – now",
    title: "Founder and director",
    organisation: "WebSpace",
    location: "Dublin",
    url: "https://web-space.ie",
    note: "A lean technical team building high-performance WordPress systems and scalable MVPs. I lead and mentor the engineers and project managers.",
  },
  {
    period: "2023 – 2025",
    title: "Lecturer",
    organisation: "Le Wagon",
    location: "Amsterdam",
    note: "Web development bootcamp: Ruby, Rails, JavaScript and deployment, plus AI integration and MVP development.",
  },
  {
    period: "2022 – 2023",
    title: "Software engineer trainer",
    organisation: "Bright Network Technology Academy",
    location: "London",
    note: "Remote training in Java, Spring, JavaScript and React for classes of up to 30.",
  },
  {
    period: "2019 – 2021",
    title: "CTO and co-founder",
    organisation: "The Locker Room",
    location: "Dublin",
    note: "Built the company's WordPress site and a MERN web application with Stripe payments, hosted on AWS.",
  },
];

/** Shown under "More experience" on /about/: teaching and everything before research. */
export const moreExperience: CvEntry[] = [
  {
    period: "2024",
    title: "Teaching assistant, Software Design (BSc)",
    organisation: "Vrije Universiteit Amsterdam",
    location: "Amsterdam",
  },
  {
    period: "2022 – 2024",
    title: "Associate lecturer, Web Design & Development",
    organisation: "IADT Dún Laoghaire",
    location: "Dublin",
    note: "A three-week module each January for 50 first-year BSc students, ending with each student presenting their own website.",
  },
  {
    period: "2022",
    title: "Guest lecturer, Web Design & Development",
    organisation: "Next-U",
    location: "DCU, Dublin",
  },
  {
    period: "2020 – 2022",
    title: "Tutor",
    organisation: "Blackrock Further Education Institute",
    location: "Dublin",
    note: "One-to-one tutoring in web design, web development and mathematics.",
  },
  { period: "2018", title: "Web developer", organisation: "Together Digital", location: "Dublin" },
  {
    period: "2017",
    title: "Social coordinator",
    organisation: "ULearn English School",
    location: "Dublin",
    note: "Planned and promoted the weekly social programme for language students.",
  },
  {
    period: "2017",
    title: "Founder",
    organisation: "CounselPal",
    location: "London",
    note: "A platform connecting student tutors with students who needed support.",
  },
  {
    period: "2017",
    title: "Account manager",
    organisation: "Bright Network",
    location: "London",
    note: "New business development across the UK.",
  },
  {
    period: "2016 – 2017",
    title: "City operations expert",
    organisation: "Uber",
    location: "Glasgow",
    note: "Onboarded and trained new partner-drivers across West Scotland and built relationships with rental partners.",
  },
  { period: "2016", title: "Courier", organisation: "Deliveroo", location: "Dublin" },
  {
    period: "2015 – 2016",
    title: "Sales and customer retention",
    organisation: "PhoneWatch",
    location: "Dublin",
    note: "Door-to-door sales, customer retention and telesales, all on commission.",
  },
  {
    period: "2014 – 2015",
    title: "Piano teacher",
    organisation: "Self-employed",
    location: "Dublin",
    note: "Prepared a student for the RIAM Grade 3 exam, passed with merit.",
  },
  {
    period: "2013 – 2015",
    title: "Sales assistant",
    organisation: "SPAR",
    location: "Clontarf, Dublin",
  },
];

export const education: CvEntry[] = [
  {
    period: "2024 – now",
    title: "PhD, Sustainable Software Engineering",
    organisation: "University of Groningen & Università dell'Aquila (joint degree)",
    location: "Groningen & L'Aquila",
  },
  {
    period: "2021 – 2024",
    title: "MSc, Software Engineering & Green IT, cum laude",
    organisation: "Vrije Universiteit Amsterdam & Università dell'Aquila (double degree)",
    location: "Amsterdam & L'Aquila",
  },
  {
    period: "2017 – 2021",
    title: "BSc, Creative Computing, First Class Honours",
    organisation: "IADT Dún Laoghaire",
    location: "Dublin",
    note: "Student of the Year.",
  },
  {
    period: "2018 – 2019",
    title: "Erasmus exchange, App Design & Development",
    organisation: "Hochschule der Medien",
    location: "Stuttgart",
  },
];

export const skills: { group: string; items: string[] }[] = [
  {
    group: "Research",
    items: [
      "Software architecture",
      "Sustainable software",
      "Energy measurement",
      "Empirical studies",
    ],
  },
  { group: "Web frameworks", items: ["WordPress", "Laravel", "React", "Vue", "Next.js", "Spring"] },
  {
    group: "Programming",
    items: ["TypeScript", "Node.js", "PHP", "MySQL", "Java", "Bash", "Dart"],
  },
  { group: "DevOps", items: ["Git", "Docker", "AWS", "Ubuntu"] },
];

export const languages: { name: string; level: string }[] = [
  { name: "English", level: "Native" },
  { name: "Italian", level: "Professional working (B2)" },
  { name: "German", level: "Conversational" },
  { name: "Irish", level: "Basic" },
];
