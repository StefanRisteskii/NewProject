import Dropdown from "./Dropdown";

export default function GroupSelector({ id, groups, selectedGroupId, onSelectGroup }) {
  return (
    <Dropdown
      id={id}
      className="group-selector"
      label="Selected group"
      leadingIcon="group"
      placeholder="Select a group"
      options={groups.map(group => ({ value: group.id, label: group.name }))}
      value={selectedGroupId}
      onChange={onSelectGroup}
      disabled={!groups.length}
    />
  );
}
