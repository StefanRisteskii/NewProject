import { createPortal } from "react-dom";
import Icon from "./Icon";

export default function PageAction({ target, children, onClick, disabled = false }) {
  const button = <button type="button" onClick={onClick} disabled={disabled}><Icon name="plus"/>{children}</button>;
  return target ? createPortal(button, target) : null;
}
