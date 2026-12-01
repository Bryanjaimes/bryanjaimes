// The hub's single content source. Add projects here; cards, filters, detail
// pages, counts, metadata, and the sitemap all use this catalog.
export const profile = {
  name: 'Bryan Jaimes',
  email: 'lebryanjaimes23@gmail.com',
  github: 'https://github.com/Bryanjaimes',
  linkedin: 'https://linkedin.com/in/Bryan-jaimes',
};

export const projects = [
  {
    slug: 'pupuseria', title: 'PupuserIA', category: 'Vibe lab', kind: 'Interactive prototype',
    subtitle: 'A different way to find a place.', visual: 'property', featured: true,
    description: 'An interactive property-search canvas for El Salvador.',
    tags: ['Generative UI', 'JavaScript', 'Product design'],
    source: 'https://github.com/Bryanjaimes/PupuserIA-', demo: '/demos/pupuseria/index.html',
    overview: 'A hands-on exploration of generative interfaces for property discovery. A search brief and a set of preferences shape the panels, shortlist, and comparisons on the canvas.',
    problem: 'A list of properties is only part of the decision. Lifestyle, region, budget, and intended use need to come together in a useful interface.',
    approach: ['Turn a brief and preference chips into an evolving search canvas.', 'Compare properties alongside regional and lifestyle context.', 'Keep the prototype self-contained so the interaction is easy to try.'],
    scope: 'The playable demo uses sample property inventory and rule-based interactions. It is a frontend prototype, not a live listing service or an investment assessment.',
  },
  {
    slug: 'permit-classifier', title: 'Permit Classifier', category: 'AI & ML', kind: 'Career project',
    subtitle: 'From documents to decisions.', visual: 'permit', featured: true,
    description: 'BERT-powered permit classification for BLDUP.',
    tags: ['BERT', 'FastAPI', 'Redis', 'PostgreSQL'],
    source: 'https://github.com/amjustin13/MachineLearning-InCommercialRealEstate',
    overview: 'A machine learning microservice for organizing construction permits across Boston, Austin, and San Francisco. My work covered training and deployment of the classification service.',
    problem: 'Millions of permit records are difficult to organize consistently by hand. Classification makes that information easier to work with at scale.',
    approach: ['Train a BERT model using a corpus of more than three million permits.', 'Expose predictions through a FastAPI microservice.', 'Use Redis caching alongside the service to support repeated requests.'],
    scope: 'Work completed at BLDUP in 2021. My existing portfolio reports approximately 90% classification accuracy; the linked team repository provides the project context.',
  },
  {
    slug: 'a-eye', title: 'A-eye', category: 'AI & ML', kind: 'Research project',
    subtitle: 'Exploring a clearer view.', visual: 'vision',
    description: 'Retinal-image classification with deep learning.',
    tags: ['PyTorch', 'Computer vision', 'Medical imaging', 'ONNX'],
    overview: 'A healthcare AI project exploring retinal-image analysis with deep learning. The focus is diabetic retinopathy detection and the engineering behind an image-classification workflow.',
    problem: 'Retinal images contain complex visual patterns. This project explores how computer vision can support their analysis.',
    approach: ['Explore convolutional neural networks for retinal-image classification.', 'Work with PyTorch and model-export tooling.', 'Connect model development with the practical challenges of healthcare AI.'],
    scope: 'A research portfolio project, not a clinically validated diagnostic product. A current public source link and evaluation report are not yet included.',
  },
  ...[
    ['myrecipe', 'myRecipe', 'EC463-myRecipe', 'JavaScript', 'An earlier course project from my engineering archive.'],
    ['auctions', 'Auctions', 'Auctions', 'Python', 'A Python project from my early software engineering work.'],
    ['shazamboni', 'Shazamboni', 'Shazamboni', 'Engineering', 'An earlier engineering project, preserved in the archive.'],
    ['mini-project', 'Mini Project', 'Mini_Project', 'Engineering', 'An early project from my public code archive.'],
    ['react-redux-template', 'React Redux Template', 'template-react-redux', 'JavaScript', 'A fork of the Hack.Diversity React / Express starter template.'],
    ['this-site', 'This website', 'bryanjaimes', 'Next.js', 'The home for my projects, experiments, and career work.'],
  ].map(([slug, title, repository, technology, description]) => ({
    slug, title, category: 'Archive', kind: repository === 'template-react-redux' ? 'Open-source fork' : 'Repository',
    subtitle: 'From the build archive.', visual: 'archive', description, tags: [technology],
    source: `https://github.com/Bryanjaimes/${repository}`,
    overview: description, problem: 'A part of my ongoing practice of learning by building.',
    approach: ['Browse the source for implementation details and project history.'],
    scope: 'An archive entry. Features and maintenance status are documented in the linked repository.',
    ...(repository === 'template-react-redux' ? { attribution: { name: 'Hack-Diversity/template-react-express-monorepo', url: 'https://github.com/Hack-Diversity/template-react-express-monorepo' } } : {}),
  })),
];

export const career = [
  { company: 'Liberty Mutual Insurance', role: 'Software Engineer', dates: 'July 2022 — Present', label: 'Financial systems & billing modernization', bullets: [
    '98% build success. 30% faster deployments.',
    'Approximately 25% faster incident recovery with Datadog.',
    'Approximately 30% fewer audit exceptions.',
  ], tags: ['Java', 'Spring Boot', 'AWS', 'Kafka', 'GitHub Actions'] },
  { company: 'BLDUP', role: 'Machine Learning Engineer Intern', dates: '2021', label: 'Machine learning for real estate data', bullets: [
    'BERT classification trained on 3M+ permits.',
    'FastAPI inference service with Redis caching.',
  ], tags: ['Python', 'PyTorch', 'BERT', 'FastAPI'] },
  { company: 'Boston University', role: 'B.S. Computer Engineering', dates: '2018 — 2022', label: 'Software, systems, and the foundations underneath', bullets: [
    'Cloud, cybersecurity, and embedded systems.',
    'React Native, IoT, and FPGA projects.',
  ], tags: ['React Native', 'C++', 'Verilog', 'FPGA'] },
];

export const news = [
  {
    date: '2026-12-01',
    dateLabel: 'December 1, 2026',
    title: 'Portfolio homepage refresh',
    summary: 'The homepage has a new mission statement and a full-page view of Earthrise, photographed from Apollo 8.',
    href: 'https://github.com/Bryanjaimes/bryanjaimes/commit/e0131d051a6b10108dd92d663880b0f0eb6d1732',
  },
];
