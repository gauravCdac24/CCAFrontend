import AddIcon from '@mui/icons-material/Add';
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ViewCSRDoc from './ViewCSRDoc';
import PageActions from '../../../../layout/MainLayout/PageActions';

const CSRDoc = () =>{

    const navigate = useNavigate();

    const addCSRDoc = () =>{

        navigate("/admin/csr/addcsr");

    }

    return(
        <Box component="div">

            <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addCSRDoc}>
                        Add CSR
                    </Button></PageActions>
                <ViewCSRDoc />
            

        </Box>
    )
}

export default CSRDoc;