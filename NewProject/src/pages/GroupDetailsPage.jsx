import { useState } from "react";

function GroupDetailsPage({ group, onRename, onBack }) {
    const [name, setName] = useState(group ? group.name : "");
    const [error, setError] = useState("");

    if (!group) {
        return (
            <div>
                <p>Групата не е пронајдена.</p>
                <button onClick={onBack}>← Назад кон Groups</button>
            </div>
        );
    }

    const handleSubmit = (e) => {
        e.preventDefault();
        const cleanName = name.trim();
        if (cleanName.length < 3) {
            setError("Името мора да има најмалку 3 карактери.");
            return;
        }
        onRename(group.id, cleanName);
        setError("");
    };

    return (
        <div>
            <button onClick={onBack}>← Назад кон Groups</button>
            <h1>{group.name}</h1>
            <p>Датум: {group.date}</p>

            <form onSubmit={handleSubmit}>
                <input value={name} onChange={(e) => setName(e.target.value)} />
                <button type="submit">Промени име</button>
                {error && <p style={{ color: "red" }}>{error}</p>}
            </form>

            <section><h2>Учесници</h2></section>
            <section><h2>Трошоци</h2></section>
            <section><h2>Баланси</h2></section>
        </div>
    );
}

export default GroupDetailsPage;