import { Box, Button, Grid } from "@mui/material";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const PageNotFound = () => {


    const navigate = useNavigate();
    const location = useLocation();

    const handleNavigation=()=>{
        navigate('/login', {replace: true});
    }

    return(
    
    <Box component='div' sx={{display: 'flex', justifyContent: 'center', alignItems: 'center', px: 2, py: 6, textAlign: 'center'}}>

        <Box sx={{width: "auto", height: "auto"}}>
            
                <Box component="div" sx={{fontSize: { xs: '88px', sm: '140px' }, lineHeight: 1.1, fontWeight: 700, color: 'primary.main', m: 0, p:0}}>404</Box>
                <Box component="p" sx={{fontSize: { xs: '20px', sm: '26px' }, fontWeight: 600, my: 1, p:0}}>Page Not Found</Box>
                <Box component="p" sx={{fontSize: '16px', mb: 3, mt: 0, p:0}}>Oops! The page you are looking for does not exist. It might have been moved or deleted.</Box>
                
                <Grid container direction="row" sx={{ mt: 1}}  justifyContent="center" alignItems="center">
                    <Grid item  >
                        <Button type="button" onClick={handleNavigation} fullWidth variant="contained" sx={{minWidth: 110 }}>
                            Home
                        </Button>
                    </Grid>                        
                </Grid>

        </Box>

    </Box>
    
    )

}

export default PageNotFound;