import { useEffect } from "react";
import GroupSelector from "../components/GroupSelector";
import PageHeader from "../components/PageHeader";
import SettlementList from "../components/SettlementList";
import Icon from "../components/Icon";
import { calculateSettlementSummary } from "../utils/settlementRecords";
import { money } from "../utils/format";

export default function SettlementsPage({ groups, friends, groupMembers, expenses, expenseShares, settlements, selectedGroupId, onSelectGroup, onAddSettlement, settlementError }) {
  useEffect(() => {
    if (selectedGroupId === null && groups.length > 0) onSelectGroup(groups[0].id);
  }, [groups, selectedGroupId, onSelectGroup]);
  const selectedGroup = groups.find(group => group.id === selectedGroupId);
  const summary = selectedGroup ? calculateSettlementSummary(selectedGroup.id, { groupMembers, expenses, expenseShares, settlements }) : null;
  const groupSettlements = settlements.filter(payment => payment.groupId === selectedGroup?.id);
  const error = settlementError || summary?.error;
  return <section className="page">
    <PageHeader title="Settle Up" action={<GroupSelector id="settlement-group" groups={groups} selectedGroupId={selectedGroup?.id} onSelectGroup={onSelectGroup}/>}/>
    {error && <p className="error" role="alert">{error}</p>}
    {!selectedGroup ? <p className="empty-state">Select a group to view payments.</p> : <>
      {!summary.error && <>
        <div className="stats settlement-stats" aria-live="polite"><div><span>Outstanding</span><strong className={summary.remainingDebt ? "outstanding" : ""}>{money(summary.remainingDebt)}</strong></div><div><span>Suggested payments</span><strong>{summary.suggestions.length}</strong></div><div><span>Completed payments</span><strong>{groupSettlements.length}</strong></div></div>
        <div className="section-heading"><h2>Suggested payments</h2>{summary.suggestions.length > 0 && <p className="muted">Use Settle to record a payment already made.</p>}</div>
        <div className="table-shell">{summary.suggestions.length ? <SettlementList payments={summary.suggestions} friends={friends} onSettle={payment => onAddSettlement({ ...payment, groupId: selectedGroup.id })}/> : <div className="empty-state settled" role="status"><Icon name="check"/>All settled.</div>}</div>
      </>}
      <div className="section-heading"><h2>Payment history</h2></div>
      <div className="table-shell"><SettlementList payments={groupSettlements} friends={friends} emptyMessage="No payments recorded yet."/></div>
    </>}
  </section>;
}
