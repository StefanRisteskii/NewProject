import Icon from "./Icon";

export default function PageAction({ icon = "plus", children, onClick, disabled = false }) {
  return (
    <button type="button" className="primary-action" onClick={onClick} disabled={disabled}>
      <Icon name={icon} size={18}/>
      {children}
    </button>
  );
}
