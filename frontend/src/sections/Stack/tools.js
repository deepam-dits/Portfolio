// How each tool of SKT (site-data.js) looks in the harbor: logo (config/logos.js), container colour, logo colour, what I use it for
export const TOOLS = {
  AWS: ['amazonwebservices', '#f0932b', '#2a1a05', 'EC2, S3, environments and cost'],
  Terraform: ['terraform', '#8257d8', '#fff', 'infrastructure as code'],
  Jenkins: ['jenkins', '#c8443a', '#fff', 'build and release jobs'],
  'GitHub Actions': ['githubactions', '#46507e', '#fff', 'CI/CD pipelines'],
  Docker: ['docker', '#1f97d4', '#fff', 'the same container everywhere'],
  Kubernetes: ['kubernetes', '#3765dc', '#fff', 'running and updating containers'],
  'Prometheus/Grafana': ['prometheus', '#e2622f', '#fff', 'metrics and dashboards'],
  Linux: ['linux', '#f2c230', '#241c06', 'servers and scripting'],
  Python: ['python', '#2f9e6e', '#fff', 'automation and scripting'],
  Go: ['go', '#cf3a6e', '#fff', 'backend code'],
};
