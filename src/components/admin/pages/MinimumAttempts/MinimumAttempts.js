import ViewMinimumAttempts from "./ViewMinimumAttempts";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../layout/MainLayout/PageActions';

const MinimumAttempts = () => {

    const navigate = useNavigate();

    const addCountry = () =>{

        navigate("/admin/minimumattempts/addMinimumattempts");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addCountry}>
                            Add Minimum Attempts
                        </Button></PageActions>
                
                <ViewMinimumAttempts />


            </Box>
        
    )

}

export default MinimumAttempts;