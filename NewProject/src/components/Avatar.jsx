export default function Avatar({ friend }) {
  const name = friend?.name ?? "Unknown member";
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]?.toUpperCase()).join("");
  return <span className="avatar" data-tone={(friend?.id ?? 0) % 4} title={name} aria-hidden="true">{initials}</span>;
}

export function AvatarStack({ friends }) {
  return <div className="avatar-stack" aria-label={friends.map(friend => friend.name).join(", ") || "No members"}>
    {friends.slice(0, 4).map(friend => <Avatar key={friend.id} friend={friend}/>)}
    {friends.length > 4 && <span className="avatar avatar-extra">+{friends.length - 4}</span>}
    {!friends.length && <span className="muted">No members</span>}
  </div>;
}
