import { Link } from "react-router-dom";
import Icon from "./Icon";
import { AvatarStack } from "./Avatar";
import { money, formatDate } from "../utils/format";

export default function GroupCard({ group, members, total, outstanding, onOpen }) {
  return <tr className="group-row" onClick={() => onOpen(group.id)}>
    <td><div className="identity"><span className="group-icon"><Icon name="group" size={22}/></span><div>
      <Link className="group-link" to="/group-details" onClick={event => { event.preventDefault(); event.stopPropagation(); onOpen(group.id); }}>{group.name}</Link>
      <div className="muted">{formatDate(group.date)}</div>
    </div></div></td>
    <td><AvatarStack friends={members}/></td>
    <td className="amount">{money(total)}</td>
    <td>{outstanding > 0 ? <span className="amount outstanding">{money(outstanding)}</span> : <span className="settled"><Icon name="check" size={16}/>Settled</span>}</td>
    <td className="row-chevron"><Icon name="chevron"/></td>
  </tr>;
}
