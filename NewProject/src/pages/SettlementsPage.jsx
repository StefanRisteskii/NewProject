import { useEffect } from "react";
import { Alert, Box, Heading, Stack, Stat, Text } from "@chakra-ui/react";
import GroupSelector from "../components/GroupSelector";
import SettlementList from "../components/SettlementList";
import { calculateSettlementSummary } from "../utils/settlementRecords.js";

function SettlementsPage({
  groups,
  friends,
  groupMembers,
  expenses,
  expenseShares,
  settlements,
  selectedGroupId,
  onSelectGroup,
  onAddSettlement,
  settlementError,
}) {
  useEffect(() => {
    if (selectedGroupId === null && groups.length > 0) {
      onSelectGroup(groups[0].id);
    }
  }, [groups, selectedGroupId, onSelectGroup]);

  const selectedGroup = groups.find((group) => group.id === selectedGroupId);
  const summary = selectedGroup
    ? calculateSettlementSummary(selectedGroup.id, {
        groupMembers,
        expenses,
        expenseShares,
        settlements,
      })
    : null;
  const groupSettlements = settlements.filter(
    (settlement) => settlement.groupId === selectedGroup?.id,
  );
  const error = settlementError || summary?.error;

  return (
    <Box as="section" className="page settlements-page">
      <Heading as="h1">Settle Up</Heading>
      <GroupSelector
        id="settlement-group"
        groups={groups}
        selectedGroupId={selectedGroup?.id}
        onSelectGroup={onSelectGroup}
      />

      {error && (
        <Alert.Root
          status="error"
          role="alert"
          mb="4"
          borderRadius="lg"
          bg="var(--surface)"
          color="var(--text-h)"
          borderWidth="1px"
          borderStyle="solid"
          borderColor="red.400"
        >
          <Alert.Indicator />
          <Alert.Description>{error}</Alert.Description>
        </Alert.Root>
      )}

      {!selectedGroup ? (
        <Text className="empty-state">
          {groups.length === 0 ? "No groups available." : "Select a valid group to view payments."}
        </Text>
      ) : (
        <>
          {!summary.error && (
            <>
              <Stat.Root
                className="settlement-summary"
                aria-live="polite"
                gap="2"
                p="5"
                borderWidth="1px"
                borderStyle="solid"
                borderColor="var(--accent-border)"
                borderRadius="xl"
                bg="var(--accent-bg)"
              >
                <Stat.Label color="var(--text-h)">Total remaining debt</Stat.Label>
                <Stat.ValueText as="strong" fontSize="3xl" color="var(--accent-strong)">
                  {summary.remainingDebt.toLocaleString("en-US")} MKD
                </Stat.ValueText>
              </Stat.Root>

              <Heading as="h2">Suggested payments</Heading>
              {summary.suggestions.length > 0 ? (
                <Stack gap="2">
                  <Text>Use Settle to record a payment already made.</Text>
                  <SettlementList
                    payments={summary.suggestions}
                    friends={friends}
                    onSettle={(payment) => onAddSettlement({ ...payment, groupId: selectedGroup.id })}
                  />
                </Stack>
              ) : (
                <Alert.Root
                  status="success"
                  role="status"
                  borderRadius="lg"
                  bg="var(--surface)"
                  color="var(--text-h)"
                  borderWidth="1px"
                  borderStyle="solid"
                  borderColor="var(--border)"
                >
                  <Alert.Indicator />
                  <Alert.Title>All settled</Alert.Title>
                </Alert.Root>
              )}
            </>
          )}

          <Heading as="h2">Settlement history</Heading>
          <SettlementList
            payments={groupSettlements}
            friends={friends}
            emptyMessage="No settlements recorded for this group."
          />
        </>
      )}
    </Box>
  );
}

export default SettlementsPage;
