import { createContext, useContext } from "react";

const HeaderSearchContext = createContext({
  config: null,
  setConfig: () => {},
});

export const HeaderSearchProvider = HeaderSearchContext.Provider;

export const useHeaderSearch = () => useContext(HeaderSearchContext);
