import { useState } from "react";
import { groups as initialGroups, groupMembers, expenses } from "../data";
import GroupCard from "../components/GroupCard";

function GroupsPage({ onOpenGroup }) {
    const [groups, setGroups] = useState(initialGroups);
    const [search, setSearch] = useState("");
    const [name, setName] = useState("");
    const [date, setDate] = useState("");
    const [error, setError] = useState("");

    const filtered = groups.filter((g) =>
        g.name.toLowerCase().includes(search.toLowerCase())
    );

    const memberCount = (id) =>
        groupMembers.filter((m) => m.groupId === id).length;

    const total = (id) =>
        expenses
            .filter((e) => e.groupId === id)
            .reduce((sum, e) => sum + e.amount, 0);

    const handleSubmit = (e) => {
        e.preventDefault();
        const cleanName = name.trim();

        if (cleanName.length < 3) {
            setError("Името мора да има најмалку 3 карактери.");
            return;
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            setError("Датумот мора да е во формат YYYY-MM-DD.");
            return;
        }

        const newGroup = { id: Date.now(), name: cleanName, date };
        setGroups([...groups, newGroup]);
        setName("");
        setDate("");
        setError("");
    };

    return (
        <div>
            <h1>Groups</h1>

            <input
                placeholder="Пребарај група"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
            <button onClick={() => setSearch("")}>Ресетирај филтри</button>

            <form onSubmit={handleSubmit}>
                <input
                    placeholder="Име на група"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <input
                    placeholder="YYYY-MM-DD"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                />
                <button type="submit">Создади група</button>
                {error && <p style={{ color: "red" }}>{error}</p>}
            </form>

            {filtered.length === 0 ? (
                <p>Нема резултати.</p>
            ) : (
                filtered.map((g) => (
                    <GroupCard
                        key={g.id}
                        group={g}
                        memberCount={memberCount(g.id)}
                        total={total(g.id)}
                        onOpen={onOpenGroup}
                    />
                ))
            )}
        </div>
    );
}

export default GroupsPage;