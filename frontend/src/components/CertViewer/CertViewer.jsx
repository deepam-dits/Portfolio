// Viewer dialog for the certificates and the resume (only the resume gets the Download button)
export default function CertViewer() {
  return (
    <>
      <dialog className="cdlg" id="certDlg" aria-labelledby="cdT">{" "}<div className="cdh"><div><b id="cdT">{"Certificate"}</b><small id="cdS"></small></div><a className="btn y cdd" id="cdD" href="#" download hidden>{"↓ Download"}</a><button type="button" className="cdx" id="cdX" aria-label="Close">{"✕"}</button></div>{" "}<div className="cdb" id="cdB"></div>{" "}</dialog>
    </>
  );
}
