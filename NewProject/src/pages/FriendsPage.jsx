import { useState } from "react";
import { friends as initialFriends } from "../data";
import FriendCard from "../components/FriendCard";

function FriendsPage() {
    const [friends, setFriends] = useState(initialFriends);
    const [search, setSearch] = useState("");
    const [name, setName] = useState("");
    const [nickname, setNickname] = useState("");
    const [error, setError] = useState("");

    const filtered = friends.filter(
        (f) =>
            f.name.toLowerCase().includes(search.toLowerCase()) ||
            f.nickname.toLowerCase().includes(search.toLowerCase())
    );

    const handleSubmit = (e) => {
        e.preventDefault();
        const cleanName = name.trim();
        const cleanNick = nickname.trim();

        if (cleanName.length < 2) {
            setError("Името мора да има најмалку 2 карактери.");
            return;
        }
        if (cleanNick.length < 3) {
            setError("Nickname мора да има најмалку 3 карактери.");
            return;
        }
        const exists = friends.some(
            (f) => f.nickname.toLowerCase() === cleanNick.toLowerCase()
        );
        if (exists) {
            setError("Овој nickname веќе постои.");
            return;
        }

        const newFriend = {
            id: Date.now(),
            name: cleanName,
            nickname: cleanNick,
        };
        setFriends([...friends, newFriend]);
        setName("");
        setNickname("");
        setError("");
    };

    return (
        <div>
            <h1>Friends</h1>

            <input
                placeholder="Пребарај по име или nickname"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <form onSubmit={handleSubmit}>
                <input
                    placeholder="Име"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <input
                    placeholder="Nickname"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                />
                <button type="submit">Додади пријател</button>
                {error && <p style={{ color: "red" }}>{error}</p>}
            </form>

            {filtered.length === 0 ? (
                <p>Нема резултати.</p>
            ) : (
                filtered.map((f) => <FriendCard key={f.id} friend={f} />)
            )}
        </div>
    );
}

export default FriendsPage;