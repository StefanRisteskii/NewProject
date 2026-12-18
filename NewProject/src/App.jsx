import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import FriendsPage from "./pages/FriendsPage";
import GroupsPage from "./pages/GroupsPage";
import GroupDetailsPage from "./pages/GroupDetailsPage";
import SettlementsPage from "./pages/SettlementsPage";
import {
  friends as initialFriends,
  groups as initialGroups,
  groupMembers as initialGroupMembers,
  expenses as initialExpenses,
  expenseShares as initialExpenseShares,
  settlements as initialSettlements,
} from "./data";
import "./App.css";

const nextId = (items) =>
  items.reduce((highest, item) => Math.max(highest, item.id), 0) + 1;

function App() {
  const [friends, setFriends] = useState(initialFriends);
  const [groups, setGroups] = useState(initialGroups);
  const [groupMembers, setGroupMembers] = useState(initialGroupMembers);
  const [expenses, setExpenses] = useState(initialExpenses);
  const [expenseShares, setExpenseShares] = useState(initialExpenseShares);
  const [settlements, setSettlements] = useState(initialSettlements);
  const [selectedGroupId, setSelectedGroupId] = useState(null);

  const addFriend = (friend) => {
    setFriends((current) => [
      ...current,
      { ...friend, id: friend.id ?? nextId(current) },
    ]);
  };

  const addGroup = (group) => {
    setGroups((current) => [
      ...current,
      { ...group, id: group.id ?? nextId(current) },
    ]);
  };

  const addGroupMember = (groupMember) => {
    setGroupMembers((current) => [
      ...current,
      { ...groupMember, id: groupMember.id ?? nextId(current) },
    ]);
  };

  const addExpense = (expense) => {
    setExpenses((current) => [
      ...current,
      { ...expense, id: expense.id ?? nextId(current) },
    ]);
  };

  const addExpenseShare = (expenseShare) => {
    setExpenseShares((current) => [
      ...current,
      { ...expenseShare, id: expenseShare.id ?? nextId(current) },
    ]);
  };

  const addSettlement = (settlement) => {
    setSettlements((current) => [
      ...current,
      { ...settlement, id: settlement.id ?? nextId(current) },
    ]);
  };

  const openGroup = (groupId) => setSelectedGroupId(groupId);

  const sharedProps = {
    friends,
    groups,
    groupMembers,
    expenses,
    expenseShares,
    settlements,
    selectedGroupId,
  };

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Navigate to="/groups" replace />} />
            <Route
              path="/friends"
              element={<FriendsPage {...sharedProps} onAddFriend={addFriend} />}
            />
            <Route
              path="/groups"
              element={
                <GroupsPage
                  {...sharedProps}
                  onAddGroup={addGroup}
                  onOpenGroup={openGroup}
                />
              }
            />
            <Route
              path="/group-details"
              element={
                <GroupDetailsPage
                  {...sharedProps}
                  onSelectGroup={setSelectedGroupId}
                  onAddGroupMember={addGroupMember}
                  onAddExpense={addExpense}
                  onAddExpenseShare={addExpenseShare}
                />
              }
            />
            <Route
              path="/settlements"
              element={
                <SettlementsPage
                  {...sharedProps}
                  onSelectGroup={setSelectedGroupId}
                  onAddSettlement={addSettlement}
                />
              }
            />
            <Route path="*" element={<Navigate to="/groups" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
