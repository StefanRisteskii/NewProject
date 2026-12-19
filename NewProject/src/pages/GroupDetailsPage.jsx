import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function RenameGroupForm({ group, onRename }) {
  const [name, setName] = useState(group.name);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (cleanName.length < 3) {
      setError("Името мора да има најмалку 3 карактери.");
      return;
    }
    onRename(group.id, cleanName);
    setName(cleanName);
    setError("");
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <button type="submit">Промени име</button>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </form>
  );
}

function GroupDetailsPage({
  groups,
  friends,
  groupMembers,
  expenses,
  expenseShares,
  selectedGroupId,
  onSelectGroup,
  onRename,
}) {
  useEffect(() => {
    if (selectedGroupId === null && groups.length > 0) {
      onSelectGroup(groups[0].id);
    }
  }, [groups, selectedGroupId, onSelectGroup]);

  const selectedGroup = groups.find((group) => group.id === selectedGroupId);

  if (!selectedGroup) {
    return (
      <section className="page">
        <Link to="/groups">← Назад кон Groups</Link>
        <h1>Детали за група</h1>
        <p className="empty-state">Невалидна или неодбрана група.</p>
      </section>
    );
  }

  const members = groupMembers
    .filter((member) => member.groupId === selectedGroup.id)
    .map((member) => friends.find((friend) => friend.id === member.friendId))
    .filter(Boolean);
  const groupExpenses = expenses.filter(
    (expense) => expense.groupId === selectedGroup.id,
  );
  const total = groupExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <section className="page">
      <Link to="/groups">← Назад кон Groups</Link>
      <h1>Детали за група</h1>
      <div className="group-selector">
        <label htmlFor="group-select">Избрана група</label>
        <select
          id="group-select"
          value={selectedGroup.id}
          onChange={(event) => onSelectGroup(Number(event.target.value))}
        >
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </select>
      </div>

      <h2>{selectedGroup.name}</h2>
      <RenameGroupForm key={selectedGroup.id} group={selectedGroup} onRename={onRename} />
      <p>Датум: {selectedGroup.date}</p>
      <p>Вкупни трошоци: {total}</p>

      <h2>Членови</h2>
      {members.length ? (
        <ul className="content-list">
          {members.map((member) => (
            <li key={member.id}>{member.name} (@{member.nickname})</li>
          ))}
        </ul>
      ) : (
        <p className="empty-state">Нема членови во оваа група.</p>
      )}

      <h2>Трошоци</h2>
      {groupExpenses.length ? (
        <ul className="content-list">
          {groupExpenses.map((expense) => {
            const payer = friends.find((friend) => friend.id === expense.paidById);
            const shares = expenseShares.filter(
              (share) => share.expenseId === expense.id,
            ).length;
            return (
              <li key={expense.id}>
                {expense.description}: {expense.amount}
                {payer ? ` (платил: ${payer.name})` : ""}
                {` — ${shares} удели`}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="empty-state">Нема внесени трошоци.</p>
      )}
    </section>
  );
}

export default GroupDetailsPage;
