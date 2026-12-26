import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GroupCard from "../components/GroupCard";
import Modal from "../components/Modal";
import PageAction from "../components/PageAction";
import PageHeader from "../components/PageHeader";
import SearchInput from "../components/SearchInput";
import { calculateGroupBalances, calculateTotalExpenses, calculateTotalRemainingDebt } from "../utils/groupBalances";
import { money } from "../utils/format";

function NewGroupForm({ onAddGroup, onClose }) {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState({});
  function submit(event) {
    event.preventDefault();
    const cleanName = name.trim();
    if (cleanName.length < 3) return setError({ name: "Name must be at least 3 characters." });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return setError({ date: "Date must be in YYYY-MM-DD format." });
    onAddGroup({ id: Date.now(), name: cleanName, date });
    onClose();
  }
  return <Modal title="New group" onClose={onClose} onSubmit={submit} submitLabel="Create group">
    <label>Group name<input value={name} onChange={event => setName(event.target.value)} placeholder="Enter group name" aria-invalid={!!error.name}/>{error.name && <span className="error" role="alert">{error.name}</span>}</label>
    <label>Date<input type="date" value={date} onChange={event => setDate(event.target.value)} aria-invalid={!!error.date}/>{error.date && <span className="error" role="alert">{error.date}</span>}</label>
  </Modal>;
}

export default function GroupsPage({ groups, friends, groupMembers, expenses, expenseShares, settlements, onAddGroup, onOpenGroup }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [unsettled, setUnsettled] = useState(false);
  const [dialog, setDialog] = useState(false);
  const rows = groups.map(group => ({
    group,
    members: groupMembers.filter(member => member.groupId === group.id).map(member => friends.find(friend => friend.id === member.friendId)).filter(Boolean),
    total: calculateTotalExpenses(group.id, expenses),
    outstanding: calculateTotalRemainingDebt(calculateGroupBalances(group.id, { groupMembers, expenses, expenseShares, settlements })),
  }));
  const filtered = rows.filter(row => row.group.name.toLowerCase().includes(search.toLowerCase()) && (!unsettled || row.outstanding > 0)).reverse();
  function openGroup(id) { onOpenGroup(id); navigate("/group-details"); }
  return <section className="page">
    <PageHeader
      title="My Groups"
      summary={<>{groups.length} {groups.length === 1 ? "group" : "groups"} <span>·</span> {money(rows.reduce((sum, row) => sum + row.total, 0))} in expenses <span>·</span> {money(rows.reduce((sum, row) => sum + row.outstanding, 0))} outstanding</>}
      action={<PageAction onClick={() => setDialog(true)}>New group</PageAction>}
    />
    <div className="toolbar">
      <div className="segmented" aria-label="Filter groups">
        <button type="button" aria-pressed={!unsettled} onClick={() => setUnsettled(false)}>All groups</button>
        <button type="button" aria-pressed={unsettled} onClick={() => setUnsettled(true)}>Unsettled</button>
      </div>
      <div className="toolbar-right">
        {(search || unsettled) && <button className="text-button" onClick={() => { setSearch(""); setUnsettled(false); }}>Reset filters</button>}
        <SearchInput value={search} onChange={setSearch} placeholder="Search groups"/>
      </div>
    </div>
    <div className="table-shell"><table className="groups-table"><thead><tr><th>Group</th><th>Members</th><th>Total expenses</th><th>Outstanding</th><th aria-label="Open group"/></tr></thead>
      <tbody>{filtered.map(row => <GroupCard key={row.group.id} {...row} onOpen={openGroup}/>)}</tbody></table>
      {!filtered.length && <div className="empty-state">{groups.length === 0 ? "No groups yet." : "No groups match your filters."}</div>}
    </div>
    {dialog && <NewGroupForm onClose={() => setDialog(false)} onAddGroup={group => { onAddGroup(group); setSearch(""); setUnsettled(false); }}/>}
  </section>;
}
