import ProjectPage from '../components/ProjectPage';
import type { ProjectComponent, ProjectData } from '../types/project';

const videos = `${import.meta.env.BASE_URL}assets/videos`;

const project: ProjectData = {
  title: 'Dormot',
  description:
    'Dormot is an AI receptionist for small businesses in Nigeria. It answers customers at any hour, takes messages and books appointments. Owners set it up by switching on skills and filling in short forms. They never write a prompt. Each business sees only its own data, and Postgres enforces that with row-level security.',
  technologies: ['Go', 'React', 'TypeScript', 'Python', 'PostgreSQL', 'LiveKit', 'AI Agents'],
  status: 'production',
  demoUrl: 'https://dormot.tooling.com.ng',
  closedSource: true,
  video: { src: `${videos}/dormot.mp4`, poster: `${videos}/dormot.jpg` },
  features: [
    'Skills such as booking appointments and taking messages, each set up with a generated form.',
    'Owners add their price list and common questions as text or files, and the agent answers from them.',
    'Changes stay in a draft until the owner publishes, and every conversation records the version it used.',
    'Bookings go into a built-in calendar that offers only free times.',
    'Owners can test the agent in the browser before customers reach it.',
  ],
};

const Dormot: ProjectComponent = () => <ProjectPage project={project} />;
Dormot.title = 'Dormot';
Dormot.description = 'An AI receptionist for small businesses';

export default Dormot;
