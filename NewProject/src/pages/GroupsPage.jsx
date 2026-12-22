import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GroupCard from "../components/GroupCard";
import {
    calculateGroupBalances,
    calculateTotalExpenses,
    calculateTotalRemainingDebt,
} from "../utils/groupBalances.js";

function GroupsPage({
    groups,
    groupMembers,
    expenses,
    expenseShares,
    settlements,
    onAddGroup,
    onOpenGroup,
}) {
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [onlyWithDebt, setOnlyWithDebt] = useState(false);
    const [name, setName] = useState("");
    const [date, setDate] = useState("");
    const [error, setError] = useState("");

    const memberCount = (id) =>
        groupMembers.filter((m) => m.groupId === id).length;

    const total = (id) => calculateTotalExpenses(id, expenses);

    const debt = (id) => {
        const balances = calculateGroupBalances(id, {
            groupMembers,
            expenses,
            expenseShares,
            settlements,
        });
        return calculateTotalRemainingDebt(balances);
    };

    const filtered = groups.filter((g) => {
        const matchesName = g.name.toLowerCase().includes(search.toLowerCase());
        const matchesDebt = onlyWithDebt ? debt(g.id) > 0 : true;
        return matchesName && matchesDebt;
    });

    const resetFilters = () => {
        setSearch("");
        setOnlyWithDebt(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const cleanName = name.trim();

        if (cleanName.length < 3) {
            setError("Imeto mora da ima najmalku 3 karakteri.");
            return;
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            setError("Datumot mora da e vo format YYYY-MM-DD.");
            return;
        }

        const newGroup = { id: Date.now(), name: cleanName, date };
        onAddGroup(newGroup);
        setName("");
        setDate("");
        setError("");
    };

    return (
        <div>
            <h1>Groups</h1>

            <input
                placeholder="Prebaraj grupa"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
            <label style={{ marginLeft: "10px" }}>
                <input
                    type="checkbox"
                    checked={onlyWithDebt}
                    onChange={(e) => setOnlyWithDebt(e.target.checked)}
                />{" "}
                Samo grupi so nepodmiren dolg
            </label>
            <button onClick={resetFilters}>Resetiraj filtri</button>

            <form onSubmit={handleSubmit}>
                <input
                    placeholder="Ime na grupa"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <input
                    placeholder="YYYY-MM-DD"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                />
                <button type="submit">Sozdadi grupa</button>
                {error && <p style={{ color: "red" }}>{error}</p>}
            </form>

            {filtered.length === 0 ? (
                <p>Nema rezultati.</p>
            ) : (
                <div className="card-grid">
                    {filtered.map((g) => (
                        <div key={g.id}>
                            <GroupCard
                                group={g}
                                memberCount={memberCount(g.id)}
                                total={total(g.id)}
                                onOpen={(id) => {
                                    onOpenGroup(id);
                                    navigate("/group-details");
                                }}
                            />
                            <p>Preostanat dolg: {debt(g.id)}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default GroupsPage;