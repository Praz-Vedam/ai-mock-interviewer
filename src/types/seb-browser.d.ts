interface SafeExamBrowserSecurity {
  browserExamKey?: string;
  configKey?: string;
  updateKeys?: (callback: () => void) => void;
}

interface SafeExamBrowserGlobal {
  security?: SafeExamBrowserSecurity;
  version?: string;
}

interface Window {
  SafeExamBrowser?: SafeExamBrowserGlobal;
}
