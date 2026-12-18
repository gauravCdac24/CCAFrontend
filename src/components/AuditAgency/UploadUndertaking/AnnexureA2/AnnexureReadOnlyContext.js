import { createContext, useContext } from 'react';

/** True where Annexure A2 is only shown: auditor remarks are visible but cannot be added or changed. */
const AnnexureReadOnlyContext = createContext(false);

export const AnnexureReadOnlyProvider = AnnexureReadOnlyContext.Provider;

export const useAnnexureReadOnly = () => useContext(AnnexureReadOnlyContext);
