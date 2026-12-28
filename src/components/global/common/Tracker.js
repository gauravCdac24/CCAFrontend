import {Fragment} from 'react';
import Link from '@mui/material/Link';
import { Typography, Grid} from '@mui/material';
import { useTheme } from "@emotion/react";

const Tracker = (props) =>{

  const theme = useTheme();

  const styles = {
    
    linkStyle:{
      cursor: "pointer",
      color: "tracker.link",
      '&:hover': {
        color: theme.palette.mode === 'dark' ? theme.palette.hovercolor.main : theme.palette.primary.dark,
     },
    },

    contentCenter:{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    }
  }

    // MeitY style breadcrumb: 15px, crimson underlined links, current page in bold ink
    const text = { display: 'inline', fontSize: '15px', lineHeight: 1.6 };

    return(
        <>
                {props.trackerpath.map((item, index) => (
                    <Fragment key={index}>
                    {item.path === ""
                        ? <Typography variant="inherit" component="span" sx={{ ...text, fontWeight: index === props.trackerpath.length - 1 ? 600 : 400 }} aria-current={index === props.trackerpath.length - 1 ? 'page' : undefined}>{item.name}</Typography>
                        : <Typography variant="inherit" component="span" sx={text}><Link href={item.path} underline="always" sx={styles.linkStyle}>{item.name}</Link></Typography>}

                    {index < props.trackerpath.length - 1 ? <Typography variant="inherit" component="span" aria-hidden sx={{ ...text, mx: 0.75, opacity: 0.6 }}>/</Typography> : null}
                    </Fragment>
                ))}
        </>
    )

}

export default Tracker;
