import Avatar from "./Avatar";

export default function FriendCard({ friend, groupCount }) {
  return <tr><td><div className="identity"><Avatar friend={friend}/><strong>{friend.name}</strong></div></td><td className="muted">@{friend.nickname}</td><td>{groupCount} {groupCount === 1 ? "group" : "groups"}</td></tr>;
}
