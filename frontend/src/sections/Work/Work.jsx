// Projects: one button for each kind of work, and the cards (render.js) that open the map of a project
export default function Work() {
  return (
    <section className="sec" id="work"><div className="wrap">
      <div className="kick">{"$ kubectl get deployments -n work"}</div>
      <h2>Projects</h2>
      <p className="sub">Real systems I've built, deployed and kept running. Pick a kind of work, then a project to open its map.</p>
      <div className="wk" id="wk" role="group" aria-label="Kind of work"></div>
      <p className="wk-say" id="wkSay" aria-live="polite"></p>
      <div className="work" id="workGrid"></div>
    </div></section>
  );
}
