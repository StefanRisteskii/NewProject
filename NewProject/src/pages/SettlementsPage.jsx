import { useEffect } from "react";

function SettlementsPage({
  groups,
  friends,
  settlements,
  selectedGroupId,
  onSelectGroup,
}) {
  useEffect(() => {
    if (selectedGroupId === null && groups.length > 0) {
      onSelectGroup(groups[0].id);
    }
  }, [groups, selectedGroupId, onSelectGroup]);

  const selectedGroup = groups.find((group) => group.id === selectedGroupId);
  const groupSettlements = selectedGroup
    ? settlements.filter((settlement) => settlement.groupId === selectedGroup.id)
    : [];

  return (
    <section className="page">
      <h1>Намирувања</h1>
      <div className="group-selector">
        <label htmlFor="settlement-group">Избрана група</label>
        <select
          id="settlement-group"
          value={selectedGroup?.id ?? ""}
          onChange={(event) => onSelectGroup(Number(event.target.value))}
        >
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </select>
      </div>

      {!selectedGroup ? (
        <p className="empty-state">Невалидна или неодбрана група.</p>
      ) : (
        <>
          <h2>{selectedGroup.name}</h2>
          {groupSettlements.length ? (
            <ul className="content-list">
              {groupSettlements.map((settlement) => {
                const from = friends.find(
                  (friend) => friend.id === settlement.fromFriendId,
                );
                const to = friends.find(
                  (friend) => friend.id === settlement.toFriendId,
                );
                return (
                  <li key={settlement.id}>
                    {from?.name ?? "Непознат"} → {to?.name ?? "Непознат"}:{" "}
                    {settlement.amount}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="empty-state">Нема намирувања за оваа група.</p>
          )}
        </>
      )}
    </section>
  );
}

export default SettlementsPage;
