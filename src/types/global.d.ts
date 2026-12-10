export interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    auto_select?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: Record<string, string | number>,
  ) => void;
}

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
      translate?: {
        TranslateElement: new (
          options: { pageLanguage: string; autoDisplay: boolean },
          elementId: string,
        ) => unknown;
      };
    };
    VLibras?: {
      Widget: new (url: string) => unknown;
    };
  }
}
