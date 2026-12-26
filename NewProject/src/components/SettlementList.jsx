import Avatar from "./Avatar";
import Icon from "./Icon";
import { money } from "../utils/format";

export default function SettlementList({ payments, friends, onSettle, emptyMessage }) {
  if (!payments.length) return <div className="empty-state">{emptyMessage}</div>;
  return <ul className="settlement-list">
    {payments.map(payment => {
      const from = friends.find(friend => friend.id === payment.fromFriendId);
      const to = friends.find(friend => friend.id === payment.toFriendId);
      const fromName = from?.name ?? "Unknown member";
      const toName = to?.name ?? "Unknown member";
      return <li key={payment.id ?? `${payment.fromFriendId}-${payment.toFriendId}`}>
        <div className="payment-person"><Avatar friend={from}/><strong>{fromName}</strong></div>
        <Icon name="arrow"/>
        <div className="payment-person"><Avatar friend={to}/><strong>{toName}</strong></div>
        <strong className="amount">{money(payment.amount)}</strong>
        {onSettle ? <button onClick={() => onSettle(payment)} aria-label={`Settle ${fromName} to ${toName}, ${money(payment.amount)}`}>Settle</button> : <span className="settled"><Icon name="check"/>Completed</span>}
      </li>;
    })}
  </ul>;
}
