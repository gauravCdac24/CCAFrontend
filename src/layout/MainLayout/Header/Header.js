import { Box, IconButton, Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Profile from './Profile';
import Notification from './Notification';
import { useState } from 'react';

const toggleStyle = {
    flexShrink: 0,
    color: 'inherit',
    borderRadius: '5px',
    backgroundColor: 'rgba(128, 170, 215, 0.25)',
    '&:hover, &:focus-visible': { backgroundColor: 'rgba(128, 170, 215, 0.4)' },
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

            <Typography component="h1" variant="h6" sx={{ flex: '1 1 0', minWidth: 0, lineHeight: 1.3, overflowWrap: 'anywhere' }}>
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
