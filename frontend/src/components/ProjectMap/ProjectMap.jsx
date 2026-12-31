// "See how it works" dialog: an animated map of one project. It fills the window; the box in the middle (rmW) comes out of the project card that was clicked (popup.js).
export default function ProjectMap() {
  return (
    <dialog className="rm" id="rm" aria-labelledby="rmT">
      <div className="rmw" id="rmW">
      <div className="rm-h"><span className="pi" id="rmI"></span><div><h2 id="rmT"></h2><small id="rmS"></small></div><div className="rm-a"><button type="button" id="rmV" aria-pressed="false"><i aria-hidden="true"><b></b><b></b><b></b></i><span>Listen</span></button><button type="button" id="rmL1" aria-label="Previous project">‹</button><button type="button" id="rmL2" aria-label="Next project">›</button></div><button type="button" className="cdx" id="rmX" aria-label="Close">✕</button></div>
      <div className="rm-b" id="rmBody">
        <div className="rm-board" id="rmB"></div>
        <div className="rm-p" id="rmP">
          <div className="rm-f" id="rmF" role="group" aria-label="Choose what to follow"></div>
          <ol id="rmL"></ol>
          <button type="button" className="btn y" id="rmGo"></button>
          <div className="rm-n" id="rmN" aria-live="polite"></div>
        </div>
      </div>
      </div>
    </dialog>
  );
}
