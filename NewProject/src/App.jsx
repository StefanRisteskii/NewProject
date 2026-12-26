import { useCallback, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ToastNotifications from "./components/ToastNotifications";
import FriendsPage from "./pages/FriendsPage";
import GroupsPage from "./pages/GroupsPage";
import SettlementsPage from "./pages/SettlementsPage";
import {
  friends as initialFriends,
  groups as initialGroups,
  groupMembers as initialGroupMembers,
  expenses as initialExpenses,
  expenseShares as initialExpenseShares,
  settlements as initialSettlements,
} from "./data";
import { createExpenseRecords, validateExpense } from "./utils/expenseRecords.js";
import { nextId } from "./utils/nextId.js";
import { createSettlementRecord } from "./utils/settlementRecords.js";
import "./App.css";
import GroupDetailsPage from "./pages/GroupDetailsPage";

function successToast(current, message) {
  return {
    notifications: [...current.notifications, { id: current.nextToastId, message }],
    nextToastId: current.nextToastId + 1,
  };
}

function App() {
  const [state, setState] = useState({
    data: {
      friends: initialFriends,
      groups: initialGroups,
      groupMembers: initialGroupMembers,
      expenses: initialExpenses,
      expenseShares: initialExpenseShares,
      settlements: initialSettlements,
      selectedGroupId: null,
    },
    settlementError: "",
    notifications: [],
    nextToastId: 1,
  });
  const { data, settlementError, notifications } = state;
  const dismissToast = useCallback((id) => {
    setState((current) => ({
      ...current,
      notifications: current.notifications.filter((notification) => notification.id !== id),
    }));
  }, []);

  const addFriend = (friend) => {
    setState((current) => ({
      ...current,
      ...successToast(current, "Friend added successfully."),
      data: {
        ...current.data,
        friends: [
          ...current.data.friends,
          { ...friend, id: friend.id ?? nextId(current.data.friends) },
        ],
      },
    }));
  };

  const addGroup = (group) => {
    setState((current) => ({
      ...current,
      ...successToast(current, "Group created successfully."),
      data: {
        ...current.data,
        groups: [
          ...current.data.groups,
          { ...group, id: group.id ?? nextId(current.data.groups) },
        ],
      },
    }));
  };

  const renameGroup = (id, name) => {
    setState((current) => ({
      ...current,
      ...successToast(current, "Group updated successfully."),
      data: {
        ...current.data,
        groups: current.data.groups.map((group) =>
          group.id === id ? { ...group, name } : group
        ),
      },
    }));
  };

  const addGroupMember = (groupMember) => {
    setState((current) => ({
      ...current,
      ...successToast(current, "Member added successfully."),
      data: {
        ...current.data,
        groupMembers: [
          ...current.data.groupMembers,
          { ...groupMember, id: groupMember.id ?? nextId(current.data.groupMembers) },
        ],
      },
    }));
  };

  const removeGroupMember = (groupId, friendId) => {
    setState((current) => ({
      ...current,
      ...successToast(current, "Member removed successfully."),
      data: {
        ...current.data,
        groupMembers: current.data.groupMembers.filter(
          (member) =>
            !(member.groupId === groupId && member.friendId === friendId)
        ),
      },
    }));
  };

  const addExpense = (expenseInput) => {
    const errors = validateExpense(expenseInput, data);

    if (Object.keys(errors).length > 0) {
      return { success: false, errors };
    }

    const input = {
      ...expenseInput,
      description: expenseInput.description.trim(),
      participantIds: [...expenseInput.participantIds],
    };

    setState((current) => {
      const records = createExpenseRecords(
        input,
        current.data.expenses,
        current.data.expenseShares,
      );

      return {
        ...current,
        ...successToast(current, "Expense added successfully."),
        data: {
          ...current.data,
          expenses: [...current.data.expenses, records.expense],
          expenseShares: [...current.data.expenseShares, ...records.expenseShares],
        },
      };
    });

    return { success: true };
  };

  const addSettlement = (payment) => {
    const input = { ...payment };

    setState((current) => {
      const result = createSettlementRecord(input, current.data);
      if (!result.success) {
        return { ...current, settlementError: result.error };
      }

      return {
        ...current,
        ...successToast(current, "Payment recorded successfully."),
        data: {
          ...current.data,
          settlements: [...current.data.settlements, result.settlement],
        },
        settlementError: "",
      };
    });
  };

  const selectGroup = useCallback((groupId) => {
    setState((current) => ({
      ...current,
      data: { ...current.data, selectedGroupId: groupId },
      settlementError: "",
    }));
  }, []);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Navigate to="/groups" replace />} />
            <Route
              path="/friends"
              element={<FriendsPage {...data} onAddFriend={addFriend} />}
            />
            <Route
              path="/groups"
              element={
                <GroupsPage
                  {...data}
                  onAddGroup={addGroup}
                  onOpenGroup={selectGroup}
                />
              }
            />
            <Route
              path="/group-details"
              element={
                <GroupDetailsPage
                  {...data}
                  onSelectGroup={selectGroup}
                  onRename={renameGroup}
                  onAddGroupMember={addGroupMember}
                  onRemoveGroupMember={removeGroupMember}
                  onAddExpense={addExpense}
                />
              }
            />
            <Route
              path="/settlements"
              element={
                <SettlementsPage
                  {...data}
                  onSelectGroup={selectGroup}
                  onAddSettlement={addSettlement}
                  settlementError={settlementError}
                />
              }
            />
            <Route path="*" element={<Navigate to="/groups" replace />} />
          </Routes>
        </main>
        <Footer />
        <ToastNotifications notifications={notifications} onDismiss={dismissToast} />
      </div>
    </BrowserRouter>
  );
}

export default App;
