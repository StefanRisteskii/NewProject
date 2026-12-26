import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Avatar, { AvatarStack } from "../components/Avatar";
import Icon from "../components/Icon";
import Modal from "../components/Modal";
import PageAction from "../components/PageAction";
import GroupSelector from "../components/GroupSelector";
import { money, formatDate } from "../utils/format";
import { calculateGroupBalances, calculateTotalExpenses, calculateTotalRemainingDebt } from "../utils/groupBalances";

function RenameGroupForm({ group, onRename, onClose }) {
  const [name, setName] = useState(group.name);
  const [error, setError] = useState("");
  function submit(event) {
    event.preventDefault();
    const cleanName = name.trim();
    if (cleanName.length < 3) return setError("Name must be at least 3 characters.");
    onRename(group.id, cleanName);
    onClose();
  }
  return <Modal title="Edit group name" onClose={onClose} onSubmit={submit} submitLabel="Save changes">
    <label>Group name<input value={name} onChange={event => setName(event.target.value)}/></label>
    {error && <p className="error" role="alert">{error}</p>}
  </Modal>;
}

function AddMemberForm({ group, members, friends, onAdd, onClose }) {
  const [selectedId, setSelectedId] = useState("");
  const [error, setError] = useState("");
  const availableFriends = friends.filter(friend => !members.some(member => member.id === friend.id));
  function submit(event) {
    event.preventDefault();
    if (selectedId === "") return setError("Select a friend.");
    const friendId = Number(selectedId);
    if (members.length >= 8) return setError("A group can have at most 8 members.");
    if (members.some(member => member.id === friendId)) return setError("This friend is already a member.");
    onAdd({ groupId: group.id, friendId });
    onClose();
  }
  return <Modal title="Add member" onClose={onClose} onSubmit={submit} submitLabel="Add member">
    <label>Friend<select value={selectedId} onChange={event => setSelectedId(event.target.value)}>
      <option value="">Select a friend</option>{availableFriends.map(friend => <option key={friend.id} value={friend.id}>{friend.name} (@{friend.nickname})</option>)}
    </select></label>
    {availableFriends.length === 0 && <p className="muted">All friends are already in this group. Add more friends on the Friends page.</p>}
    {error && <p className="error" role="alert">{error}</p>}
  </Modal>;
}

function ExpenseForm({ group, members, onAddExpense, onClose }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [payer, setPayer] = useState("");
  const [participants, setParticipants] = useState(members.map(member => member.id));
  const [errors, setErrors] = useState({});
  function submit(event) {
    event.preventDefault();
    const result = onAddExpense({ groupId: group.id, description, amount: Number(amount), paidById: Number(payer), participantIds: participants });
    if (result.success) onClose();
    else setErrors(result.errors);
  }
  return <Modal title="Add expense" onClose={onClose} onSubmit={submit} submitLabel="Add expense">
    <label>Description<input value={description} onChange={event => setDescription(event.target.value)} placeholder="e.g. Dinner" aria-invalid={!!errors.description}/>{errors.description && <span className="error">{errors.description}</span>}</label>
    <label>Amount (MKD)<input type="number" step="1" value={amount} onChange={event => setAmount(event.target.value)} placeholder="0" aria-invalid={!!errors.amount}/>{errors.amount && <span className="error">{errors.amount}</span>}</label>
    <label>Paid by<select value={payer} onChange={event => setPayer(event.target.value)} aria-invalid={!!errors.paidById}><option value="">Select payer</option>{members.map(member => <option key={member.id} value={member.id}>{member.name}</option>)}</select>{errors.paidById && <span className="error">{errors.paidById}</span>}</label>
    <fieldset><legend>Participants · split equally</legend><div className="participant-list">
      {members.map(member => <label className="checkbox-label" key={member.id}><input type="checkbox" checked={participants.includes(member.id)} onChange={event => setParticipants(current => event.target.checked ? [...current, member.id] : current.filter(id => id !== member.id))}/><Avatar friend={member}/>{member.name}</label>)}
    </div>{errors.participantIds && <p className="error" role="alert">{errors.participantIds}</p>}</fieldset>
  </Modal>;
}

function GroupOverview({ group, friends, groupMembers, expenses, expenseShares, settlements, onRename, onAddGroupMember, onRemoveGroupMember, onAddExpense, actionTarget }) {
  const [section, setSection] = useState("Expenses");
  const [dialog, setDialog] = useState("");
  const [payerFilter, setPayerFilter] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const members = groupMembers.filter(member => member.groupId === group.id).map(member => friends.find(friend => friend.id === member.friendId)).filter(Boolean);
  const groupExpenses = expenses.filter(expense => expense.groupId === group.id);
  const balances = calculateGroupBalances(group.id, { groupMembers, expenses, expenseShares, settlements });
  const outstanding = calculateTotalRemainingDebt(balances);
  const filteredExpenses = groupExpenses.filter(expense => !payerFilter || expense.paidById === Number(payerFilter));
  const findFriend = id => friends.find(friend => friend.id === id);
  function removeMember(id) {
    if (groupExpenses.some(expense => expense.paidById === id)) return setError("This member cannot be removed because they paid an expense.");
    if (expenseShares.some(share => share.friendId === id && groupExpenses.some(expense => expense.id === share.expenseId))) return setError("This member cannot be removed because they have an expense share.");
    if (settlements.some(payment => payment.groupId === group.id && (payment.fromFriendId === id || payment.toFriendId === id))) return setError("This member cannot be removed because they sent or received a payment.");
    onRemoveGroupMember(group.id, id);
    if (Number(payerFilter) === id) setPayerFilter("");
    setError("");
    setFeedback("Member removed.");
  }
  function close() { setDialog(""); }
  function success(message) { setFeedback(message); setError(""); }
  return <>
    <PageAction target={actionTarget} onClick={() => setDialog("expense")} disabled={members.length < 2}>Add expense</PageAction>
    <div className="detail-heading"><div><h1>{group.name}</h1><p className="page-summary">{formatDate(group.date)} <span>·</span> {members.length} {members.length === 1 ? "member" : "members"}</p></div>
      <button className="secondary" onClick={() => setDialog("rename")}><Icon name="edit"/>Edit group name</button></div>
    {members.length < 2 && <p className="muted">Add at least two members to record an expense.</p>}
    {feedback && <p className="feedback" role="status">{feedback}</p>}
    <div className="stats">
      <div><span>Total expenses</span><strong>{money(calculateTotalExpenses(group.id, expenses))}</strong></div>
      <div><span>Outstanding</span><strong className={outstanding ? "outstanding" : ""}>{money(outstanding)}</strong></div>
      <div><span>Members</span><strong>{members.length}</strong></div>
    </div>
    <div className="section-tabs" aria-label="Group sections">{["Expenses", "Members", "Balances"].map(tab => <button key={tab} aria-pressed={section === tab} onClick={() => { setSection(tab); setError(""); }}>{tab}</button>)}</div>
    {section === "Expenses" && <>
      <div className="toolbar detail-toolbar"><h2>Expenses ({groupExpenses.length})</h2><label className="inline-field">Paid by<select value={payerFilter} onChange={event => setPayerFilter(event.target.value)}><option value="">All members</option>{members.map(member => <option key={member.id} value={member.id}>{member.name}</option>)}</select></label></div>
      <div className="table-shell"><table><thead><tr><th>Description</th><th>Paid by</th><th>Participants</th><th>Amount</th></tr></thead><tbody>
        {filteredExpenses.map(expense => {
          const shares = expenseShares.filter(share => share.expenseId === expense.id);
          const payer = findFriend(expense.paidById);
          return <tr key={expense.id}><td><strong>{expense.description}</strong></td><td><div className="identity"><Avatar friend={payer}/>{payer?.name ?? "Unknown member"}</div></td><td><details className="shares"><summary><AvatarStack friends={shares.map(share => findFriend(share.friendId)).filter(Boolean)}/><span>{shares.length} shares</span></summary><ul>{shares.map(share => <li key={share.id}>{findFriend(share.friendId)?.name ?? "Unknown member"} <strong>{money(share.amount)}</strong></li>)}</ul></details></td><td className="amount">{money(expense.amount)}</td></tr>;
        })}
      </tbody></table>{!filteredExpenses.length && <div className="empty-state">{groupExpenses.length ? "No expenses match this payer." : "No expenses added yet."}</div>}</div>
    </>}
    {section === "Members" && <>
      <div className="toolbar detail-toolbar"><h2>Members ({members.length}/8)</h2><button className="secondary" disabled={members.length >= 8} onClick={() => setDialog("member")}><Icon name="plus"/>Add member</button></div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="table-shell"><table><thead><tr><th>Name</th><th>Nickname</th><th>Action</th></tr></thead><tbody>{members.map(member => <tr key={member.id}><td><div className="identity"><Avatar friend={member}/><strong>{member.name}</strong></div></td><td className="muted">@{member.nickname}</td><td><button className="secondary danger" onClick={() => removeMember(member.id)}>Remove</button></td></tr>)}</tbody></table>{!members.length && <div className="empty-state">No members in this group yet.</div>}</div>
    </>}
    {section === "Balances" && <>
      <div className="toolbar detail-toolbar"><h2>Member balances</h2><Link className="text-link" to="/settlements">Settle Up <Icon name="arrow"/></Link></div>
      <div className="table-shell"><table><thead><tr><th>Member</th><th>Total paid</th><th>Personal share</th><th>Current balance</th></tr></thead><tbody>
        {balances.map(balance => { const friend = findFriend(balance.friendId); return <tr key={balance.friendId}><td><div className="identity"><Avatar friend={friend}/><strong>{friend?.name ?? "Unknown member"}</strong></div></td><td className="amount">{money(balance.totalPaid)}</td><td className="amount">{money(balance.totalShare)}</td><td><strong className={balance.balance > 0 ? "positive" : balance.balance < 0 ? "negative" : "muted"}>{balance.balance > 0 ? "+" : ""}{money(balance.balance)}</strong><div className="muted">{balance.balance > 0 ? "Should receive" : balance.balance < 0 ? "Owes" : "Settled"}</div></td></tr>; })}
      </tbody></table>{!balances.length && <div className="empty-state">No member balances yet.</div>}</div>
    </>}
    {dialog === "rename" && <RenameGroupForm group={group} onClose={close} onRename={(id, name) => { onRename(id, name); success("Group name updated."); }}/>}
    {dialog === "member" && <AddMemberForm group={group} members={members} friends={friends} onClose={close} onAdd={member => { onAddGroupMember(member); success("Member added."); }}/>}
    {dialog === "expense" && <ExpenseForm group={group} members={members} onClose={close} onAddExpense={input => { const result = onAddExpense(input); if (result.success) { success("Expense added."); setSection("Expenses"); setPayerFilter(""); } return result; }}/>}
  </>;
}

export default function GroupDetailsPage(props) {
  const { groups, selectedGroupId, onSelectGroup } = props;
  useEffect(() => {
    if (selectedGroupId === null && groups.length > 0) onSelectGroup(groups[0].id);
  }, [groups, selectedGroupId, onSelectGroup]);
  const selectedGroup = groups.find(group => group.id === selectedGroupId);
  return <section className="page">
    <div className="detail-top"><Link className="back-link" to="/groups"><Icon name="back"/>Back to groups</Link><GroupSelector id="group-select" groups={groups} selectedGroupId={selectedGroup?.id} onSelectGroup={onSelectGroup}/></div>
    {selectedGroup ? <GroupOverview key={selectedGroup.id} {...props} group={selectedGroup}/> : <><h1>Group Overview</h1><p className="empty-state">Select a group to view its details.</p></>}
  </section>;
}
