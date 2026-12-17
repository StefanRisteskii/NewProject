import GroupsPage from "./pages/GroupsPage";

function App() {
  return <GroupsPage onOpenGroup={(id) => console.log("Open group", id)} />;
}

export default App;