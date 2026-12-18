function GroupCard({ group, memberCount, total, onOpen }) {
    return (
        <div className="group-card">
            <h3>{group.name}</h3>
            <p>Датум: {group.date}</p>
            <p>Членови: {memberCount}</p>
            <p>Вкупни трошоци: {total}</p>
            <button onClick={() => onOpen(group.id)}>Детали</button>
        </div>
    );
}

export default GroupCard;