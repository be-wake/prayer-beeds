/** Ek Yatra v2 tokens, from the design system boards (Colour, Type, Shape, Motion). */
export const light = {
  ground: '#FCE3B5', card: '#FEF6E8', deep: '#F6E2BC', divider: '#EBD3A0',
  gold: '#E0BE74', goldLight: '#F4D08A', artCream: '#FEF5E5',
  action: '#9A3412', actionPressed: '#7C2D12', actionText: '#9A3412', actionTint: '#FCEBD3', onTint: '#7C2D12',
  sindoor: '#C2410C', romanCurrent: '#B4532A',
  teal: '#0B6B67', tealPressed: '#0B4F4C', tealText: '#0B6B67', tealFill: '#1FA79B', tealTint: '#D9F2EF',
  ink: '#1C1A17', body: '#3A3530', muted: '#5C5650', caption: '#7A6A55',
  drawer: '#9A3412', drawerText: '#F8EDE0', drawerLabel: '#FFD9A0', drawerHint: '#F6D7BF',
  frost: 'rgba(252, 227, 181, 0.94)', scrim: 'rgba(28, 26, 23, 0.45)',
};
export type Palette = typeof light;

export const dark: Palette = {
  ...light,
  ground: '#16120F', card: '#221B16', deep: '#2C241E', divider: '#3D332B',
  gold: '#E8C27A', artCream: '#2C241E',
  actionText: '#F0844F', actionTint: '#2C241E', onTint: '#F0844F', sindoor: '#F0844F', romanCurrent: '#F0844F',
  tealText: '#5FD3C7', tealTint: '#2C241E',
  ink: '#F4EDE4', body: '#F4EDE4', muted: '#C9BBAE', caption: '#C9BBAE',
  drawer: '#1F1A16', drawerText: '#F4EDE4', drawerLabel: '#E8C27A', drawerHint: '#C9BBAE',
  frost: 'rgba(22, 18, 15, 0.94)', scrim: 'rgba(0, 0, 0, 0.6)',
};

/** Fixed colours that do not change with the theme. */
export const art = {
  marigold: '#E8891C', lotus: '#E0527F', lotusLight: '#F07FA3', lotusDeep: '#C2255C', tulsi: '#0F766E',
  flowerCentre: '#9A3412', stem: '#6E9E6A', sepal: '#8DBF88', splash: '#B5410F', gold: '#E0BE74', goldLight: '#F4D08A',
};

export const goldEdge = {
  colors: ['#9A6B1E', '#E2B04A', '#FFF1BF', '#D9A23A', '#8C5E17', '#E8BD5A', '#FFF4CC', '#B9842B'] as const,
  locations: [0, 0.18, 0.3, 0.42, 0.58, 0.74, 0.84, 1] as const,
};

export const radius = { chip: 8, card: 12, button: 14, sheet: 16, full: 999 };
export const space = { side: 20, sideWide: 24, sectionTop: 22, sectionBottom: 10 };
export const shadow = {
  card: { boxShadow: '0 6px 18px rgba(122, 62, 16, 0.12)' },
  raised: { boxShadow: '0 8px 22px rgba(122, 62, 16, 0.16)' },
};
export const motion = { press: 160, screen: 340, drawer: 420, bloom: 500, petals: 3500, kenBurns: 18000 };

/** The app is drawn for a phone; wider windows centre it. */
export const MAX_WIDTH = 430;
