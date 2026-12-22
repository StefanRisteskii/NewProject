import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  calculateGroupBalances,
  calculateTotalExpenses,
  calculateTotalRemainingDebt,
} from "../utils/groupBalances.js";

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
      return "Ne moze da se otstrani, clenot ima isprateno ili primeno plakanje.";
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

function BalanceList({ balances, friends }) {
  return (
    <div>
      <h2>Balansi</h2>

      {balances.length === 0 ? (
        <p className="empty-state">Nema clenovi vo ovaa grupa.</p>
      ) : (
        <ul className="content-list">
          {balances.map((b) => {
            const friend = friends.find((f) => f.id === b.friendId);
            let text = "izramneto";
            let color = "gray";

            if (b.balance > 0) {
              text = "dobiva " + b.balance;
              color = "green";
            } else if (b.balance < 0) {
              text = "dolzi " + Math.abs(b.balance);
              color = "red";
            }

            return (
              <li key={b.friendId}>
                <strong>{friend ? friend.name : "nepoznat"}</strong>
                <br />
                Plateno: {b.totalPaid}
                <br />
                Sopstven del: {b.totalShare}
                <br />
                Balans: {b.balance}{" "}
                <span style={{ color: color, fontWeight: "bold" }}>({text})</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function ExpenseForm({ group, memberFriends, onAddExpense }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidById, setPaidById] = useState("");
  const [participantIds, setParticipantIds] = useState([]);
  const [errors, setErrors] = useState({});

  const toggleParticipant = (id) => {
    if (participantIds.includes(id)) {
      setParticipantIds(participantIds.filter((p) => p !== id));
    } else {
      setParticipantIds([...participantIds, id]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const result = onAddExpense({
      groupId: group.id,
      description: description.trim(),
      amount: Number(amount),
      paidById: Number(paidById),
      participantIds: participantIds,
    });

    if (result.success) {
      setDescription("");
      setAmount("");
      setPaidById("");
      setParticipantIds([]);
      setErrors({});
    } else {
      setErrors(result.errors);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Nov trosok</h2>

      <div>
        <input
          placeholder="Opis"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {errors.description && (
          <p style={{ color: "red" }}>Opisot mora da ima najmalku 3 karakteri.</p>
        )}
      </div>

      <div>
        <input
          placeholder="Iznos"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        {errors.amount && (
          <p style={{ color: "red" }}>
            Iznosot mora da bide cel broj pogolem od 0 i najmalku 1 po uchesnik.
          </p>
        )}
      </div>

      <div>
        <select value={paidById} onChange={(e) => setPaidById(e.target.value)}>
          <option value="">Izberi platec</option>
          {memberFriends.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
        {errors.paidById && (
          <p style={{ color: "red" }}>Izberi platec koj e clen na grupata.</p>
        )}
      </div>

      <div>
        <p>Uchesnici:</p>
        {memberFriends.map((f) => (
          <label key={f.id} style={{ display: "block" }}>
            <input
              type="checkbox"
              checked={participantIds.includes(f.id)}
              onChange={() => toggleParticipant(f.id)}
            />{" "}
            {f.name}
          </label>
        ))}
        {errors.participantIds && (
          <p style={{ color: "red" }}>
            Izberi najmalku dva uchesnika od grupata.
          </p>
        )}
      </div>

      <button type="submit">Dodadi trosok</button>
    </form>
  );
}

function ExpenseCard({ expense, friends, expenseShares }) {
  const payer = friends.find((f) => f.id === expense.paidById);
  const shares = expenseShares.filter((s) => s.expenseId === expense.id);

  return (
    <li>
      <strong>{expense.description}</strong>: {expense.amount}
      <br />
      Platil: {payer ? payer.name : "nepoznat"}
      <br />
      Uchesnici i delovi:
      <ul>
        {shares.map((s) => {
          const friend = friends.find((f) => f.id === s.friendId);
          return (
            <li key={s.id}>
              {friend ? friend.name : "nepoznat"}: {s.amount}
            </li>
          );
        })}
      </ul>
    </li>
  );
}

function ExpenseList({ groupExpenses, memberFriends, friends, expenseShares }) {
  const [payerFilter, setPayerFilter] = useState("");

  const filtered = groupExpenses.filter((e) => {
    if (payerFilter === "") {
      return true;
    }
    return e.paidById === Number(payerFilter);
  });

  return (
    <div>
      <h2>Trosoci</h2>

      <select value={payerFilter} onChange={(e) => setPayerFilter(e.target.value)}>
        <option value="">Site platci</option>
        {memberFriends.map((f) => (
          <option key={f.id} value={f.id}>
            {f.name}
          </option>
        ))}
      </select>
      <button onClick={() => setPayerFilter("")}>Resetiraj filter</button>

      {filtered.length === 0 ? (
        <p className="empty-state">Nema trosoci.</p>
      ) : (
        <ul className="content-list">
          {filtered.map((expense) => (
            <ExpenseCard
              key={expense.id}
              expense={expense}
              friends={friends}
              expenseShares={expenseShares}
            />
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
  onAddExpense,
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
    (expense) => expense.groupId === selectedGroup.id
  );

  const memberFriends = groupMembers
    .filter((m) => m.groupId === selectedGroup.id)
    .map((m) => friends.find((f) => f.id === m.friendId))
    .filter(Boolean);

  const balances = calculateGroupBalances(selectedGroup.id, {
    groupMembers,
    expenses,
    expenseShares,
    settlements,
  });
  const total = calculateTotalExpenses(selectedGroup.id, expenses);
  const remainingDebt = calculateTotalRemainingDebt(balances);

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
      <RenameGroupForm
        key={selectedGroup.id}
        group={selectedGroup}
        onRename={onRename}
      />
      <p>Datum: {selectedGroup.date}</p>
      <p>Vkupni trosoci: {total}</p>
      <p>Vkupen preostanat dolg: {remainingDebt}</p>

      <BalanceList balances={balances} friends={friends} />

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

      <ExpenseForm
        key={"form-" + selectedGroup.id}
        group={selectedGroup}
        memberFriends={memberFriends}
        onAddExpense={onAddExpense}
      />

      <ExpenseList
        key={"list-" + selectedGroup.id}
        groupExpenses={groupExpenses}
        memberFriends={memberFriends}
        friends={friends}
        expenseShares={expenseShares}
      />
    </section>
  );
}

export default GroupDetailsPage;