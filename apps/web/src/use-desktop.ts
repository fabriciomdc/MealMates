import { useMediaQuery } from "@mantine/hooks";

const QUERY = "(min-width: 56.25em)";

export function useDesktop() {
  return useMediaQuery(QUERY, window.matchMedia(QUERY).matches, { getInitialValueInEffect: false });
}
