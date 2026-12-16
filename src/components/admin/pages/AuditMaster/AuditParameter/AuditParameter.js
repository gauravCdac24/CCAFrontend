import ViewAuditParameter from "./ViewAuditParameter";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const AuditParameter = () => {

    const navigate = useNavigate();

    const addAuditParameter = () =>{

        navigate("/admin/parameter/addparameter");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addAuditParameter}>
                            Add Audit Parameter
                        </Button></PageActions>
                
                <ViewAuditParameter />


            </Box>
        
    )

}

export default AuditParameter;