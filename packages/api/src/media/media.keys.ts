export const mediaKeys = {
  list: (portal: string, user: string, trash: boolean) =>
    ["media", portal, user, trash] as const,
};
