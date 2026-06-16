import { createContext, useContext, useMemo, useState } from 'react';

const AssistantPageContext = createContext(null);

export const AssistantPageProvider = ({ children }) => {
  const [pageContext, setPageContext] = useState({});

  const value = useMemo(
    () => ({
      pageContext,
      setPageContext,
    }),
    [pageContext]
  );

  return (
    <AssistantPageContext.Provider value={value}>
      {children}
    </AssistantPageContext.Provider>
  );
};

export const useAssistantPage = () => {
  const ctx = useContext(AssistantPageContext);
  if (!ctx) {
    return { pageContext: {}, setPageContext: () => {} };
  }
  return ctx;
};
