import { Box, ButtonBase, ClickAwayListener, Link, MenuItem, MenuList, Paper, Popper } from '@mui/material';
import { ChevronRight, ExpandMore } from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { setTitleHeight } from '../../../store/TitleHeight/Reducer';
import UtilityBar from './UtilityBar';
import BrandHeader from './BrandHeader';
import Accessibility from './Accessibility';

const navItems = [
    { label: 'Home', path: '/login' },
    { label: 'About CCA', path: '/about' },
    { label: 'Offerings', path: '/services' },
];

const guideItems = [
    { label: 'Validate Intent and Register on CCALMS Portal', path: '/guides/intent-registration' },
    { label: 'Apply for CA', path: '/guides/becoming-ca' },
    { label: 'Apply for eSign Service Provider', path: '/guides/esign-service-provider' },
    { label: 'Apply for Annual Audit', path: '/guides/annual-audit' },
    { label: 'Add DSC and eSign ASP', path: '/guides/dsc-esign-asp' },
];

// Same journeys as How To Apply, listing their documents
const documentItems = guideItems.map(({ label, path }) => ({ label, path: path.replace('/guides/', '/documents/') }));

// Connect: How To Apply? goes to the first guide; the guides' own tabs lead to the rest
const connectItems = [
    { label: 'Registered CAs', path: '/registeredcas' },
    { label: 'How To Apply?', path: '/guides/intent-registration' },
    { label: 'FAQ', path: '/faq' },
    { label: 'Contact Us', path: '/contact' },
];

const menuItemSx = {
    whiteSpace: 'normal', fontFamily: 'inherit', fontSize: '16px', fontWeight: 500, py: 1.5, px: 3, minWidth: 240, maxWidth: 400,
    justifyContent: 'center', textAlign: 'center', color: '#FFFFFF',
    '&:hover, &.Mui-focusVisible': { backgroundColor: 'rgba(255,255,255,0.12)' },
    '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: '#a11d33', color: '#FFFFFF' },
};

/** Popup list that opens on hover or click. Items with `children` open a second list to the right. */
const NavMenu = ({ label, items, active, pathname, navSx }) => {
    const [anchor, setAnchor] = useState(null);
    const [subAnchor, setSubAnchor] = useState(null);
    const [subItems, setSubItems] = useState(null);
    const closeTimer = useRef(null);
    const open = Boolean(anchor);

    const cancelClose = () => clearTimeout(closeTimer.current);
    const close = () => { cancelClose(); setAnchor(null); setSubAnchor(null); setSubItems(null); };
    const closeSoon = () => { cancelClose(); closeTimer.current = setTimeout(close, 180); };
    useEffect(() => () => clearTimeout(closeTimer.current), []);

    const openSub = (event, children) => { setSubAnchor(event.currentTarget); setSubItems(children); };
    const closeSub = () => { setSubAnchor(null); setSubItems(null); };

    const onKeyDown = (event) => {
        if (event.key === 'Escape') close();
    };

    const renderItems = (list, sub) => list.map((item) => (item.children ? (
        <MenuItem
            key={item.label}
            aria-haspopup="true"
            aria-expanded={subItems === item.children}
            selected={item.children.some((c) => c.path === pathname)}
            onMouseEnter={(e) => openSub(e, item.children)}
            onClick={(e) => (subItems === item.children ? closeSub() : openSub(e, item.children))}
            onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSub(e, item.children); } }}
            sx={{ ...menuItemSx, position: 'relative', '& > svg': { position: 'absolute', right: 12 } }}
        >
            {item.label} <ChevronRight fontSize="small" aria-hidden />
        </MenuItem>
    ) : (
        <MenuItem
            key={item.path}
            component="a"
            href={item.path}
            selected={pathname === item.path}
            onMouseEnter={sub ? undefined : closeSub}
            onKeyDown={sub ? (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); const back = subAnchor; closeSub(); back?.focus(); } } : undefined}
            sx={menuItemSx}
        >
            {item.label}
        </MenuItem>
    )));

    const popperSx = { zIndex: 1300 };
    const paperSx = { backgroundColor: 'rgba(42,16,20,0.96)', color: '#FFFFFF', borderRadius: '0 0 6px 6px', boxShadow: '0 10px 28px rgba(21,2,2,0.28)', minWidth: anchor ? anchor.offsetWidth : undefined };

    return (
        <Box onMouseEnter={(e) => { cancelClose(); if (!open) setAnchor(e.currentTarget.firstChild); }} onMouseLeave={closeSoon} onKeyDown={onKeyDown} sx={{ display: 'flex', flex: { lg: '1 1 0' } }}>
            <ButtonBase
                aria-haspopup="true"
                aria-expanded={open}
                onClick={(e) => (open ? close() : setAnchor(e.currentTarget))}
                sx={{ ...navSx(active, open), flex: '1 1 auto' }}
            >
                <span className="nav-label">{label}</span> <ExpandMore fontSize="small" sx={{ ml: 0.5, transition: 'transform .2s', transform: open ? 'rotate(180deg)' : 'none' }} />
            </ButtonBase>
            <Popper open={open} anchorEl={anchor} placement="bottom" sx={popperSx}>
                <ClickAwayListener onClickAway={close}>
                    <Paper sx={paperSx} onMouseEnter={cancelClose} onMouseLeave={closeSoon}>
                        <MenuList autoFocusItem={false} aria-label={label}>{renderItems(items, false)}</MenuList>
                    </Paper>
                </ClickAwayListener>
            </Popper>
            <Popper open={Boolean(subAnchor)} anchorEl={subAnchor} placement="right-start" sx={popperSx}>
                <Paper sx={{ ...paperSx, minWidth: 260, borderRadius: '6px' }} onMouseEnter={cancelClose} onMouseLeave={closeSoon}>
                    <MenuList autoFocusItem aria-label="How To Apply">{subItems && renderItems(subItems, true)}</MenuList>
                </Paper>
            </Popper>
        </Box>
    );
};

// Top nav item: items share the row evenly; the current page is crimson with a bar under its label,
// an open menu gets a tinted block (MeitY style).
const navStyle = (active, open = false) => ({
    flex: { lg: '1 1 0' },
    justifyContent: 'center',
    display: 'inline-flex',
    alignItems: 'center',
    alignSelf: 'stretch',
    px: { xs: 1.5, md: 2, lg: 1 },
    minHeight: { xs: 52, lg: 64 },
    whiteSpace: 'nowrap',
    fontFamily: 'inherit',
    letterSpacing: 'inherit',
    textTransform: 'none',
    color: active || open ? '#a11d33' : '#150202',
    fontSize: { xs: '15px', lg: '18px', xl: '21px' },
    fontWeight: 600,
    lineHeight: 1.5,
    backgroundColor: open ? '#f7e3e5' : 'transparent',
    transition: 'background-color .2s, color .2s',
    '& .nav-label': { position: 'relative', py: 0.5 },
    '& .nav-label::after': {
        content: '""', position: 'absolute', left: 0, right: 0, bottom: -4, height: 3, borderRadius: 2,
        backgroundColor: '#a11d33', transform: active || open ? 'scaleX(1)' : 'scaleX(0)', transition: 'transform .25s',
    },
    '&:hover, &:focus-visible': { color: '#a11d33', backgroundColor: '#f7e3e5' },
    '&:hover .nav-label::after': { transform: 'scaleX(1)' },
});


const Cheader = () => {

    const cheaderRef = useRef(null);
    const dispatch = useDispatch();
    const { pathname } = useLocation();
    const onGuide = pathname.startsWith('/guides/');

    useEffect(() => {
        // Covers window resizes as well as text-size changes and image loads.
        const observer = new ResizeObserver(() => {
            if (cheaderRef.current) {
                dispatch(setTitleHeight(cheaderRef.current.offsetHeight));
            }
        });
        observer.observe(cheaderRef.current);
        return () => observer.disconnect();
    }, [dispatch]);

    const renderLink = ({ label, path }) => {
        const active = path === '/login' ? (pathname === '/login' || pathname === '/') : pathname === path;
        return (
            <Link key={path} href={path} underline="none" aria-current={active ? 'page' : undefined} sx={navStyle(active)}>
                <span className="nav-label">{label}</span>
            </Link>
        );
    };

    return (
        <Box ref={cheaderRef} sx={{ width: '100%', flexShrink: 0 }}>
            <UtilityBar>
                <Accessibility />
            </UtilityBar>
            <BrandHeader />
            <Box
                component="nav"
                aria-label="Main"
                sx={{ display: 'flex', flexWrap: { xs: 'nowrap', lg: 'wrap' }, overflowX: { xs: 'auto', lg: 'visible' }, scrollbarWidth: 'thin', alignItems: 'stretch', justifyContent: 'flex-start', columnGap: { xs: 0, lg: 1 }, px: { xs: 1, sm: 2, lg: 4, xl: 8 }, backgroundColor: '#FFFFFF', borderBottom: '1px solid #d6d1d1', boxShadow: '0 2px 6px rgba(21,2,2,0.06)' }}
            >
                {navItems.map(renderLink)}
                <NavMenu label="Documents" items={documentItems} active={pathname.startsWith('/documents/')} pathname={pathname} navSx={navStyle} />
                <NavMenu
                    label="Connect"
                    items={connectItems}
                    active={onGuide || ['/registeredcas', '/faq', '/contact'].includes(pathname)}
                    pathname={pathname}
                    navSx={navStyle}
                />
                <Link
                    href="/login#login"
                    underline="none"
                    sx={{ ml: { xs: 'auto', lg: 3 }, alignSelf: 'center', my: 1, px: { xs: 2, sm: 3 }, flexShrink: 0, position: { xs: 'sticky', lg: 'static' }, right: 0, boxShadow: { xs: '-14px 0 10px #FFFFFF, 14px 0 0 6px #FFFFFF', lg: 'none' }, py: 1, borderRadius: '4px', backgroundColor: '#a11d33', color: '#FFFFFF', fontSize: '16px', fontWeight: 600, '&:hover, &:focus-visible': { backgroundColor: '#5c0f1d' } }}
                >
                    Login
                </Link>
            </Box>
        </Box>
    );
}

export default Cheader;
