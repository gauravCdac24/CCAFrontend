import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { Badge, Button, Chip, Popover } from '@mui/material';
import Tooltip from '@mui/material/Tooltip';
import NotificationIcon from '@mui/icons-material/Notifications';
import NotificationService from '../../../service/NotificationService/NotificationService';
import showAlert from '../../../components/global/common/MessageBox/AlertService';
import ViewNotificationDetails from './ViewNotificationDetails';
import ViewAllNotification from './ViewAllNotification';
import NotificationCard, { NoNotifications } from './NotificationCard';

const Notification = ({anchorElUser, setAnchorElUser, notificationList, setNotificationList, unread, setUnread}) => {
  
  
  const ref= useRef();

  const handleOpenUserMenu = (event) => {
    if (anchorElUser.notificationAnchor === null) {
      setAnchorElUser({
        notificationAnchor: event.currentTarget,
        profileAnchor: null,
      });
    } else {
      handleCloseUserMenu();
      event.currentTarget.blur();
    }
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser({
      notificationAnchor: null,
      profileAnchor: null,
    });
  };


  const getNotificationList = () =>{

    NotificationService.getNotificationByUsernameAndRole()
    .then((response)=>{
      setNotificationList(Array.isArray(response.data) ? response.data : []);

      const obj = response.data.filter((item)=>!item.isread);
      setUnread(obj.length)

    }).catch((err)=>{

    })
  }


  const showNotificationDetails = (obj) => {

    handleCloseUserMenu();

    NotificationService.readNotificationById(obj.notificationId)
    .then((response)=>{
      getNotificationList();
    }).catch((err)=>{

    })

    showAlert({
      messageTitle: 'Notification',
      messageContent: <ViewNotificationDetails Obj={obj}/>,
      enableHeaderCloseBtn: false,
      disableOutsideKeyDown: true,
      confirmText: 'Ok',
      fullWidth: true,
      maxWidth: 'sm'
  })



  }



  const handleViewAllNotification = () =>{

      handleCloseUserMenu();

      showAlert({
          messageTitle: 'Notifications',
          messageContent: <ViewAllNotification ref={ref} getNotificationList={getNotificationList}/>,
          enableHeaderCloseBtn: false,
          disableOutsideKeyDown: true,
          buttonOneText: 'Mark All Read',
          closeText: "Close",
          onButtonOneClick: () => markAllNotificationRead(),
          fullWidth: true,
          maxWidth: 'md'
      })

  }

  const markAllNotificationRead = () => {

    ref.current?.markAllNotificationRead();

  }

  const markAllReadFromDropdown = () => {

    NotificationService.readNotificationByUsernameAndRole()
    .then(()=>{
      getNotificationList();
    }).catch((err)=>{

    })

  }
  

  useEffect(()=>{

    getNotificationList();
  
  }, [])

  return (
    <Box sx={{ flexGrow: 0 }}>
      <Tooltip arrow title="Notification">
        <IconButton
          size="large"
          onClick={handleOpenUserMenu}
          aria-label={unread > 0 ? `show notifications, ${unread} unread` : 'show notifications'}
          color="inherit"
          aria-controls={anchorElUser.notificationAnchor ? 'notification-panel' : undefined}
          aria-haspopup="dialog"
          aria-expanded={anchorElUser.notificationAnchor ? 'true' : undefined}
        >
          <Badge badgeContent={unread} color="error">
            <NotificationIcon />
          </Badge>
        </IconButton>
      </Tooltip>

      <Popover
        id="notification-panel"
        anchorEl={anchorElUser.notificationAnchor}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        open={Boolean(anchorElUser.notificationAnchor)}
        onClose={handleCloseUserMenu}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-labelledby': 'notification-panel-title',
            sx: {
              display: 'flex',
              flexDirection: 'column',
              width: 400,
              maxWidth: 'calc(100vw - 32px)',
              maxHeight: 'min(560px, calc(100vh - 32px))',
              mt: 1,
              overflow: 'hidden',
              border: 1,
              borderColor: 'tablecolor.border',
              borderRadius: '12px',
              backgroundColor: 'formcolor.main',
              backgroundImage: 'none',
              color: 'formcolor.text',
              boxShadow: '0 12px 36px rgba(16, 42, 82, 0.28)',
            },
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0, px: 2, py: 1.5, backgroundColor: 'primary.main', color: 'primary.text' }}>
          <Typography component="h2" variant="h6" id="notification-panel-title">Notifications</Typography>
          {unread > 0 && <Chip label={`${unread} new`} size="small" color="error" sx={{ fontWeight: 700 }} />}
          {unread > 0 && (
            <Button size="small" color="inherit" onClick={markAllReadFromDropdown} sx={{ ml: 'auto', textTransform: 'none', '&:hover': { color: 'inherit', backgroundColor: 'rgba(127, 127, 127, 0.25)' } }}>
              Mark all read
            </Button>
          )}
        </Box>

        {notificationList.length > 0 ? (
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 1.5, display: 'flex', flexDirection: 'column', gap: 1, flex: '1 1 auto', minHeight: 0, overflowY: 'auto' }}>
            {notificationList.map((notification, index) => (
              <li key={notification.notificationId ?? index}>
                <NotificationCard notification={notification} clamp onClick={() => showNotificationDetails(notification)} />
              </li>
            ))}
          </Box>
        ) : (
          <NoNotifications />
        )}

        {notificationList.length > 0 && (
          <Box sx={{ flexShrink: 0, p: 1.5, borderTop: 1, borderColor: 'tablecolor.border' }}>
            <Button fullWidth variant="contained" onClick={handleViewAllNotification} sx={{ color: 'primary.text', textTransform: 'none' }}>
              View all notifications
            </Button>
          </Box>
        )}
      </Popover>
    </Box>
  );
};

export default Notification;
