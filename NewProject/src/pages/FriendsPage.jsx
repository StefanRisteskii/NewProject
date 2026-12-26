import { useState } from "react";
import FriendCard from "../components/FriendCard";
import Modal from "../components/Modal";
import PageAction from "../components/PageAction";
import SearchInput from "../components/SearchInput";

function AddFriendForm({ friends, onAddFriend, onClose }) {
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  function submit(event) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanNick = nickname.trim();
    if (cleanName.length < 2) return setError("Name must be at least 2 characters.");
    if (cleanNick.length < 3) return setError("Nickname must be at least 3 characters.");
    if (friends.some(friend => friend.nickname.toLowerCase() === cleanNick.toLowerCase())) return setError("This nickname already exists.");
    onAddFriend({ id: Date.now(), name: cleanName, nickname: cleanNick });
    onClose();
  }
  return <Modal title="Add friend" onClose={onClose} onSubmit={submit} submitLabel="Add friend">
    <label>Full name<input value={name} onChange={event => setName(event.target.value)} placeholder="Enter full name"/></label>
    <label>Nickname<input value={nickname} onChange={event => setNickname(event.target.value)} placeholder="Enter nickname"/></label>
    {error && <p className="error" role="alert">{error}</p>}
  </Modal>;
}
export default function FriendsPage({ friends, groupMembers, onAddFriend, actionTarget }) {
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState(false);
  const [feedback, setFeedback] = useState("");
  const filtered = friends.filter(friend => friend.name.toLowerCase().includes(search.toLowerCase()) || friend.nickname.toLowerCase().includes(search.toLowerCase())).reverse();
  return <section className="page">
    <PageAction target={actionTarget} onClick={() => setDialog(true)}>Add friend</PageAction>
    <h1>Friends</h1><p className="page-summary">{friends.length} {friends.length === 1 ? "friend" : "friends"}</p>
    {feedback && <p className="feedback" role="status">{feedback}</p>}
    <div className="toolbar"><h2>All friends</h2><SearchInput value={search} onChange={setSearch} placeholder="Search friends"/></div>
    <div className="table-shell"><table><thead><tr><th>Name</th><th>Nickname</th><th>Groups</th></tr></thead><tbody>
      {filtered.map(friend => <FriendCard key={friend.id} friend={friend} groupCount={new Set(groupMembers.filter(member => member.friendId === friend.id).map(member => member.groupId)).size}/>)}
    </tbody></table>{!filtered.length && <div className="empty-state">No friends found.</div>}</div>
    {dialog && <AddFriendForm friends={friends} onClose={() => setDialog(false)} onAddFriend={friend => { onAddFriend(friend); setSearch(""); setFeedback("Friend added."); }}/>}
  </section>;
}
