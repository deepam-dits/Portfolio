// Pop-up used by the game racks and terminal
export default function Modal() {
  return (
    <>
      <div className="modal" id="modal" hidden role="dialog" aria-modal="true" aria-labelledby="mt"><div className="mbox"><div className="mh"><h2 id="mt"></h2><button id="mx" type="button">{"CLOSE ✕"}</button></div><div className="mb" id="mb"></div></div></div>
    </>
  );
}
