import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import ViewUndertaking from './ViewUndertaking';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const Undertaking = () => {

    const navigate = useNavigate();

    const addUndertaking= () =>{

        navigate("/admin/undertaking/addundertaking");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addUndertaking}>
                            Add Undertaking
                        </Button></PageActions>
                
                <ViewUndertaking />


            </Box>
        
    )

}

export default Undertaking;