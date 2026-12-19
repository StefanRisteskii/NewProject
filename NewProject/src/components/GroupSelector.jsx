import { Flex, NativeSelect, Text } from "@chakra-ui/react";

function GroupSelector({ id, groups, selectedGroupId, onSelectGroup }) {
  return (
    <Flex
      direction={{ base: "column", sm: "row" }}
      align={{ base: "stretch", sm: "center" }}
      gap="3"
      mb="7"
    >
      <Text as="label" htmlFor={id} fontSize="sm" fontWeight="semibold">
        Selected group
      </Text>
      <NativeSelect.Root
        width={{ base: "full", sm: "260px" }}
        disabled={groups.length === 0}
      >
        <NativeSelect.Field
          id={id}
          value={selectedGroupId ?? ""}
          onChange={(event) => onSelectGroup(Number(event.target.value))}
          bg="var(--surface)"
          color="var(--text-h)"
          css={{ "& > option": { bg: "var(--surface)" } }}
        >
          <option value="" disabled>Select a group</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </NativeSelect.Field>
        <NativeSelect.Indicator color="var(--text)" />
      </NativeSelect.Root>
    </Flex>
  );
}

export default GroupSelector;
