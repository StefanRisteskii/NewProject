import GroupsPage from "./pages/GroupsPage";
import FriendsPage from "./pages/FriendsPage";

function App() {
  return <>
    <FriendsPage />
    <GroupsPage onOpenGroup={(id) => console.log("Open group", id)} />
  </>
}

export default App;
