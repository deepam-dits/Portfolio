// Top bar with links, status and the phone/tablet menu
export default function Nav() {
  return (
    <>
      <header className="nav" id="nav">{" "}<div className="wrap">{" "}<a className="logo" href="#top">{"deepam"}<b>{"@prod"}</b></a>{" "}<span className="health"><span className="dot"></span><span id="health">{"all systems operational"}</span></span>{" "}<nav className="links" aria-label="Sections"><a href="#work">{"Work"}</a><a href="#ship">{"Process"}</a><a href="#stack">{"Stack"}</a><a href="#exp">{"Experience"}</a><a href="#shell">{"Terminal"}</a></nav>{" "}<a className="btn y" href="#contact">{"Hire me"}</a>{" "}<button className="mtog" id="mtog" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mmenu"><i></i><i></i><i></i></button>{" "}</div>{" "}<div className="mback" id="mback" hidden></div>{" "}<nav className="mmenu" id="mmenu" aria-label="Sections" hidden><div className="mdh"><span className="logo">{"deepam"}<b>{"@prod"}</b></span><button type="button" className="mclose" id="mclose" aria-label="Close menu">{"✕"}</button></div><span className="mhealth"><span className="dot"></span><span id="mhealthT">{"all systems operational"}</span></span><a href="#work">{"Work"}</a><a href="#ship">{"Process"}</a><a href="#stack">{"Stack"}</a><a href="#exp">{"Experience"}</a><a href="#shell">{"Terminal"}</a><a className="btn y mhire" href="#contact">{"Hire me"}</a></nav>{" "}</header>
    </>
  );
}
