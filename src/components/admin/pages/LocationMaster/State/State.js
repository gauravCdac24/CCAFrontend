import ViewState from "./ViewState";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const State = () => {

    const navigate = useNavigate();

    const addState = () =>{

        navigate("/admin/state/addstate");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addState}>
                            Add State
                        </Button></PageActions>
                
                <ViewState />


            </Box>
        
    )

}

export default State;