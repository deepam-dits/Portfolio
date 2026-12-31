// "On the job" - one window with four working examples for each part of the job (screens.js)
export default function Services() {
  return (
    <section className="sec alt" id="do"><div className="wrap">
      <div className="kick">{"$ cd ~/workbench"}</div>
      <h2>On the job</h2>
      <p className="sub">Pick a part of my work and an example, then press the button to watch it run.</p>
      <div className="wb" id="wb">
        <div className="wb-tabs" id="wbT" role="tablist" aria-label="Parts of the job"></div>
        <div className="wb-main" id="wbM" role="tabpanel" tabIndex="-1">
          <div className="wb-top"><div><h3 id="wbH"></h3><p id="wbP"></p></div><button type="button" className="btn y" id="wbGo"></button></div>
          <div className="wb-x" id="wbX" role="group" aria-label="Examples"></div>
          <div className="wb-scr" id="wbS"></div>
          <div className="wb-say"><span id="wbSay" aria-live="polite"></span><small>example data</small></div>
          <ul className="wb-did" id="wbD"></ul>
        </div>
      </div>
    </div></section>
  );
}
