// The "See how it works" map of each project, keyed by its name in site-data.js. Parts and steps say only what the project cards say.
// group: [name, first column, first row, last column, last row]
// node:  id: [column, row, kind, icon, name, small text, what it does]
// edge:  'from>to'
// flow:  [name, step, step, ...]
// step:  [[lines that light up], caption, [parts that are down], [parts that are healthy again]]; the last two only where something fails
export const MAPS = {
  'Studio Booking': {
    groups: [['AWS · EC2', 1, 0, 1, 2]],
    nodes: {
      users: [0, 1, 'who', 'users', 'Users', 'book a studio', 'People who open the booking app.'],
      stg: [1, 0, 'run', 'server', 'Staging', 'EC2 instance', 'A copy of production where changes are tested before release.'],
      prod: [1, 1, 'run', 'server', 'Production', 'EC2 instance', 'The live booking app. I keep it healthy and sized to the load.'],
      dev: [1, 2, 'run', 'server', 'Dev', 'EC2 instance', 'Where the developer builds and tries new work.'],
      health: [2, 0, 'ops', 'pulse', 'Health checks', 'every environment', 'I check every environment, so problems show up before users notice.'],
      cost: [2, 2, 'ci', 'chart', 'Cost tracking', 'cloud spend', 'I follow what the platform costs and where the money goes.'],
      me: [3, 1, 'who', 'me', 'Me', 'DevOps', 'I act on what the checks and the bill tell me.'],
      team: [4, 1, 'who', 'code', 'Developer', 'agrees the size', 'We choose the instance sizes together.'],
    },
    edges: ['users>prod', 'stg>health', 'prod>health', 'dev>health', 'health>me', 'stg>cost', 'prod>cost', 'dev>cost', 'cost>me', 'me>team', 'me>prod'],
    flows: [
      ['Staying healthy', [['users>prod'], 'People book a studio on the production server.'], [['stg>health', 'prod>health', 'dev>health'], 'Health checks watch production, staging and dev.'], [['health>me'], 'If something is wrong, I know early and fix it.']],
      ['Cost control', [['stg>cost', 'prod>cost', 'dev>cost'], 'Every instance adds to the cloud bill.'], [['cost>me'], 'I track the cost and spot what is bigger than it needs to be.'], [['me>team'], 'The developer and I agree the right size.']],
      ['When a server fails', [['users>prod'], 'The production server stops answering.', ['prod']], [['prod>health'], 'The health check turns red.', ['prod', 'health']], [['health>me'], 'I see it and start fixing.', ['prod', 'health']], [['me>prod'], 'The server is healthy and people can book again.', [], ['prod', 'health']]],
    ],
  },
  EOB: {
    groups: [['Dev', 2, 0, 2, 0], ['Staging', 2, 2, 2, 2]],
    nodes: {
      me: [0, 1, 'who', 'me', 'Me', 'DevOps', 'I set up the backend for both environments.'],
      cfg: [1, 1, 'ops', 'gear', 'Configuration', 'one per environment', 'Dev and staging each get their own settings.'],
      dev: [2, 0, 'run', 'server', 'Dev backend', 'try it', 'A working backend the team can use while they build.'],
      stg: [2, 2, 'run', 'server', 'Staging backend', 'prove it', 'The last stop before release.'],
      team: [3, 1, 'who', 'users', 'Developers', 'build the product', 'The team that works on the EOB backend.'],
    },
    edges: ['me>cfg', 'cfg>dev', 'cfg>stg', 'team>dev', 'dev>stg', 'stg>team'],
    flows: [
      ['Setting it up', [['me>cfg'], 'I write the configuration for each environment.'], [['cfg>dev'], 'The dev backend comes up with its own settings.'], [['cfg>stg'], 'The staging backend comes up with its own settings.']],
      ['A change on its way', [['team>dev'], 'A developer tries a change on the dev backend.'], [['dev>stg'], 'When it works there, it moves on to staging.'], [['stg>team'], 'The team checks it on staging before release.']],
    ],
  },
  KonverseAI: {
    groups: [['Docker · dev', 1, 0, 2, 0]],
    nodes: {
      dev: [0, 1, 'who', 'users', 'Developer', 'builds features', 'Needs a backend that starts every time.'],
      img: [1, 0, 'ci', 'box', 'Docker image', 'same everywhere', 'The backend and everything it needs, in one package.'],
      api: [2, 0, 'run', 'server', 'Backend', 'container', 'The KonverseAI backend, running in a container that I look after.'],
      logs: [3, 1, 'ops', 'log', 'Container logs', 'what happened', 'The first place I look when something fails.'],
      me: [2, 1, 'who', 'me', 'Me', 'DevOps', 'I fix environment problems, so the developer keeps working.'],
    },
    edges: ['dev>img', 'img>api', 'api>logs', 'logs>me', 'me>api', 'me>dev'],
    flows: [
      ['Start the backend', [['dev>img'], 'The developer needs the backend, packed as a Docker image.'], [['img>api'], 'It starts as a container in the dev environment.']],
      ['When it breaks', [['api>logs'], 'The container writes down what went wrong.', ['api']], [['logs>me'], 'I read the logs and find the cause.', ['api']], [['me>api'], 'I fix the environment and the backend is up again.', [], ['api']], [['me>dev'], 'The developer carries on.']],
    ],
  },
  'Ops agent': {
    groups: [['Cloud', 3, 0, 3, 2]],
    nodes: {
      me: [0, 1, 'who', 'me', 'Me', 'asks for a change', 'I say what I need.'],
      agent: [1, 1, 'ai', 'chip', 'AI agent', 'does the routine work', 'Turns the request into Terraform.'],
      plan: [2, 1, 'ci', 'code', 'Terraform plan', 'what will change', 'Lists every change before anything happens.'],
      aws: [3, 0, 'run', 'cloud', 'AWS', 'applied', 'The change is live on AWS.'],
      az: [3, 2, 'run', 'cloud', 'Azure', 'applied', 'The same process works on Azure.'],
    },
    edges: ['me>agent', 'agent>plan', 'plan>aws', 'plan>az'],
    flows: [
      ['A change on AWS', [['me>agent'], 'I ask for an infrastructure change.'], [['agent>plan'], 'The agent plans it with Terraform.'], [['plan>aws'], 'The plan is applied on AWS.']],
      ['A change on Azure', [['me>agent'], 'I ask the same way.'], [['agent>plan'], 'The agent plans it with Terraform.'], [['plan>az'], 'This time it is applied on Azure.']],
    ],
  },
};
// colour of each kind of part
export const KIND = { who: '#f2f0fa', run: '#ffb347', ops: '#7cf29a', ci: '#ffd23f', ai: '#7ce0e0' };
// drawings on a 24×24 grid
export const ICON = {
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.4 2.8-5.2 6-5.2s5.4 1.8 6 5.2M15.5 5.2a3.2 3.2 0 010 5.6M17.5 14.2c2 .7 3.2 2.3 3.5 4.8"/>',
  me: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.7-4 3.2-6 7-6s6.3 2 7 6"/>',
  server: '<rect x="3" y="4" width="18" height="6.5" rx="1.5"/><rect x="3" y="13.5" width="18" height="6.5" rx="1.5"/><path d="M7 7.2h.01M7 16.8h.01M11 7.2h6M11 16.8h6"/>',
  pulse: '<path d="M2.5 12.5h4l2.5-7 5 13 2.5-6h5"/>',
  chart: '<path d="M4 4v16h16M8 16v-4M12.5 16V8M17 16v-6"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  box: '<path d="M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9zM3.5 7.5L12 12l8.5-4.5M12 12v9"/>',
  chip: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/><path d="M10 3v3.5M14 3v3.5M10 17.5V21M14 17.5V21M3 10h3.5M3 14h3.5M17.5 10H21M17.5 14H21"/>',
  log: '<path d="M6 3h9l4 4v14H6zM9.5 11h6M9.5 14.5h6M9.5 18h3.5"/>',
  code: '<path d="M8 5l-5 7 5 7M16 5l5 7-5 7"/>',
  cloud: '<path d="M7 18.5a4.5 4.5 0 01-.6-8.96A6 6 0 0118 11a3.8 3.8 0 01-.5 7.5z"/>',
};
