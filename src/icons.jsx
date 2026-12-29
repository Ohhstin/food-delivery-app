const Icon = ({ size = 20, w = 1.4, children, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>{children}</svg>
);
export const PATHS = {
  home: 'M4.5 10.5 12 4.5l7.500 6V19a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-8.500ZM9.500 20v-5.500h5V20',
  menu: 'M7 4v16M4.500 4v4.500a2.500 2.500 0 0 0 5 0V4M17 20v-7M17 13c-2 0-2.800-2-2.800-4.500S15.500 4 17 4v9Z',
  saved: 'M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10Z',
  bag: 'M5.500 8h13l-.8 11.200a1.500 1.500 0 0 1-1.500 1.300H7.800a1.500 1.500 0 0 1-1.500-1.300L5.500 8ZM8.800 10.500V7.200a3.200 3.200 0 0 1 6.400 0v3.300',
};
export const NavIcon = ({ id }) => <Icon size={22} style={{ flex: 'none' }}><path d={PATHS[id]} /></Icon>;
export const Bag = () => <Icon size={21}><path d={PATHS.bag} /></Icon>;
export const Heart = ({ on }) => <Icon size={21} fill={on ? 'currentColor' : 'none'}><path d={PATHS.saved} /></Icon>;
export const Back = () => <Icon w={1.5}><path d="m14.500 6-6 6 6 6" /></Icon>;
export const Check = () => <Icon size={18} w={1.8}><path d="m6 12.500 4 4 8-9" /></Icon>;
export const Search = (p) => <Icon {...p}><circle cx="11" cy="11" r="6.500" /><path d="m16 16 4 4" /></Icon>;
export const Pin = () => <Icon><path d="M12 21s7-6.100 7-11.200A7 7 0 0 0 5 9.800C5 14.900 12 21 12 21Z" /><circle cx="12" cy="9.800" r="2.400" /></Icon>;
export const Grid = () => <Icon size={22}>{[[4, 4], [13.5, 4], [4, 13.5], [13.5, 13.5]].map(([x, y]) => <rect key={x + '-' + y} x={x} y={y} width="6.500" height="6.500" rx="1.800" />)}</Icon>;
