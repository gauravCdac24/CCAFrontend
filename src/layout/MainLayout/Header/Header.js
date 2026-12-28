import { Box, IconButton, Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Profile from './Profile';
import Notification from './Notification';
import { useState } from 'react';

const toggleStyle = {
    flexShrink: 0,
    color: 'inherit',
    borderRadius: '4px',
    border: '1px solid',
    borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.3)' : '#d6d1d1',
    '&:hover, &:focus-visible': { backgroundColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.12)' : '#f7e3e5', color: (theme) => theme.palette.mode === 'dark' ? 'inherit' : '#a11d33' },
};

const Header = ({ title, sidebarOpen, toggleDesktop, openMobile }) => {

    const [notificationList, setNotificationList] = useState([]);
    const [unread, setUnread] = useState(0);

    const [anchorElUser, setAnchorElUser] = useState({
        notificationAnchor: null,
        profileAnchor: null
    });

    const menuProps = { anchorElUser, setAnchorElUser, notificationList, setNotificationList, unread, setUnread };

    return (
        <Box
            sx={{
                position: 'sticky',
                top: 0,
                zIndex: (theme) => theme.zIndex.appBar,
                display: 'flex',
                alignItems: 'center',
                gap: { xs: 1, sm: 1.75 },
                minHeight: 60,
                flexShrink: 0,
                px: { xs: 1.5, sm: 2, lg: 2.5 },
                backgroundColor: 'appbar.main',
                color: 'appbar.text',
                borderBottom: '1px solid',
                borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.15)' : '#d6d1d1',
                boxShadow: '0 2px 6px rgba(21,2,2,0.06)',
            }}
        >
            <IconButton aria-label="Open menu" onClick={openMobile} sx={{ ...toggleStyle, display: { xs: 'inline-flex', md: 'none' } }}>
                <MenuIcon />
            </IconButton>
            <IconButton
                aria-label={sidebarOpen ? 'Hide menu' : 'Show menu'}
                aria-expanded={sidebarOpen}
                onClick={toggleDesktop}
                sx={{ ...toggleStyle, display: { xs: 'none', md: 'inline-flex' } }}
            >
                <MenuIcon />
            </IconButton>

            <Typography
                component="h1"
                sx={{
                    flex: '1 1 0', minWidth: 0, lineHeight: 1.3, overflowWrap: 'anywhere',
                    fontSize: { xs: '18px', md: '24px' }, fontWeight: 700,
                    // Crimson on the default white bar; otherwise follow the chosen bar colour
                    color: (theme) => theme.palette.mode !== 'dark' && theme.palette.appbar.text === '#000000' ? '#a11d33' : 'inherit',
                }}
            >
                {title}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1.5 }, flexShrink: 0 }}>
                <Notification {...menuProps} />
                <Profile {...menuProps} />
            </Box>
        </Box>
    );
}

export default Header;
