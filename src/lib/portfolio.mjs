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
    slug: 'architecture', title: 'Architecture Lab', category: 'Platforms', kind: 'Interactive diagrams',
    subtitle: 'Ten systems under pressure.', visual: 'architecture', featured: true,
    description: 'Explore ten accelerated computing designs. Trace a request, trigger a failure and see what changes at 100× load.',
    tags: ['System design', 'GPU computing', 'Simulation', 'Healthcare', 'Aerospace', 'Finance', 'Mathematics'],
    overview: 'Interactive system designs across healthcare, aerospace, finance and mathematics.',
    problem: 'How do latency, reliability and cost shape where computation belongs?',
    approach: ['Trace a working path.', 'Interrupt a component.', 'Compare capacity and cost.'],
    scope: 'Reference architectures with illustrative inputs and a synthetic queue simulation.',
  },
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
    "date": "2026-12-01",
    "title": "Amazon releases Ergo",
    "summary": "Amazon released the weights of a model designed for software engineering and agent workflows, so teams can run and customize it on their own infrastructure.",
    "source": "Amazon",
    "href": "https://www.aboutamazon.com/amazon-ergo"
  },
  {
    "date": "2025-01-20",
    "title": "DeepSeek releases R1",
    "summary": "DeepSeek released its reasoning model and smaller distilled models, giving developers downloadable alternatives for testing and deploying reasoning systems.",
    "source": "DeepSeek",
    "href": "https://api-docs.deepseek.com/news/news250120"
  },
  {
    "date": "2024-10-08",
    "title": "Neural-network pioneers win the physics Nobel",
    "summary": "John Hopfield and Geoffrey Hinton were awarded the prize for foundational work that enabled machine learning with artificial neural networks.",
    "source": "Nobel Prize",
    "href": "https://www.nobelprize.org/prizes/physics/2024/press-release/"
  },
  {
    "date": "2024-08-01",
    "title": "EU AI Act enters into force",
    "summary": "The EU established rules that vary by the risks an AI system poses, with requirements phased in over time.",
    "source": "EUR-Lex",
    "href": "https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng"
  },
  {
    "date": "2023-03-14",
    "title": "OpenAI introduces GPT-4",
    "summary": "GPT-4 could accept image and text inputs and produce text, expanding what a general-purpose assistant could work with.",
    "source": "OpenAI",
    "href": "https://openai.com/index/gpt-4/"
  },
  {
    "date": "2022-11-30",
    "title": "ChatGPT launches as a research preview",
    "summary": "OpenAI made a conversational AI assistant publicly available and invited feedback on how it handled follow-up questions and corrections.",
    "source": "OpenAI",
    "href": "https://openai.com/index/chatgpt/"
  }
];
