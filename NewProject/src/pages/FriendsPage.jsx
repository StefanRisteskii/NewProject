import { useState } from "react";
import FriendCard from "../components/FriendCard";
import Modal from "../components/Modal";
import PageAction from "../components/PageAction";
import PageHeader from "../components/PageHeader";
import SearchInput from "../components/SearchInput";

function AddFriendForm({ friends, onAddFriend, onClose }) {
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState({});
  function submit(event) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanNick = nickname.trim();
    if (cleanName.length < 2) return setError({ name: "Name must be at least 2 characters." });
    if (cleanNick.length < 3) return setError({ nickname: "Nickname must be at least 3 characters." });
    if (friends.some(friend => friend.nickname.toLowerCase() === cleanNick.toLowerCase())) return setError({ nickname: "This nickname already exists." });
    onAddFriend({ id: Date.now(), name: cleanName, nickname: cleanNick });
    onClose();
  }
  return <Modal title="Add friend" icon="userPlus" onClose={onClose} onSubmit={submit} submitLabel="Add friend">
    <label>
      Full name
      <input value={name} onChange={event => setName(event.target.value)} placeholder="e.g. Alex Morgan" aria-invalid={!!error.name}/>
      {error.name && <span className="error" role="alert">{error.name}</span>}
    </label>
    <div className="friend-form-field">
      <label htmlFor="friend-nickname">Nickname</label>
      <input id="friend-nickname" value={nickname} onChange={event => setNickname(event.target.value)} placeholder="e.g. alexm" aria-invalid={!!error.nickname} aria-describedby={error.nickname ? "friend-nickname-error" : "friend-nickname-hint"}/>
      {error.nickname
        ? <span id="friend-nickname-error" className="error" role="alert">{error.nickname}</span>
        : <span id="friend-nickname-hint" className="muted">Choose a unique nickname of at least 3 characters.</span>}
    </div>
  </Modal>;
}
export default function FriendsPage({ friends, groupMembers, onAddFriend }) {
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState(false);
  const filtered = friends.filter(friend => friend.name.toLowerCase().includes(search.toLowerCase()) || friend.nickname.toLowerCase().includes(search.toLowerCase())).reverse();
  return <section className="page">
    <PageHeader
      title="Friends"
      summary={`${friends.length} ${friends.length === 1 ? "friend" : "friends"}`}
      action={<PageAction icon="userPlus" onClick={() => setDialog(true)}>Add friend</PageAction>}
    />
    <div className="toolbar friends-toolbar"><SearchInput value={search} onChange={setSearch} placeholder="Search friends"/></div>
    <div className="table-shell"><table><thead><tr><th>Name</th><th>Nickname</th><th>Groups</th></tr></thead><tbody>
      {filtered.map(friend => <FriendCard key={friend.id} friend={friend} groupCount={new Set(groupMembers.filter(member => member.friendId === friend.id).map(member => member.groupId)).size}/>)}
    </tbody></table>{!filtered.length && <div className="empty-state">No friends found.</div>}</div>
    {dialog && <AddFriendForm friends={friends} onClose={() => setDialog(false)} onAddFriend={friend => { onAddFriend(friend); setSearch(""); }}/>}
  </section>;
}
