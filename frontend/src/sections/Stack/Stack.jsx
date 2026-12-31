// Tools with skill levels, the harbor game that loads them onto a ship, resume button and certifications
export default function Stack() {
  return (
    <section className="sec" id="stack"><div className="wrap">
      <div className="kick">{"$ docker ps --all"}</div>
      <h2>Stack</h2>
      <p className="sub">Ten tools I trust in production, and a small game to go with them.</p>
      <div className="hb">
        <div className="hb-game" id="hb">
          <div className="ghead"><span>{"~/harbor · "}<b id="hbN">10/10</b>{" loaded"}</span><button type="button" className="lt" id="hbLight" aria-pressed="false">☀ Lights on</button><span className="hb-sc"><span id="hbL" className="lives" role="img" aria-label="3 tries left"></span><span id="hbS">score 0</span></span></div>
          <div className="hb-scr" id="hbScr" tabIndex="0" role="application" aria-label="Harbor game. Press space to drop the container onto the ship."><canvas id="hbC"></canvas>
            <div className="hb-ov" id="hbO"><p id="hbOt"></p><small id="hbOs"></small><button type="button" id="hbPlay" className="hb-play">▶ PLAY</button></div></div>
          <div className="hb-foot"><button type="button" className="btn y" id="hbDrop" disabled>Drop</button><span id="hbM" aria-live="polite">Space or a tap on the picture works too.</span></div>
        </div>
        <ul className="hb-list" id="hbT"></ul>
      </div>
      <div className="rsm"><span>{"Want the full picture of my experience?"}</span><button type="button" className="btn y" id="resumeBtn2"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>{"View resume"}</button></div>
      <div className="certs"><div className="ck">{"$ ls ~/certifications"}</div><h3>{"Certifications"}</h3><p className="cs">{"Verified credentials."}</p><div className="cgrid" id="certs"></div></div>
    </div></section>
  );
}
