import { Box } from "@mui/material";
import NotificationCard, { NoNotifications } from './NotificationCard';
import NotificationService from '../../../service/NotificationService/NotificationService';
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";

const ViewAllNotification = forwardRef((props,ref) =>{


    const [notificationList, setNotificationList] = useState([]);
    const [status, setStatus] = useState('loading');

    const getNotificationList = () =>{

        NotificationService.getNotificationByUsernameAndRole()
        .then((response)=>{
          setNotificationList(response.data);
          setStatus('loaded');
        }).catch((err)=>{
          setStatus('failed');
        })
      }

      const markAllNotificationRead = () => {
        NotificationService.readNotificationByUsernameAndRole()
        .then((response)=>{
          getNotificationList();
          props.getNotificationList();
        }).catch((err)=>{
    
        })
    
      }

      useImperativeHandle(ref, () => {
        return{
            markAllNotificationRead,
        }
    })


      useEffect(()=>{
        getNotificationList();
      }, [])


    if (notificationList.length === 0) {
        return status === 'loading' ? null : (
            <NoNotifications>
                {status === 'failed' ? 'Unable to load notifications. Please try again later.' : undefined}
            </NoNotifications>
        );
    }

    return(
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5 }}>
            {notificationList.map((item, index) => (
                <li key={item.notificationId ?? index}>
                    <NotificationCard notification={item} showDate />
                </li>
            ))}
        </Box>
    )


})

export default ViewAllNotification;
