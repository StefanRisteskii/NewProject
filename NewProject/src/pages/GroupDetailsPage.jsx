import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function RenameGroupForm({ group, onRename }) {
  const [name, setName] = useState(group.name);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (cleanName.length < 3) {
      setError("Imeto mora da ima najmalku 3 karakteri.");
      return;
    }
    onRename(group.id, cleanName);
    setName(cleanName);
    setError("");
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <button type="submit">Promeni ime</button>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </form>
  );
}

function GroupMembers({
  group,
  friends,
  groupMembers,
  expenses,
  expenseShares,
  settlements,
  onAdd,
  onRemove,
}) {
  const [selectedId, setSelectedId] = useState("");
  const [error, setError] = useState("");

  const members = groupMembers.filter((m) => m.groupId === group.id);

  const memberFriends = members
    .map((m) => friends.find((f) => f.id === m.friendId))
    .filter(Boolean);

  const availableFriends = friends.filter(
    (f) => !members.some((m) => m.friendId === f.id)
  );

  const handleAdd = () => {
    if (selectedId === "") {
      setError("Izberi prijatel.");
      return;
    }
    const friendId = Number(selectedId);

    if (members.length >= 8) {
      setError("Grupata moze da ima maksimum 8 clenovi.");
      return;
    }
    if (members.some((m) => m.friendId === friendId)) {
      setError("Prijatelot e vekje clen na grupata.");
      return;
    }

    onAdd({ groupId: group.id, friendId: friendId });
    setSelectedId("");
    setError("");
  };

  const getBlockMessage = (friendId) => {
    const groupExpenses = expenses.filter((e) => e.groupId === group.id);

    if (groupExpenses.some((e) => e.paidById === friendId)) {
      return "Ne moze da se otstrani, clenot e platec na trosok.";
    }

    const hasShare = expenseShares.some(
      (s) =>
        s.friendId === friendId &&
        groupExpenses.some((e) => e.id === s.expenseId)
    );
    if (hasShare) {
      return "Ne moze da se otstrani, clenot ima del od trosok.";
    }

    const hasSettlement = settlements.some(
      (s) =>
        s.groupId === group.id &&
        (s.fromFriendId === friendId || s.toFriendId === friendId)
    );
    if (hasSettlement) {
      return "Ne moze da se otstrani, clenot ima ispratеnо ili primeno plakanje.";
    }

    return "";
  };

  const handleRemove = (friendId) => {
    const message = getBlockMessage(friendId);
    if (message !== "") {
      setError(message);
      return;
    }
    onRemove(group.id, friendId);
    setError("");
  };

  return (
    <div>
      <h2>Clenovi ({members.length}/8)</h2>

      <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
        <option value="">Izberi prijatel</option>
        {availableFriends.map((f) => (
          <option key={f.id} value={f.id}>
            {f.name} (@{f.nickname})
          </option>
        ))}
      </select>
      <button onClick={handleAdd}>Dodadi</button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {memberFriends.length === 0 ? (
        <p className="empty-state">Nema clenovi vo ovaa grupa.</p>
      ) : (
        <ul className="content-list">
          {memberFriends.map((f) => (
            <li key={f.id}>
              {f.name} (@{f.nickname}){" "}
              <button onClick={() => handleRemove(f.id)}>Otstrani</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function GroupDetailsPage({
  groups,
  friends,
  groupMembers,
  expenses,
  expenseShares,
  settlements,
  selectedGroupId,
  onSelectGroup,
  onRename,
  onAddGroupMember,
  onRemoveGroupMember,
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
        <Link to="/groups">← Nazad kon Groups</Link>
        <h1>Detali za grupa</h1>
        <p className="empty-state">Nevalidna ili neodbrana grupa.</p>
      </section>
    );
  }

  const groupExpenses = expenses.filter(
    (expense) => expense.groupId === selectedGroup.id,
  );
  const total = groupExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <section className="page">
      <Link to="/groups">← Nazad kon Groups</Link>
      <h1>Detali za grupa</h1>
      <div className="group-selector">
        <label htmlFor="group-select">Izbrana grupa</label>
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
      <p>Datum: {selectedGroup.date}</p>
      <p>Vkupni trosoci: {total}</p>

      <GroupMembers
        key={selectedGroup.id}
        group={selectedGroup}
        friends={friends}
        groupMembers={groupMembers}
        expenses={expenses}
        expenseShares={expenseShares}
        settlements={settlements}
        onAdd={onAddGroupMember}
        onRemove={onRemoveGroupMember}
      />

      <h2>Trosoci</h2>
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
                {payer ? ` (platil: ${payer.name})` : ""}
                {` - ${shares} udeli`}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="empty-state">Nema vneseni trosoci.</p>
      )}
    </section>
  );
}

export default GroupDetailsPage;