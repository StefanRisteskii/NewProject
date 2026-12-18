function FriendCard({ friend }) {
    return (
        <div className="friend-card">
            <h3>{friend.name}</h3>
            <p>@{friend.nickname}</p>
        </div>
    );
}

export default FriendCard;