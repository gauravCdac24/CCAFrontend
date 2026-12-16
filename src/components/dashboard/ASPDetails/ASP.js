import ViewASP from "./ViewASP";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import { useSelector } from "react-redux";
import PageActions from '../../../layout/MainLayout/PageActions';

const ASP = () => {

    const navigate = useNavigate();
    const rolePath = useSelector((state) => state.jwtAuthentication.rolePath);

    const addASP = () =>{

        navigate(`${rolePath}/asplist/addasp`);

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addASP}>
                            Add ASP
                        </Button></PageActions>
                
                <ViewASP />


            </Box>
        
    )

}

export default ASP;