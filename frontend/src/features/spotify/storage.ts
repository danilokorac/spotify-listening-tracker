const ACCOUNT_KEY = "spotifyAccountUuid";
const NAME_KEY = "spotifyDisplayName";

export const getStoredAccountUuid = () =>
  localStorage.getItem(ACCOUNT_KEY) ?? "";

export const storeAccountUuid = (uuid: string) =>
  localStorage.setItem(ACCOUNT_KEY, uuid);

export const clearStoredAccount = () => {
  localStorage.removeItem(ACCOUNT_KEY);
  localStorage.removeItem(NAME_KEY);
};
