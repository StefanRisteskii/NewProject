export default function GroupSelector({ id, groups, selectedGroupId, onSelectGroup }) {
  return <div className="group-selector">
    <label htmlFor={id}>Selected group</label>
    <select id={id} disabled={!groups.length} value={selectedGroupId ?? ""} onChange={event => onSelectGroup(Number(event.target.value))}>
      <option value="" disabled>Select a group</option>
      {groups.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
    </select>
  </div>;
}
