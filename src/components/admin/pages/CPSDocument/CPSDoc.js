import AddIcon from '@mui/icons-material/Add';
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ViewCPSDoc from './ViewCPSDoc';
import PageActions from '../../../../layout/MainLayout/PageActions';

const CPSDoc = () =>{

    const navigate = useNavigate();

    const addCPSDoc = () =>{

        navigate("/admin/cps/addcps");

    }

    return(
        <Box component="div">

            <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addCPSDoc}>
                        Add CPS
                    </Button></PageActions>
                <ViewCPSDoc />
            

        </Box>
    )
}

export default CPSDoc;