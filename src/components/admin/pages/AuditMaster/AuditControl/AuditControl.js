import ViewAuditControl from "./ViewAuditControl";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const AuditControl = () => {

    const navigate = useNavigate();

    const addAuditControl = () =>{

        navigate("/admin/control/addcontrol");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addAuditControl}>
                            Add Audit Control
                        </Button></PageActions>
                
                <ViewAuditControl />


            </Box>
        
    )

}

export default AuditControl;