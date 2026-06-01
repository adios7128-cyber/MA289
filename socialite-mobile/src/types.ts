export type Service = {
  id: string;
  name: string;
  url: string;
  /** Hex color used for the service avatar in the drawer. */
  color: string;
};

export type ThemeName = 'light' | 'dark';

export type AppState = {
  services: Service[];
  activeId: string | null;
  theme: ThemeName;
};
