// Certificate viewer dialog
export default function CertViewer() {
  return (
    <>
      <dialog className="cdlg" id="certDlg" aria-labelledby="cdT">{" "}<div className="cdh"><div><b id="cdT">{"Certificate"}</b><small id="cdS"></small></div><button type="button" className="cdx" id="cdX" aria-label="Close">{"✕"}</button></div>{" "}<div className="cdb" id="cdB"></div>{" "}</dialog>
    </>
  );
}
