import { useEffect, useId, useRef } from "react";
import Icon from "./Icon";

export default function Modal({ title, icon, onClose, onSubmit, submitLabel, children }) {
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog ref={dialog} className="modal" aria-labelledby={titleId} onCancel={event => { event.preventDefault(); onClose(); }}>
      <div className="modal-heading">
        <div className="modal-heading-title">
          {icon && <span className="modal-title-icon"><Icon name={icon} size={22}/></span>}
          <h2 id={titleId}>{title}</h2>
        </div>
        <button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose}><Icon name="close"/></button>
      </div>
      <form onSubmit={onSubmit} noValidate>
        <div className="modal-fields">{children}</div>
        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose}>Cancel</button>
          <button type="submit">{submitLabel}</button>
        </div>
      </form>
    </dialog>
  );
}
