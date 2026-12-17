import { Box, ButtonBase, Chip, Typography } from '@mui/material';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import dateFormatter from '../../../components/global/util/DateFormatter';

const ago = (value, unit) => `${value} ${unit}${value === 1 ? '' : 's'} ago`;

export const timeAgo = (date) => {
    const minutes = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
    if (Number.isNaN(minutes)) return '';
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return ago(minutes, 'minute');
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return ago(hours, 'hour');
    const days = Math.floor(hours / 24);
    return days < 365 ? ago(days, 'day') : ago(Math.floor(days / 365), 'year');
};

/** One notification. Clickable when onClick is given; `clamp` limits the message to two lines. */
const NotificationCard = ({ notification, onClick, clamp = false, showDate = false }) => {
    const unread = !notification.isread;
    const Icon = unread ? NotificationsActiveIcon : NotificationsNoneIcon;
    const relative = timeAgo(notification.created);

    return (
        <Box
            component={onClick ? ButtonBase : 'div'}
            onClick={onClick}
            sx={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'flex-start',
                gap: 1.5,
                width: '100%',
                p: 1.5,
                textAlign: 'left',
                border: 1,
                borderLeft: 4,
                borderColor: 'tablecolor.border',
                borderLeftColor: unread ? 'tracker.link' : 'tablecolor.border',
                borderRadius: '10px',
                backgroundColor: unread ? 'bodycolor.main' : 'formcolor.main',
                color: 'formcolor.text',
                ...(onClick && {
                    transition: 'box-shadow 0.2s',
                    '&:hover': { boxShadow: '0 4px 14px rgba(16, 42, 82, 0.18)' },
                    '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'info.main', outlineOffset: '1px' },
                }),
            }}
        >
            <Box
                component="span"
                aria-hidden
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    backgroundColor: unread ? 'primary.main' : 'bodycolor.main',
                    color: unread ? 'primary.text' : 'bodycolor.text',
                }}
            >
                <Icon fontSize="small" />
            </Box>

            <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                    component="span"
                    variant="body1"
                    sx={{
                        display: 'block',
                        fontWeight: unread ? 700 : 500,
                        lineHeight: 1.4,
                        overflowWrap: 'anywhere',
                        ...(clamp && { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }),
                    }}
                >
                    {notification.message}
                </Typography>
                <Typography component="span" variant="body2" sx={{ display: 'block', mt: 0.5, opacity: 0.75 }}>
                    {showDate ? [dateFormatter(notification.created), relative].filter(Boolean).join(' · ') : relative}
                </Typography>
            </Box>

            {unread && <Chip component="span" label="New" size="small" color="error" sx={{ flexShrink: 0, height: 22, fontWeight: 700 }} />}
        </Box>
    );
};

export const NoNotifications = ({ children = "You're all caught up. No notifications." }) => (
    <Box role="status" sx={{ textAlign: 'center', px: 3, py: 5 }}>
        <NotificationsNoneIcon aria-hidden sx={{ fontSize: 44, opacity: 0.5 }} />
        <Typography sx={{ mt: 1 }}>{children}</Typography>
    </Box>
);

export default NotificationCard;
