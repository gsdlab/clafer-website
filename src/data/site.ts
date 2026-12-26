export interface ExternalTool {
  name: string;
  tag: string;
  description: string;
  href: string;
}

export const ONLINE_APPS: ExternalTool[] = [
  {
    name: 'Clafer IDE',
    tag: 'IDE & Solvers',
    description:
      'Write, compile, check assertions, and generate model instances or traces directly in your browser.',
    href: 'https://wiselab.uwaterloo.ca/claferide/',
  },
  {
    name: 'Clafer Configurator',
    tag: 'Product Lines',
    description:
      'Explore and configure feature models interactively while comparing multiple valid variants at once.',
    href: 'https://wiselab.uwaterloo.ca/claferconfigurator/',
  },
  {
    name: 'Clafer MOO Visualizer',
    tag: 'Optimization',
    description:
      'Visualize Pareto-optimal designs and analyze multi-objective trade-offs across quality attributes.',
    href: 'https://wiselab.uwaterloo.ca/clafervisualizer/',
  },
];

export const ONLINE_WIKIS_AND_CASES: ExternalTool[] = [
  {
    name: 'Model Wiki',
    tag: 'Library & Tutorials',
    description: 'Executable Clafer models, learning tutorials, and modeling patterns.',
    href: 'https://wiselab.uwaterloo.ca/modelwiki/',
  },
  {
    name: 'Railway',
    tag: 'Case Study',
    description: 'Three-layer variability domain engineering for train station layouts.',
    href: 'https://wiselab.uwaterloo.ca/railwaywiki/',
  },
  {
    name: 'Traffic Lights',
    tag: 'Behavioral Tutorial',
    description: 'Interactive domain and temporal modeling walkthrough.',
    href: 'https://wiselab.uwaterloo.ca/trafficlightswiki/',
  },
  {
    name: 'Case Studies',
    tag: 'Repository',
    description:
      'Published automotive E/E architectures and SAT/SMT by Example benchmark models on GitHub.',
    href: 'https://github.com/gsdlab/ClaferCaseStudies',
  },
];

export const BINARY_DISTRIBUTIONS_URL =
  'https://wiselab.uwaterloo.ca/clafer-tools-binary-distributions/';

export const GITHUB_ORG_URL = 'https://github.com/gsdlab';
