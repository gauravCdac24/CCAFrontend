import { Box, ButtonBase, Link, Menu, MenuItem } from '@mui/material';
import { ExpandMore } from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { setTitleHeight } from '../../../store/TitleHeight/Reducer';
import UtilityBar from './UtilityBar';
import BrandHeader from './BrandHeader';
import Accessibility from './Accessibility';

const navItems = [
    { label: 'Home', path: '/login' },
    { label: 'Registered CAs', path: '/registeredcas' },
];

const guideItems = [
    { label: 'Validate Intent and Register on CCALMS Portal', path: '/guides/intent-registration' },
    { label: 'Apply for CA', path: '/guides/becoming-ca' },
    { label: 'Apply for eSign Service Provider', path: '/guides/esign-service-provider' },
    { label: 'Apply for Annual Audit', path: '/guides/annual-audit' },
    { label: 'Add DSC and eSign ASP', path: '/guides/dsc-esign-asp' },
];

const navStyle = (active) => ({
    px: 2,
    py: 1.5,
    color: 'inherit',
    fontSize: '14px',
    fontWeight: 600,
    lineHeight: 1.5,
    boxShadow: active ? 'inset 0 -3px 0 currentColor' : 'none',
    '&:hover, &:focus-visible': { backgroundColor: 'rgba(128, 170, 215, 0.3)' },
});

const Cheader = () => {

    const cheaderRef = useRef(null);
    const dispatch = useDispatch();
    const { pathname } = useLocation();
    const [menuAnchor, setMenuAnchor] = useState(null);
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

    return (
        <Box ref={cheaderRef} sx={{ width: '100%', flexShrink: 0 }}>
            <UtilityBar>
                <Accessibility />
            </UtilityBar>
            <BrandHeader />
            <Box
                component="nav"
                aria-label="Main"
                sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: { xs: 0, sm: 1.5 }, backgroundColor: 'appbar.main', color: 'appbar.text' }}
            >
                {navItems.map(({ label, path }) => {
                    const active = pathname === path || (path === '/login' && pathname === '/');
                    return (
                        <Link
                            key={path}
                            href={path}
                            underline="none"
                            aria-current={active ? 'page' : undefined}
                            sx={navStyle(active)}
                        >
                            {label}
                        </Link>
                    );
                })}
                <ButtonBase
                    aria-haspopup="true"
                    aria-expanded={Boolean(menuAnchor)}
                    onClick={(event) => setMenuAnchor(event.currentTarget)}
                    sx={navStyle(onGuide)}
                >
                    How To Apply <ExpandMore fontSize="small" sx={{ ml: 0.5 }} />
                </ButtonBase>
                <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
                    {guideItems.map(({ label, path }) => (
                        <MenuItem key={path} component="a" href={path} selected={pathname === path} sx={{ whiteSpace: 'normal' }}>{label}</MenuItem>
                    ))}
                </Menu>
            </Box>
        </Box>
    );
}

export default Cheader;
