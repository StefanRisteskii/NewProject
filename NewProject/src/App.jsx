import { useState } from "react";
import { groups as initialGroups } from "./data";
import GroupsPage from "./pages/GroupsPage";
import GroupDetailsPage from "./pages/GroupDetailsPage";

function App() {
  const [groups, setGroups] = useState(initialGroups);
  const [selectedGroupId, setSelectedGroupId] = useState(null);

  const renameGroup = (id, newName) => {
    setGroups(groups.map((g) => (g.id === id ? { ...g, name: newName } : g)));
  };

  if (selectedGroupId !== null) {
    return (
      <GroupDetailsPage
        group={groups.find((g) => g.id === selectedGroupId)}
        onRename={renameGroup}
        onBack={() => setSelectedGroupId(null)}
      />
    );
  }

  return (
    <GroupsPage
      groups={groups}
      setGroups={setGroups}
      onOpenGroup={setSelectedGroupId}
    />
  );
}

export default App;