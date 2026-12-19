import { Button, Flex, Stack, Text } from "@chakra-ui/react";

function SettlementList({ payments, friends, onSettle, emptyMessage }) {
  if (payments.length === 0) {
    return <Text className="empty-state">{emptyMessage}</Text>;
  }

  return (
    <Stack as="ul" className="settlement-list" listStyleType="none" gap="3" p="0" my="3">
      {payments.map((payment) => {
        const from = friends.find((friend) => friend.id === payment.fromFriendId);
        const to = friends.find((friend) => friend.id === payment.toFriendId);
        const fromName = from?.name ?? "Unknown member";
        const toName = to?.name ?? "Unknown member";

        return (
          <Flex
            as="li"
            key={payment.id ?? `${payment.fromFriendId}-${payment.toFriendId}`}
            align="center"
            wrap="wrap"
            gap="4"
            p="5"
            borderWidth="1px"
            borderStyle="solid"
            borderColor="var(--border)"
            borderRadius="xl"
            bg="var(--surface)"
          >
            <Flex flex="1" wrap="wrap" align="center" gap="2" fontWeight="semibold" color="var(--text-h)">
              <Text as="span">{fromName}</Text>
              <Text as="span" color="var(--text-muted)" aria-label="pays">→</Text>
              <Text as="span">{toName}</Text>
            </Flex>
            <Text as="strong" whiteSpace="nowrap" color="var(--text-h)">
              {payment.amount.toLocaleString("en-US")} MKD
            </Text>
            {onSettle && (
              <Button
                type="button"
                bg="var(--accent-strong)"
                color="white"
                _hover={{ bg: "var(--accent-hover)" }}
                aria-label={`Settle ${fromName} to ${toName}, ${payment.amount} MKD`}
                onClick={() => onSettle(payment)}
              >
                Settle
              </Button>
            )}
          </Flex>
        );
      })}
    </Stack>
  );
}

export default SettlementList;
