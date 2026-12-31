// Wires up every section's behaviour once the page markup is mounted.
// Order matters: data and helpers first, then sections top to bottom.
import './config/site-data.js';
import './lib/helpers.js';
import './sections/Footer/footer.js';
import './sections/Nav/menu.js';
import './components/LiveBackground/liveBackground.js';
import './lib/reveal.js';
import './sections/Services/render.js';
import './sections/Work/render.js';
import './components/ProjectMap/projectMap.js';
import './sections/Process/render.js';
import './sections/Stack/harbor.js';
import './sections/Stack/certs.js';
import './components/CertViewer/certViewer.js';
import './sections/Experience/careerPath.js';
import './sections/Hero/roleTyper.js';
import './sections/Process/pipelineRun.js';
import './sections/Nav/activeLink.js';
import './components/Modal/modal.js';
import './game/serverRoom.js';
import './sections/Terminal/terminal.js';
import './sections/Contact/ticket.js';
import './sections/Contact/liveTicket.js';
